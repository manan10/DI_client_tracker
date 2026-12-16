const express = require('express');
const request = require('supertest');
const xlsx = require('xlsx');
const bookRoutes = require('../routes/bookRoutes');
const Book = require('../models/Book');
const BookEntry = require('../models/BookEntry');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/books', bookRoutes);
  return app;
};

describe('Book Tracker API (/api/books)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/books/my');
    expect(res.status).toBe(401);
  });

  it('rejects authenticated users without BOOK_TRACKER access with 403', async () => {
    const { authHeader } = await createAuthenticatedUser({
      allowedApps: ['EXPENSE_TRACKER']
    });
    const res = await request(app).get('/api/books/my').set(authHeader);
    expect(res.status).toBe(403);
  });

  it('enforces per-user rate limiting on /import-excel (429 after 5 requests)', async () => {
    const { authHeader } = await createAuthenticatedUser();
    for (let i = 0; i < 5; i++) {
      const res = await request(app).post('/api/books/import-excel').set(authHeader);
      expect(res.status).toBe(400); // missing file, but counted against limiter
    }
    const limited = await request(app).post('/api/books/import-excel').set(authHeader);
    expect(limited.status).toBe(429);
    expect(limited.headers['retry-after']).toBeDefined();
  });

  describe('Book Shelf CRUD & Security', () => {
    it('adds a book, prevents duplicate shelf entries, and validates inputs', async () => {
      const { authHeader } = await createAuthenticatedUser();

      const createRes = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({
          title: 'Dune',
          author: 'Frank Herbert',
          genre: 'Sci-Fi',
          difficulty: 7,
          goodreadsRating: 4.27,
          totalPages: 412,
          status: 'TO_READ'
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.success).toBe(true);
      expect(createRes.body.data.book.title).toBe('Dune');
      expect(createRes.body.data.book.difficultyTier).toBe('Advanced');

      // Duplicate entry for same user -> 409
      const dupRes = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({ title: 'Dune', author: 'Frank Herbert' });
      expect(dupRes.status).toBe(409);

      // Unsafe coverUrl -> 400
      const xssRes = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({
          title: 'Bad Cover',
          author: 'Attacker',
          coverUrl: 'javascript:alert(1)'
        });
      expect(xssRes.status).toBe(400);

      // Out-of-bounds rating -> 400
      const boundsRes = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({
          title: 'Out of Bounds',
          author: 'Someone',
          rating: 99
        });
      expect(boundsRes.status).toBe(400);
    });

    it('isolates shared canonical Book metadata when another user edits their entry (prevents IDOR)', async () => {
      const userA = await createAuthenticatedUser({ username: 'user_a', email: 'a@test.com' });
      const userB = await createAuthenticatedUser({ username: 'user_b', email: 'b@test.com' });

      const resA = await request(app)
        .post('/api/books')
        .set(userA.authHeader)
        .send({ title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy' });
      const resB = await request(app)
        .post('/api/books')
        .set(userB.authHeader)
        .send({ title: 'The Hobbit', author: 'J.R.R. Tolkien', genre: 'Fantasy' });

      expect(resA.body.data.book._id).toBe(resB.body.data.book._id);

      // User B edits title & genre on their entry
      const updateB = await request(app)
        .put(`/api/books/entries/${resB.body.data._id}`)
        .set(userB.authHeader)
        .send({ title: 'The Hobbit (Annotated)', genre: 'Classic Fantasy' });

      expect(updateB.status).toBe(200);
      expect(updateB.body.data.book.title).toBe('The Hobbit (Annotated)');

      // User A's canonical book must remain untouched
      const entryA = await BookEntry.findById(resA.body.data._id).populate('book').lean();
      expect(entryA.book.title).toBe('The Hobbit');
      expect(entryA.book.genre).toBe('Fantasy');
    });

    it('validates entryId on toggleFavorite & updateStatus and cascades delete', async () => {
      const { authHeader } = await createAuthenticatedUser();

      const badFav = await request(app)
        .patch('/api/books/entries/not-an-id/favorite')
        .set(authHeader);
      expect(badFav.status).toBe(400);

      const created = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({ title: 'Project Hail Mary', author: 'Andy Weir', status: 'TO_READ' });
      const entryId = created.body.data._id;

      const favRes = await request(app)
        .patch(`/api/books/entries/${entryId}/favorite`)
        .set(authHeader);
      expect(favRes.status).toBe(200);
      expect(favRes.body.data.isFavorite).toBe(true);

      const statusRes = await request(app)
        .patch(`/api/books/entries/${entryId}/status`)
        .set(authHeader)
        .send({ status: 'READ' });
      expect(statusRes.status).toBe(200);
      expect(statusRes.body.data.status).toBe('READ');

      const delRes = await request(app)
        .delete(`/api/books/entries/${entryId}`)
        .set(authHeader);
      expect(delRes.status).toBe(200);
    });
  });

  describe('Reading Logs, Streaks & Stats Aggregation', () => {
    it('logs reading sessions, updates progress, computes streaks & stats accurately', async () => {
      const { authHeader } = await createAuthenticatedUser();

      const bookRes = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({
          title: 'Atomic Habits',
          author: 'James Clear',
          genre: 'Self-Help',
          difficulty: 2,
          goodreadsRating: 4.35,
          totalPages: 320,
          status: 'TO_READ'
        });
      const entryId = bookRes.body.data._id;

      // Reject non-finite or <= 0 progress
      const badLog = await request(app)
        .post('/api/books/logs')
        .set(authHeader)
        .send({ bookEntryId: entryId, value: -5 });
      expect(badLog.status).toBe(400);

      // Log 40 pages yesterday -> auto-promotes TO_READ to READING
      const log1 = await request(app)
        .post('/api/books/logs')
        .set(authHeader)
        .send({
          bookEntryId: entryId,
          dateKey: '2026-12-15',
          todayKey: '2026-12-16',
          unit: 'PAGES',
          entryMode: 'DELTA',
          value: 40,
          note: 'Great intro'
        });

      expect(log1.status).toBe(201);
      expect(log1.body.data.entry.status).toBe('READING');
      expect(log1.body.data.entry.currentPage).toBe(40);
      expect(log1.body.data.streak.currentStreak).toBe(1);

      // Log 25 pages today -> streak becomes 2
      const log2 = await request(app)
        .post('/api/books/logs')
        .set(authHeader)
        .send({
          bookEntryId: entryId,
          dateKey: '2026-12-16',
          todayKey: '2026-12-16',
          unit: 'PAGES',
          entryMode: 'DELTA',
          value: 25
        });

      expect(log2.status).toBe(201);
      expect(log2.body.data.entry.currentPage).toBe(65);
      expect(log2.body.data.streak.currentStreak).toBe(2);
      expect(log2.body.data.streak.longestStreak).toBe(2);

      // Check monthly logs endpoint
      const logsRes = await request(app)
        .get('/api/books/logs?month=2026-12&todayKey=2026-12-16')
        .set(authHeader);
      expect(logsRes.status).toBe(200);
      expect(logsRes.body.data.monthSummary.totalPages).toBe(65);
      expect(logsRes.body.data.monthSummary.activeDays).toBe(2);

      // Check stats aggregation endpoint
      const statsRes = await request(app)
        .get('/api/books/stats?todayKey=2026-12-16')
        .set(authHeader);
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.overview.totalBooks).toBe(1);
      expect(statsRes.body.data.overview.reading).toBe(1);
      expect(statsRes.body.data.activity.totalPages).toBe(65);
      expect(statsRes.body.data.byGenre[0].genre).toBe('Self-Help');
      expect(statsRes.body.data.byDifficultyTier.Beginner.total).toBe(1);

      // Delete one log
      const delLog = await request(app)
        .delete(`/api/books/logs/${log1.body.data.log._id}?todayKey=2026-12-16`)
        .set(authHeader);
      expect(delLog.status).toBe(200);
      expect(delLog.body.data.streak.currentStreak).toBe(1);
    });
  });

  describe('Catalog Search, Journal & Bulk Excel Import', () => {
    it('handles ReDoS-like catalog search queries safely', async () => {
      const { authHeader } = await createAuthenticatedUser();
      await Book.create({ title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History' });

      const res = await request(app)
        .get('/api/books/catalog?search=((((a+)+)+)+)')
        .set(authHeader);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('adds and deletes quotes and returns filtered journal entries', async () => {
      const { authHeader } = await createAuthenticatedUser();
      const b1 = await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({ title: 'Meditations', author: 'Marcus Aurelius' });
      await request(app)
        .post('/api/books')
        .set(authHeader)
        .send({ title: 'Empty Notes Book', author: 'Nobody' });

      const entryId = b1.body.data._id;

      const quoteRes = await request(app)
        .post(`/api/books/entries/${entryId}/quotes`)
        .set(authHeader)
        .send({ text: 'You have power over your mind - not outside events.', page: 12 });
      expect(quoteRes.status).toBe(201);
      const quoteId = quoteRes.body.data.quotes[0]._id;

      // Only the book with quotes/notes/review should appear in /journal
      const journalRes = await request(app).get('/api/books/journal').set(authHeader);
      expect(journalRes.status).toBe(200);
      expect(journalRes.body.data.entries.length).toBe(1);
      expect(journalRes.body.data.entries[0].book.title).toBe('Meditations');

      const delQuote = await request(app)
        .delete(`/api/books/entries/${entryId}/quotes/${quoteId}`)
        .set(authHeader);
      expect(delQuote.status).toBe(200);
      expect(delQuote.body.data.quotes.length).toBe(0);
    });

    it('bulk imports books from Excel buffer and rejects non-Excel files', async () => {
      const { authHeader } = await createAuthenticatedUser();

      // Non-excel file -> 400
      const badUpload = await request(app)
        .post('/api/books/import-excel')
        .set(authHeader)
        .attach('file', Buffer.from('not excel'), {
          filename: 'malware.exe',
          contentType: 'application/octet-stream'
        });
      expect(badUpload.status).toBe(400);

      // Valid .xlsx upload
      const ws = xlsx.utils.json_to_sheet([
        {
          'Book Title': '1984',
          Author: 'George Orwell',
          Genre: 'Sci-Fi',
          'Difficulty (1-10)': 5,
          'Goodreads Rating (out of 5)': 4.19,
          'Personal Rating (1-5)': 4.5,
          Status: 'READ',
          Notes: 'Classic dystopia'
        },
        {
          'Book Title': 'Brave New World',
          Author: 'Aldous Huxley',
          Genre: 'Sci-Fi',
          Status: 'TO_READ'
        }
      ]);
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, 'Reading Tracker');
      const buffer = xlsx.write(wb, { type: 'buffer', bookType: 'xlsx' });

      const importRes = await request(app)
        .post('/api/books/import-excel')
        .set(authHeader)
        .attach('file', buffer, {
          filename: 'books.xlsx',
          contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });

      expect(importRes.status).toBe(200);
      expect(importRes.body.summary.newCatalogBooksCreated).toBe(2);
      expect(importRes.body.summary.addedToYourShelf).toBe(2);
    });
  });
});

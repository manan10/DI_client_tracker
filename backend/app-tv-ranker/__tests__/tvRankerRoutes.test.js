const express = require('express');
const request = require('supertest');
const showRoutes = require('../routes/showRoutes');
const showListRoutes = require('../routes/showListRoutes');
const Show = require('../models/Show');
const { createAuthenticatedUser } = require('../../test/authHelper');

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use('/api/shows', showRoutes);
  app.use('/api/lists', showListRoutes);
  return app;
};

describe('TV Ranker API (/api/shows & /api/lists)', () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  describe('Auth & App-Level Permissions', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const res = await request(app).get('/api/shows');
      expect(res.status).toBe(401);
    });

    it('rejects users without SHOW_RATER access with 403 on /shows and /lists', async () => {
      const { authHeader } = await createAuthenticatedUser({
        allowedApps: ['BOOK_TRACKER']
      });
      const [showsRes, listsRes] = await Promise.all([
        request(app).get('/api/shows').set(authHeader),
        request(app).get('/api/lists').set(authHeader)
      ]);
      expect(showsRes.status).toBe(403);
      expect(listsRes.status).toBe(403);
    });
  });

  describe('Show Catalog CRUD & Cross-Tenant Security', () => {
    it('creates a show and rejects unsafe posterUrl or out-of-bounds releaseYear', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SHOW_RATER'] });

      const createRes = await request(app)
        .post('/api/shows')
        .set(authHeader)
        .send({
          title: 'Breaking Bad',
          type: 'TV_SERIES',
          genres: ['Crime', 'Drama'],
          releaseYear: 2008,
          totalSeasons: 5
        });

      expect(createRes.status).toBe(201);
      expect(createRes.body.data.title).toBe('Breaking Bad');

      const xssRes = await request(app)
        .post('/api/shows')
        .set(authHeader)
        .send({ title: 'Bad Poster', posterUrl: 'javascript:alert(1)' });
      expect(xssRes.status).toBe(400);

      const yearRes = await request(app)
        .post('/api/shows')
        .set(authHeader)
        .send({ title: 'Future Show', releaseYear: 9999 });
      expect(yearRes.status).toBe(400);
    });

    it('prevents other users from mutating or deleting another user’s catalog show', async () => {
      const userA = await createAuthenticatedUser({
        username: 'tv_a',
        email: 'tva@test.com',
        allowedApps: ['SHOW_RATER']
      });
      const userB = await createAuthenticatedUser({
        username: 'tv_b',
        email: 'tvb@test.com',
        allowedApps: ['SHOW_RATER']
      });

      const created = await request(app)
        .post('/api/shows')
        .set(userA.authHeader)
        .send({ title: 'Severance', releaseYear: 2022 });
      const showId = created.body.data._id;

      // User B attempts to mutate User A's show -> 403
      const updateB = await request(app)
        .put(`/api/shows/${showId}`)
        .set(userB.authHeader)
        .send({ title: 'Hacked Title' });
      expect(updateB.status).toBe(403);

      // User B attempts to delete User A's show -> 403
      const deleteB = await request(app)
        .delete(`/api/shows/${showId}`)
        .set(userB.authHeader);
      expect(deleteB.status).toBe(403);

      // User A cannot overwrite createdBy via mass assignment
      const updateA = await request(app)
        .put(`/api/shows/${showId}`)
        .set(userA.authHeader)
        .send({ title: 'Severance (Updated)', createdBy: userB.user._id });
      expect(updateA.status).toBe(200);
      expect(String(updateA.body.data.createdBy)).toBe(String(userA.user._id));
    });
  });

  describe('Show Ratings & Favorites', () => {
    it('saves ratings, tracks ratingHistory, toggles favorite, and validates bounds', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SHOW_RATER'] });
      const show = await Show.create({ title: 'Dark', type: 'TV_SERIES', genres: ['Sci-Fi'] });

      // Invalid rating > 10 -> 400
      const badRating = await request(app)
        .post(`/api/shows/${show._id}/rating`)
        .set(authHeader)
        .send({ rating: 15 });
      expect(badRating.status).toBe(400);

      // Initial rating
      const r1 = await request(app)
        .post(`/api/shows/${show._id}/rating`)
        .set(authHeader)
        .send({ rating: 9.2, status: 'COMPLETED', reason: 'Mind-blowing' });
      expect(r1.status).toBe(200);
      expect(r1.body.data.rating).toBe(9.2);
      expect(r1.body.data.ratingHistory.length).toBe(1);

      // Update rating -> appends to ratingHistory
      const r2 = await request(app)
        .post(`/api/shows/${show._id}/rating`)
        .set(authHeader)
        .send({ rating: 9.6, reason: 'Rewatch perfection' });
      expect(r2.status).toBe(200);
      expect(r2.body.data.ratingHistory.length).toBe(2);

      // Toggle favorite
      const favRes = await request(app)
        .patch(`/api/shows/ratings/${r2.body.data._id}/favorite`)
        .set(authHeader);
      expect(favRes.status).toBe(200);
      expect(favRes.body.isFavorite).toBe(true);

      // Get my ratings with safe sort
      const myRes = await request(app)
        .get('/api/shows/ratings/my?sort=-rating')
        .set(authHeader);
      expect(myRes.status).toBe(200);
      expect(myRes.body.count).toBe(1);

      // Delete rating
      const delRes = await request(app)
        .delete(`/api/shows/ratings/${r2.body.data._id}`)
        .set(authHeader);
      expect(delRes.status).toBe(200);
    });
  });

  describe('Show Lists (System + Custom)', () => {
    it('returns 6 system lists, creates/reorders custom lists, and enforces privacy', async () => {
      const userA = await createAuthenticatedUser({
        username: 'list_a',
        email: 'la@test.com',
        allowedApps: ['SHOW_RATER']
      });
      const userB = await createAuthenticatedUser({
        username: 'list_b',
        email: 'lb@test.com',
        allowedApps: ['SHOW_RATER']
      });

      const s1 = await Show.create({ title: 'Andor', type: 'TV_SERIES' });
      const s2 = await Show.create({ title: 'Chernobyl', type: 'MINISERIES' });

      // Rate s1 as favorite so it appears in system-favourites
      await request(app)
        .post(`/api/shows/${s1._id}/rating`)
        .set(userA.authHeader)
        .send({ rating: 9.5, isFavorite: true, status: 'COMPLETED' });

      // Reserved system list name -> 400
      const reservedRes = await request(app)
        .post('/api/lists')
        .set(userA.authHeader)
        .send({ title: 'Favourites' });
      expect(reservedRes.status).toBe(400);

      // Unsafe coverImage -> 400
      const badCover = await request(app)
        .post('/api/lists')
        .set(userA.authHeader)
        .send({ title: 'Sci-Fi Gems', coverImage: 'javascript:alert(1)' });
      expect(badCover.status).toBe(400);

      // Create custom private list
      const createList = await request(app)
        .post('/api/lists')
        .set(userA.authHeader)
        .send({ title: 'Top Sci-Fi', isRanked: true, isPublic: false });
      expect(createList.status).toBe(201);
      const listId = createList.body.data._id;

      // Add 2 shows & reorder
      await request(app)
        .post(`/api/lists/${listId}/items`)
        .set(userA.authHeader)
        .send({ showId: s1._id });
      await request(app)
        .post(`/api/lists/${listId}/items`)
        .set(userA.authHeader)
        .send({ showId: s2._id });

      const reorderRes = await request(app)
        .put(`/api/lists/${listId}/reorder`)
        .set(userA.authHeader)
        .send({ orderedShowIds: [s2._id, s1._id] });
      expect(reorderRes.status).toBe(200);
      expect(String(reorderRes.body.data.items[0].show._id)).toBe(String(s2._id));

      // User B cannot view User A's private list -> 403
      const privRes = await request(app)
        .get(`/api/lists/${listId}`)
        .set(userB.authHeader);
      expect(privRes.status).toBe(403);

      // GET /api/lists returns 6 system lists + 1 custom list = 7
      const allLists = await request(app).get('/api/lists').set(userA.authHeader);
      expect(allLists.status).toBe(200);
      expect(allLists.body.count).toBe(7);
      const favSystem = allLists.body.data.find((l) => l._id === 'system-favourites');
      expect(favSystem.itemCount).toBe(1);
    });
  });

  describe('Bulk Notes Import & Rate Limiting', () => {
    it('batch imports shows from notes, rejects non-text files, and enforces rate limit', async () => {
      const { authHeader } = await createAuthenticatedUser({ allowedApps: ['SHOW_RATER'] });

      // Non-text file -> 400
      const badFile = await request(app)
        .post('/api/shows/import-notes')
        .set(authHeader)
        .attach('file', Buffer.from('binary'), {
          filename: 'payload.exe',
          contentType: 'application/octet-stream'
        });
      expect(badFile.status).toBe(400);

      // Valid notes text import
      const notes = [
        'INDIAN SHOWS',
        '1. Mirzapur - s2 (8.5/10)',
        'INTERNATIONAL',
        '1. Succession (9.5/10)',
        'The Bear'
      ].join('\n');

      const importRes = await request(app)
        .post('/api/shows/import-notes')
        .set(authHeader)
        .send({ text: notes });
      expect(importRes.status).toBe(200);
      expect(importRes.body.stats.newCatalogShowsCreated).toBe(3);
      expect(importRes.body.stats.newRatingsCreated).toBe(3);

      // 3 more requests (total 5 including badFile + importRes), 6th -> 429
      for (let i = 0; i < 3; i++) {
        await request(app).post('/api/shows/import-notes').set(authHeader).send({ text: '' });
      }
      const limited = await request(app)
        .post('/api/shows/import-notes')
        .set(authHeader)
        .send({ text: '1. Lost (8/10)' });
      expect(limited.status).toBe(429);
      expect(limited.headers['retry-after']).toBeDefined();
    });
  });
});

const mongoose = require('mongoose');
const xlsx = require('xlsx');
const Book = require('../models/Book');
const BookEntry = require('../models/BookEntry');

// =========================================================================
// HELPERS
// =========================================================================

const normalizeStatus = (rawStatus) => {
  if (!rawStatus) return 'TO_READ';
  const s = String(rawStatus).trim().toUpperCase();
  if (['READ', 'COMPLETED', 'FINISHED'].includes(s)) return 'READ';
  if (['READING', 'CURRENTLY READING', 'IN PROGRESS'].includes(s)) return 'READING';
  if (['ON_HOLD', 'ON HOLD', 'PAUSED'].includes(s)) return 'ON_HOLD';
  if (['DROPPED', 'DNF', 'ABANDONED'].includes(s)) return 'DROPPED';
  return 'TO_READ';
};

const deriveDifficultyTier = (score, rawTier) => {
  if (rawTier && ['Beginner', 'Medium', 'Advanced'].includes(String(rawTier).trim())) {
    return String(rawTier).trim();
  }
  const num = Number(score);
  if (isNaN(num)) return '';
  if (num <= 3) return 'Beginner';
  if (num <= 6) return 'Medium';
  return 'Advanced';
};

const extractSeriesOrder = (title) => {
  const match = String(title || '').match(/\(Book\s*(\d+(?:\.\d+)?)\)/i);
  return match ? parseFloat(match[1]) : null;
};

// =========================================================================
// 0. GEMINI AI AUTO-FILL BOOK METADATA
// =========================================================================

/**
 * @desc    Fetch book metadata (author, genre, series, Goodreads rating, difficulty, popularity) via Gemini
 * @route   POST /api/books/autofill
 * @access  Private
 */
exports.autofillBookDetails = async (req, res) => {
  try {
    const { title, author } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a book title first'
      });
    }

    const cleanQuery = title.trim();
    const authorHint = author && author.trim() ? ` by ${author.trim()}` : '';

    // 1. Check if this book already exists in your local canonical Book catalog first
    const existingBook = await Book.findOne({
      title: { $regex: new RegExp(`^${cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    }).lean();

    if (existingBook && existingBook.author && existingBook.goodreadsRating) {
      return res.status(200).json({
        success: true,
        source: 'catalog',
        data: {
          title: existingBook.title,
          author: existingBook.author,
          genre: existingBook.genre || 'Fiction & Literature',
          series: existingBook.series || '',
          seriesOrder: existingBook.seriesOrder ?? null,
          difficulty: existingBook.difficulty ?? 3,
          difficultyTier: existingBook.difficultyTier || deriveDifficultyTier(existingBook.difficulty ?? 3),
          goodreadsRating: existingBook.goodreadsRating,
          popularityTier: existingBook.popularityTier || 'Bestseller',
          overview: existingBook.overview || ''
        }
      });
    }

    // 2. Call Gemini API with Structured JSON Schema
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({
        success: false,
        message: 'GEMINI_API_KEY is not configured on the server'
      });
    }

    const prompt = `Identify the published book "${cleanQuery}"${authorHint} and return accurate bibliographic metadata.
Rules:
- title: Official canonical English title of the book (include "(Book N)" suffix ONLY if it is part of a numbered series, e.g., "The Lightning Thief (Book 1)").
- author: Primary author's full name.
- genre: Pick the single best matching category from: "Sci-Fi", "Fiction & Literature", "Mystery & Thriller", "Mythological Fiction", "Self-Help & Motivational", "Science & History", "Finance & Business", "Psychology & Relationships", "Biography & Memoir", "Philosophy & Spirituality", "Fantasy", "Horror & Supernatural", "Historical Fiction", "Graphic Novels & Manga", "True Crime & Investigative Journalism", "Romance", "Young Adult (YA)".
- series: Name of the book series if it belongs to one (e.g., "Harry Potter", "The Shiva Trilogy"), otherwise empty string "".
- seriesOrder: Numeric position in the series (e.g., 1, 2) if part of a series, otherwise null.
- goodreadsRating: Typical Goodreads average rating out of 5.0 (e.g., 4.25).
- popularityTier: Must be one of "Mega-Bestseller", "Bestseller", "Popular", or "Niche / Regional Hit".
- difficulty: Reading complexity score from 1 (very light/easy) to 10 (dense academic/philosophical/literary prose).
- overview: Concise 1-2 sentence synopsis.`;

    const responseSchema = {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        author: { type: 'STRING' },
        genre: { type: 'STRING' },
        series: { type: 'STRING' },
        seriesOrder: { type: 'NUMBER', nullable: true },
        goodreadsRating: { type: 'NUMBER' },
        popularityTier: {
          type: 'STRING',
          enum: ['Mega-Bestseller', 'Bestseller', 'Popular', 'Niche / Regional Hit']
        },
        difficulty: { type: 'INTEGER' },
        overview: { type: 'STRING' }
      },
      required: ['title', 'author', 'genre', 'series', 'goodreadsRating', 'popularityTier', 'difficulty', 'overview']
    };

    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const aiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema
        }
      })
    });

    if (!aiResponse.ok) {
      const errText = await aiResponse.text();
      console.error('Gemini API HTTP Error:', aiResponse.status, errText);
      return res.status(502).json({
        success: false,
        message: 'Could not fetch book details from Gemini right now'
      });
    }

    const aiJson = await aiResponse.json();
    const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return res.status(502).json({
        success: false,
        message: 'Empty response received from Gemini'
      });
    }

    const parsed = JSON.parse(rawText);
    const clampedDifficulty = Math.min(10, Math.max(1, Number(parsed.difficulty) || 3));
    const clampedGr = parsed.goodreadsRating
      ? Number(Math.min(5, Math.max(0, Number(parsed.goodreadsRating))).toFixed(2))
      : null;

    return res.status(200).json({
      success: true,
      source: 'gemini',
      data: {
        title: String(parsed.title || cleanQuery).trim(),
        author: String(parsed.author || '').trim(),
        genre: String(parsed.genre || 'Fiction & Literature').trim(),
        series: String(parsed.series || '').trim(),
        seriesOrder: parsed.seriesOrder ?? extractSeriesOrder(parsed.title),
        goodreadsRating: clampedGr,
        popularityTier: parsed.popularityTier || 'Bestseller',
        difficulty: clampedDifficulty,
        difficultyTier: deriveDifficultyTier(clampedDifficulty),
        overview: String(parsed.overview || '').trim()
      }
    });
  } catch (error) {
    console.error('Autofill Book Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to auto-fill book details'
    });
  }
};

// =========================================================================
// 1. USER SHELF & READING ENTRIES
// =========================================================================

/**
 * @desc    Get all books on the authenticated user's shelf with filters & sorting
 * @route   GET /api/books/my
 * @access  Private
 */
exports.getMyBooks = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, genre, difficultyTier, popularityTier, isFavorite, search, sortBy = 'updatedAt' } = req.query;

    const entryFilter = { user: userId };
    if (status && status !== 'ALL') {
      entryFilter.status = normalizeStatus(status);
    }
    if (isFavorite === 'true') {
      entryFilter.isFavorite = true;
    }

    let entries = await BookEntry.find(entryFilter)
      .populate('book')
      .lean();

    entries = entries.filter((e) => Boolean(e.book));

    if (genre && genre !== 'ALL') {
      entries = entries.filter((e) => e.book.genre?.toLowerCase() === genre.trim().toLowerCase());
    }
    if (difficultyTier && difficultyTier !== 'ALL') {
      entries = entries.filter((e) => e.book.difficultyTier === difficultyTier);
    }
    if (popularityTier && popularityTier !== 'ALL') {
      entries = entries.filter((e) => e.book.popularityTier === popularityTier);
    }
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      entries = entries.filter(
        (e) =>
          (e.book.title || '').toLowerCase().includes(q) ||
          (e.book.author || '').toLowerCase().includes(q) ||
          (e.book.series || '').toLowerCase().includes(q) ||
          (e.book.genre || '').toLowerCase().includes(q)
      );
    }

    entries.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return (a.book.title || '').localeCompare(b.book.title || '');
        case 'author':
          return (a.book.author || '').localeCompare(b.book.author || '');
        case 'goodreadsRating':
          return (b.book.goodreadsRating || 0) - (a.book.goodreadsRating || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'difficulty':
          return (a.book.difficulty || 99) - (b.book.difficulty || 99);
        default:
          return new Date(b.updatedAt) - new Date(a.updatedAt);
      }
    });

    return res.status(200).json({
      success: true,
      count: entries.length,
      data: entries
    });
  } catch (error) {
    console.error('Get My Books Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Get summary dashboard analytics (mirrors Excel Dashboard & Summary tab)
 * @route   GET /api/books/stats
 * @access  Private
 */
exports.getReadingStats = async (req, res) => {
  try {
    const userId = req.user._id;
    const entries = await BookEntry.find({ user: userId }).populate('book').lean();
    const valid = entries.filter((e) => Boolean(e.book));

    const total = valid.length;
    const readCount = valid.filter((e) => e.status === 'READ').length;
    const readingCount = valid.filter((e) => e.status === 'READING').length;
    const toReadCount = valid.filter((e) => e.status === 'TO_READ').length;
    const onHoldCount = valid.filter((e) => e.status === 'ON_HOLD').length;
    const droppedCount = valid.filter((e) => e.status === 'DROPPED').length;
    const favoritesCount = valid.filter((e) => e.isFavorite).length;

    const grRatings = valid.map((e) => e.book.goodreadsRating).filter((r) => typeof r === 'number');
    const avgGoodreadsRating = grRatings.length
      ? Number((grRatings.reduce((sum, r) => sum + r, 0) / grRatings.length).toFixed(2))
      : 0;

    const difficulties = valid.map((e) => e.book.difficulty).filter((d) => typeof d === 'number');
    const avgDifficulty = difficulties.length
      ? Number((difficulties.reduce((sum, d) => sum + d, 0) / difficulties.length).toFixed(2))
      : 0;

    const genreMap = {};
    const difficultyMap = {
      Beginner: { total: 0, read: 0 },
      Medium: { total: 0, read: 0 },
      Advanced: { total: 0, read: 0 }
    };

    for (const entry of valid) {
      const g = entry.book.genre || 'Uncategorized';
      if (!genreMap[g]) {
        genreMap[g] = { genre: g, total: 0, read: 0, ratingSum: 0, ratingCount: 0 };
      }
      genreMap[g].total += 1;
      if (entry.status === 'READ') genreMap[g].read += 1;
      if (typeof entry.book.goodreadsRating === 'number') {
        genreMap[g].ratingSum += entry.book.goodreadsRating;
        genreMap[g].ratingCount += 1;
      }

      const tier = entry.book.difficultyTier;
      if (tier && difficultyMap[tier]) {
        difficultyMap[tier].total += 1;
        if (entry.status === 'READ') difficultyMap[tier].read += 1;
      }
    }

    const byGenre = Object.values(genreMap)
      .map((g) => ({
        genre: g.genre,
        total: g.total,
        read: g.read,
        avgGoodreadsRating: g.ratingCount ? Number((g.ratingSum / g.ratingCount).toFixed(2)) : 0
      }))
      .sort((a, b) => b.total - a.total);

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalBooks: total,
          read: readCount,
          reading: readingCount,
          toRead: toReadCount,
          onHold: onHoldCount,
          dropped: droppedCount,
          favorites: favoritesCount,
          completionPercentage: total ? Number(((readCount / total) * 100).toFixed(1)) : 0,
          avgGoodreadsRating,
          avgDifficulty
        },
        byDifficultyTier: difficultyMap,
        byGenre
      }
    });
  } catch (error) {
    console.error('Get Reading Stats Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Add a new book (upserts canonical Book + creates user's BookEntry)
 * @route   POST /api/books
 * @access  Private
 */
exports.addBook = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      title,
      author,
      genre,
      series,
      seriesOrder,
      difficulty,
      difficultyTier,
      goodreadsRating,
      popularityTier,
      totalPages,
      overview,
      coverUrl,
      status,
      rating,
      currentPage,
      isFavorite,
      notes,
      review,
      startedDate,
      finishedDate
    } = req.body;

    if (!title || !title.trim() || !author || !author.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Book title and author are required'
      });
    }

    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();

    let book = await Book.findOne({
      title: { $regex: new RegExp(`^${cleanTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
      author: { $regex: new RegExp(`^${cleanAuthor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
    });

    if (!book) {
      const parsedDifficulty = difficulty !== undefined && difficulty !== '' ? Number(difficulty) : null;
      book = await Book.create({
        title: cleanTitle,
        author: cleanAuthor,
        genre: genre ? genre.trim() : 'Uncategorized',
        series: series ? series.trim() : '',
        seriesOrder: seriesOrder ?? extractSeriesOrder(cleanTitle),
        difficulty: parsedDifficulty,
        difficultyTier: deriveDifficultyTier(parsedDifficulty, difficultyTier),
        goodreadsRating: goodreadsRating !== undefined && goodreadsRating !== '' ? Number(goodreadsRating) : null,
        popularityTier: popularityTier ? popularityTier.trim() : '',
        totalPages: totalPages ? Number(totalPages) : null,
        overview: overview ? overview.trim() : '',
        coverUrl: coverUrl ? coverUrl.trim() : '',
        createdBy: userId
      });
    }

    const existingEntry = await BookEntry.findOne({ user: userId, book: book._id });
    if (existingEntry) {
      return res.status(409).json({
        success: false,
        message: `"${book.title}" is already in your reading list`
      });
    }

    const normalizedStatus = normalizeStatus(status);
    const numericRating = rating !== undefined && rating !== null && rating !== '' ? Number(rating) : null;

    const entry = await BookEntry.create({
      user: userId,
      book: book._id,
      status: normalizedStatus,
      rating: numericRating,
      ratingHistory:
        numericRating !== null
          ? [{ score: numericRating, reason: 'Initial rating', changedAt: new Date() }]
          : [],
      currentPage: currentPage ? Number(currentPage) : 0,
      isFavorite: Boolean(isFavorite),
      notes: notes ? notes.trim() : '',
      review: review ? review.trim() : '',
      startedDate: startedDate || (normalizedStatus === 'READING' ? new Date() : null),
      finishedDate: finishedDate || (normalizedStatus === 'READ' ? new Date() : null)
    });

    const populated = await BookEntry.findById(entry._id).populate('book');

    return res.status(201).json({
      success: true,
      message: `"${book.title}" added to your list`,
      data: populated
    });
  } catch (error) {
    console.error('Add Book Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Edit both canonical book metadata and user's personal entry
 * @route   PUT /api/books/entries/:entryId
 * @access  Private
 */
exports.updateBookEntry = async (req, res) => {
  try {
    const { entryId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      return res.status(400).json({ success: false, message: 'Invalid entry ID' });
    }

    const entry = await BookEntry.findOne({ _id: entryId, user: userId });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    const {
      title,
      author,
      genre,
      series,
      seriesOrder,
      difficulty,
      difficultyTier,
      goodreadsRating,
      popularityTier,
      totalPages,
      overview,
      coverUrl,
      status,
      rating,
      ratingReason,
      currentPage,
      rereadCount,
      isFavorite,
      notes,
      review,
      startedDate,
      finishedDate
    } = req.body;

    const book = await Book.findById(entry.book);
    if (book) {
      if (title !== undefined && title.trim()) book.title = title.trim();
      if (author !== undefined && author.trim()) book.author = author.trim();
      if (genre !== undefined) book.genre = genre.trim();
      if (series !== undefined) book.series = series.trim();
      if (seriesOrder !== undefined) book.seriesOrder = seriesOrder === '' ? null : Number(seriesOrder);
      if (difficulty !== undefined) {
        book.difficulty = difficulty === '' || difficulty === null ? null : Number(difficulty);
        book.difficultyTier = deriveDifficultyTier(book.difficulty, difficultyTier);
      } else if (difficultyTier !== undefined) {
        book.difficultyTier = difficultyTier;
      }
      if (goodreadsRating !== undefined) {
        book.goodreadsRating = goodreadsRating === '' || goodreadsRating === null ? null : Number(goodreadsRating);
      }
      if (popularityTier !== undefined) book.popularityTier = popularityTier.trim();
      if (totalPages !== undefined) book.totalPages = totalPages === '' || totalPages === null ? null : Number(totalPages);
      if (overview !== undefined) book.overview = overview.trim();
      if (coverUrl !== undefined) book.coverUrl = coverUrl.trim();

      await book.save();
    }

    if (status !== undefined) {
      const nextStatus = normalizeStatus(status);
      if (nextStatus === 'READ' && entry.status !== 'READ' && !finishedDate && !entry.finishedDate) {
        entry.finishedDate = new Date();
      }
      if (nextStatus === 'READING' && entry.status !== 'READING' && !startedDate && !entry.startedDate) {
        entry.startedDate = new Date();
      }
      entry.status = nextStatus;
    }

    if (rating !== undefined) {
      entry._ratingChangeReason = ratingReason || 'Rating updated';
      entry.rating = rating === '' || rating === null ? null : Number(rating);
    }

    if (currentPage !== undefined) entry.currentPage = Number(currentPage) || 0;
    if (rereadCount !== undefined) entry.rereadCount = Number(rereadCount) || 0;
    if (isFavorite !== undefined) entry.isFavorite = Boolean(isFavorite);
    if (notes !== undefined) entry.notes = notes.trim();
    if (review !== undefined) entry.review = review.trim();
    if (startedDate !== undefined) entry.startedDate = startedDate || null;
    if (finishedDate !== undefined) entry.finishedDate = finishedDate || null;

    await entry.save();

    const populated = await BookEntry.findById(entry._id).populate('book');

    return res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: populated
    });
  } catch (error) {
    console.error('Update Book Entry Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Quick toggle favorite flag on a user's book entry
 * @route   PATCH /api/books/entries/:entryId/favorite
 * @access  Private
 */
exports.toggleFavorite = async (req, res) => {
  try {
    const { entryId } = req.params;
    const entry = await BookEntry.findOne({ _id: entryId, user: req.user._id });

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    entry.isFavorite = !entry.isFavorite;
    await entry.save();

    const populated = await BookEntry.findById(entry._id).populate('book');

    return res.status(200).json({
      success: true,
      data: populated
    });
  } catch (error) {
    console.error('Toggle Favorite Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Quick update reading status
 * @route   PATCH /api/books/entries/:entryId/status
 * @access  Private
 */
exports.updateStatus = async (req, res) => {
  try {
    const { entryId } = req.params;
    const { status } = req.body;

    const entry = await BookEntry.findOne({ _id: entryId, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    const nextStatus = normalizeStatus(status);
    entry.status = nextStatus;
    if (nextStatus === 'READING' && !entry.startedDate) entry.startedDate = new Date();
    if (nextStatus === 'READ' && !entry.finishedDate) entry.finishedDate = new Date();

    await entry.save();
    const populated = await BookEntry.findById(entry._id).populate('book');

    return res.status(200).json({
      success: true,
      data: populated
    });
  } catch (error) {
    console.error('Update Status Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc    Remove a book from the user's shelf
 * @route   DELETE /api/books/entries/:entryId
 * @access  Private
 */
exports.removeBookEntry = async (req, res) => {
  try {
    const { entryId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      return res.status(400).json({ success: false, message: 'Invalid entry ID' });
    }

    const deleted = await BookEntry.findOneAndDelete({
      _id: entryId,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Book removed from your shelf',
      data: { _id: deleted._id }
    });
  } catch (error) {
    console.error('Remove Book Entry Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// 2. BULK EXCEL IMPORT
// =========================================================================

/**
 * @desc    Bulk import books from Excel (.xlsx / .xls)
 * @route   POST /api/books/import-excel
 * @access  Private
 */
exports.importFromExcel = async (req, res) => {
  try {
    const userId = req.user._id;

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please upload an Excel file (.xlsx or .xls)'
      });
    }

    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });

    const targetSheetName = workbook.SheetNames.includes('Reading Tracker')
      ? 'Reading Tracker'
      : workbook.SheetNames[0];

    const worksheet = workbook.Sheets[targetSheetName];
    const rows = xlsx.utils.sheet_to_json(worksheet, { defval: '' });

    if (!rows || rows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'The uploaded Excel sheet is empty'
      });
    }

    let createdCatalogCount = 0;
    let addedToShelfCount = 0;
    let updatedShelfCount = 0;
    let skippedCount = 0;
    const errors = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];

      const rawTitle = String(row['Book Title'] || row['Title'] || '').trim();
      const rawAuthor = String(row['Author'] || '').trim();

      if (!rawTitle || !rawAuthor) {
        skippedCount++;
        continue;
      }

      try {
        const genre = String(row['Genre'] || 'Uncategorized').trim();
        const series = String(row['Series'] || '').trim();
        const difficulty = row['Difficulty (1-10)'] !== '' ? Number(row['Difficulty (1-10)']) : null;
        const difficultyTier = deriveDifficultyTier(difficulty, row['Difficulty Tier']);
        const goodreadsRating =
          row['Goodreads Rating (out of 5)'] !== '' ? Number(row['Goodreads Rating (out of 5)']) : null;
        const popularityTier = String(row['Popularity Tier'] || '').trim();
        const status = normalizeStatus(row['Status']);
        const notes = String(row['Notes'] || '').trim();

        let normalizedRating = null;
        const rawPersonalRating = row['Personal Rating (1-5)'] ?? row['Rating'];
        if (rawPersonalRating !== '' && rawPersonalRating !== null && rawPersonalRating !== undefined) {
          const parsed = Number(rawPersonalRating);
          if (!isNaN(parsed)) {
            normalizedRating = parsed <= 5 ? Number((parsed * 2).toFixed(1)) : Math.min(10, parsed);
          }
        }

        let book = await Book.findOne({
          title: { $regex: new RegExp(`^${rawTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
          author: { $regex: new RegExp(`^${rawAuthor.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') }
        });

        if (!book) {
          book = await Book.create({
            title: rawTitle,
            author: rawAuthor,
            genre,
            series,
            seriesOrder: extractSeriesOrder(rawTitle),
            difficulty: !isNaN(difficulty) ? difficulty : null,
            difficultyTier,
            goodreadsRating: !isNaN(goodreadsRating) ? goodreadsRating : null,
            popularityTier,
            createdBy: userId
          });
          createdCatalogCount++;
        } else {
          let dirty = false;
          if (!book.series && series) { book.series = series; dirty = true; }
          if (!book.difficulty && difficulty) { book.difficulty = difficulty; dirty = true; }
          if (!book.difficultyTier && difficultyTier) { book.difficultyTier = difficultyTier; dirty = true; }
          if (!book.goodreadsRating && goodreadsRating) { book.goodreadsRating = goodreadsRating; dirty = true; }
          if (!book.popularityTier && popularityTier) { book.popularityTier = popularityTier; dirty = true; }
          if (dirty) await book.save();
        }

        let entry = await BookEntry.findOne({ user: userId, book: book._id });
        if (!entry) {
          await BookEntry.create({
            user: userId,
            book: book._id,
            status,
            rating: normalizedRating,
            ratingHistory:
              normalizedRating !== null
                ? [{ score: normalizedRating, reason: 'Imported from Excel', changedAt: new Date() }]
                : [],
            notes,
            finishedDate: status === 'READ' ? new Date() : null
          });
          addedToShelfCount++;
        } else {
          entry.status = status;
          if (normalizedRating !== null) entry.rating = normalizedRating;
          if (notes) entry.notes = notes;
          await entry.save();
          updatedShelfCount++;
        }
      } catch (rowErr) {
        errors.push({ row: i + 2, title: rawTitle, error: rowErr.message });
      }
    }

    return res.status(200).json({
      success: true,
      message: `Import complete from "${targetSheetName}"`,
      summary: {
        totalRowsProcessed: rows.length,
        newCatalogBooksCreated: createdCatalogCount,
        addedToYourShelf: addedToShelfCount,
        updatedOnYourShelf: updatedShelfCount,
        skippedRows: skippedCount,
        errorCount: errors.length
      },
      errors
    });
  } catch (error) {
    console.error('Excel Import Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =========================================================================
// 3. SHARED CATALOG SEARCH
// =========================================================================

/**
 * @desc    Search shared canonical Book catalog
 * @route   GET /api/books/catalog
 * @access  Private
 */
exports.searchCatalog = async (req, res) => {
  try {
    const { search, genre, page = 1, limit = 25 } = req.query;
    const filter = {};

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { author: regex }, { series: regex }];
    }
    if (genre && genre !== 'ALL') {
      filter.genre = genre;
    }

    const skip = (Math.max(1, parseInt(page, 10)) - 1) * Math.max(1, parseInt(limit, 10));
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10)));

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ title: 1 }).skip(skip).limit(pageSize).lean(),
      Book.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      data: books,
      pagination: {
        total,
        page: parseInt(page, 10),
        pages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    console.error('Search Catalog Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
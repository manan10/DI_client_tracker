const mongoose = require('mongoose');
const xlsx = require('xlsx');
const Book = require('../models/Book');
const BookEntry = require('../models/BookEntry');
const ReadingLog = require('../models/ReadingLog');

// =========================================================================
// HELPERS
// =========================================================================

const MAX_IMPORT_ROWS = 2000;
const MAX_SEARCH_LENGTH = 100;
const MAX_PROGRESS_VALUE = 50000;

const escapeRegex = (str) => String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizePromptInput = (str, maxLen = 200) =>
  String(str || '')
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/["`\\]/g, '')
    .trim()
    .slice(0, maxLen);

const isValidHttpUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(String(value).trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const parseFiniteNumber = (val, { min = -Infinity, max = Infinity } = {}) => {
  if (val === undefined || val === null || val === '') return { ok: true, value: null };
  const num = Number(val);
  if (!Number.isFinite(num) || num < min || num > max) {
    return { ok: false, value: null };
  }
  return { ok: true, value: num };
};

const handleControllerError = (res, context, error) => {
  console.error(`${context}:`, error);
  if (error?.name === 'ValidationError' || error?.name === 'CastError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error?.code === 11000) {
    return res.status(409).json({ success: false, message: 'Duplicate record already exists' });
  }
  return res.status(500).json({ success: false, message: 'Internal server error' });
};

const normalizeStatus = (rawStatus) => {
  if (!rawStatus) return 'TO_READ';
  const s = String(rawStatus).trim().toUpperCase();
  if (['READ', 'COMPLETED', 'FINISHED'].includes(s)) return 'READ';
  if (['READING', 'CURRENTLY READING', 'IN PROGRESS'].includes(s)) return 'READING';
  if (['WISHLIST', 'WISH LIST', 'WANT TO BUY', 'BUY'].includes(s)) return 'WISHLIST';
  if (['ON_HOLD', 'ON HOLD', 'PAUSED'].includes(s)) return 'ON_HOLD';
  if (['DROPPED', 'DNF', 'ABANDONED'].includes(s)) return 'DROPPED';
  return 'TO_READ';
};

const deriveDifficultyTier = (score, rawTier) => {
  if (rawTier && ['Beginner', 'Medium', 'Advanced'].includes(String(rawTier).trim())) {
    return String(rawTier).trim();
  }
  const num = Number(score);
  if (!Number.isFinite(num) || score === null || score === '') return '';
  if (num <= 3) return 'Beginner';
  if (num <= 6) return 'Medium';
  return 'Advanced';
};

const extractSeriesOrder = (title) => {
  const match = String(title || '').match(/\(Book\s*(\d+(?:\.\d+)?)\)/i);
  return match ? parseFloat(match[1]) : null;
};

const findBookByTitleAndAuthor = (title, author) =>
  Book.findOne({
    title: { $regex: new RegExp(`^${escapeRegex(title)}$`, 'i') },
    author: { $regex: new RegExp(`^${escapeRegex(author)}$`, 'i') }
  });

const findOrCreateCanonicalBook = async (payload, userId) => {
  const existing = await findBookByTitleAndAuthor(payload.title, payload.author);
  if (existing) return existing;
  try {
    return await Book.create({ ...payload, createdBy: userId });
  } catch (err) {
    if (err?.code === 11000) {
      const raced = await findBookByTitleAndAuthor(payload.title, payload.author);
      if (raced) return raced;
    }
    throw err;
  }
};

// Returns "YYYY-MM-DD" in server local time if client doesn't pass one
const getFallbackDateKey = (dateObj = new Date()) => {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Pure UTC-noon date arithmetic on "YYYY-MM-DD" strings so DST/timezones never shift days
const shiftDateKey = (dateKey, deltaDays) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const ny = dt.getUTCFullYear();
  const nm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const nd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ny}-${nm}-${nd}`;
};

// Pure computation of current streak, longest streak, and active days from distinct dateKey strings
const computeStreakFromDates = (rawDates, todayKey) => {
  const validDates = rawDates
    .filter((d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();

  const dateSet = new Set(validDates);
  const readToday = dateSet.has(todayKey);
  const yesterdayKey = shiftDateKey(todayKey, -1);

  let currentStreak = 0;
  let cursor = readToday ? todayKey : dateSet.has(yesterdayKey) ? yesterdayKey : null;

  while (cursor && dateSet.has(cursor)) {
    currentStreak += 1;
    cursor = shiftDateKey(cursor, -1);
  }

  let longestStreak = 0;
  let running = 0;
  let prevDate = null;

  for (const d of validDates) {
    if (prevDate && shiftDateKey(prevDate, 1) === d) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevDate = d;
  }

  return {
    currentStreak,
    longestStreak,
    totalActiveDays: validDates.length,
    readToday,
    todayKey
  };
};

// Computes streak stats by querying distinct dateKeys (used by endpoints that don't already aggregate all logs)
const computeUserStreakStats = async (userId, todayKey) => {
  const distinctDates = await ReadingLog.distinct('dateKey', { user: userId });
  return computeStreakFromDates(distinctDates, todayKey);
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

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a book title first'
      });
    }

    const cleanQuery = sanitizePromptInput(title, 200);
    const cleanAuthorHint = sanitizePromptInput(author, 150);
    const authorHint = cleanAuthorHint ? ` by ${cleanAuthorHint}` : '';

    // 1. Check if this book already exists in your local canonical Book catalog first
    const existingBook = await Book.findOne({
      title: { $regex: new RegExp(`^${escapeRegex(cleanQuery)}$`, 'i') }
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
          totalPages: existingBook.totalPages ?? null,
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
- totalPages: Typical standard paperback/hardcover page count as an integer (e.g., 320).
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
        totalPages: { type: 'INTEGER', nullable: true },
        overview: { type: 'STRING' }
      },
      required: ['title', 'author', 'genre', 'series', 'goodreadsRating', 'popularityTier', 'difficulty', 'overview']
    };

    const geminiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

    const aiResponse = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      signal: AbortSignal.timeout(15000),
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

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return res.status(502).json({
        success: false,
        message: 'Malformed JSON response received from Gemini'
      });
    }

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
        totalPages: parsed.totalPages ? Number(parsed.totalPages) : null,
        overview: String(parsed.overview || '').trim()
      }
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      return res.status(504).json({ success: false, message: 'Gemini request timed out' });
    }
    return handleControllerError(res, 'Autofill Book Error', error);
  }
};

// =========================================================================
// 1. DAILY HABIT CALENDAR & READING LOGS
// =========================================================================

/**
 * @desc    Get daily reading logs for a month + streak stats
 * @route   GET /api/books/logs?month=YYYY-MM&todayKey=YYYY-MM-DD
 * @access  Private
 */
exports.getReadingLogs = async (req, res) => {
  try {
    const userId = req.user._id;
    const todayKey = /^\d{4}-\d{2}-\d{2}$/.test(req.query.todayKey || '')
      ? req.query.todayKey
      : getFallbackDateKey();

    const targetMonth = /^\d{4}-\d{2}$/.test(req.query.month || '')
      ? req.query.month
      : todayKey.slice(0, 7);

    const recentDays = Math.min(31, Math.max(0, Number(req.query.days) || 0));
    let recentStartKey = null;
    if (recentDays > 0) {
      const [ty, tm, td] = todayKey.split('-').map(Number);
      const startDt = new Date(ty, tm - 1, td - (recentDays - 1));
      recentStartKey = `${startDt.getFullYear()}-${String(startDt.getMonth() + 1).padStart(2, '0')}-${String(startDt.getDate()).padStart(2, '0')}`;
    }

    const [logs, streakStats, recentLogs] = await Promise.all([
      ReadingLog.find({
        user: userId,
        dateKey: { $gte: `${targetMonth}-01`, $lte: `${targetMonth}-31` }
      })
        .populate('book', 'title author genre series seriesOrder totalPages')
        .sort({ dateKey: -1, createdAt: -1 })
        .lean(),
      computeUserStreakStats(userId, todayKey),
      recentStartKey
        ? ReadingLog.find({
            user: userId,
            dateKey: { $gte: recentStartKey, $lte: todayKey }
          })
            .populate('book', 'title author genre series seriesOrder totalPages')
            .sort({ dateKey: -1, createdAt: -1 })
            .lean()
        : Promise.resolve([])
    ]);

    // Group logs by dateKey for fast calendar rendering
    const byDate = {};
    let monthPages = 0;
    let monthMinutes = 0;
    let monthChapters = 0;

    for (const log of logs) {
      if (!byDate[log.dateKey]) {
        byDate[log.dateKey] = {
          dateKey: log.dateKey,
          totalPages: 0,
          totalMinutes: 0,
          totalChapters: 0,
          sessions: []
        };
      }
      byDate[log.dateKey].totalPages += log.pagesRead || 0;
      byDate[log.dateKey].totalMinutes += log.minutesRead || 0;
      byDate[log.dateKey].totalChapters += log.chaptersRead || 0;
      byDate[log.dateKey].sessions.push(log);

      monthPages += log.pagesRead || 0;
      monthMinutes += log.minutesRead || 0;
      monthChapters += log.chaptersRead || 0;
    }

    const recentByDate = {};
    const lastSessionByBook = {};
    for (const log of recentLogs) {
      if (!recentByDate[log.dateKey]) {
        recentByDate[log.dateKey] = {
          dateKey: log.dateKey,
          totalPages: 0,
          totalMinutes: 0,
          totalChapters: 0,
          sessions: []
        };
      }
      recentByDate[log.dateKey].totalPages += log.pagesRead || 0;
      recentByDate[log.dateKey].totalMinutes += log.minutesRead || 0;
      recentByDate[log.dateKey].totalChapters += log.chaptersRead || 0;
      recentByDate[log.dateKey].sessions.push(log);

      const entryKey = String(log.bookEntry);
      if (!lastSessionByBook[entryKey]) {
        lastSessionByBook[entryKey] = {
          dateKey: log.dateKey,
          minutesRead: log.minutesRead || 0,
          pagesRead: log.pagesRead || 0,
          endProgress: log.endProgress ?? null,
          note: log.note || ''
        };
      }
    }

    return res.status(200).json({
      success: true,
      data: {
        month: targetMonth,
        streak: streakStats,
        monthSummary: {
          activeDays: Object.keys(byDate).length,
          totalSessions: logs.length,
          totalPages: monthPages,
          totalMinutes: monthMinutes,
          totalChapters: monthChapters
        },
        byDate,
        recentByDate,
        lastSessionByBook,
        logs
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Get Reading Logs Error', error);
  }
};

/**
 * @desc    Log a daily reading session (Pages, Minutes, or Chapters) and sync BookEntry progress
 * @route   POST /api/books/logs
 * @access  Private
 */
exports.logReadingSession = async (req, res) => {
  try {
    const userId = req.user._id;
    const {
      bookEntryId,
      dateKey,
      todayKey,
      unit = 'PAGES', // 'PAGES' | 'MINUTES' | 'CHAPTERS'
      entryMode = 'DELTA', // 'DELTA' (+N read) | 'ABSOLUTE' (stopped at page/chapter N)
      value,
      minutes,
      note,
      markFinished
    } = req.body;

    if (!bookEntryId || !mongoose.Types.ObjectId.isValid(bookEntryId)) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid book from your shelf'
      });
    }

    const numericValue = Number(value);
    const extraMinutes = minutes !== undefined && minutes !== null && minutes !== '' ? Number(minutes) : 0;
    if (!Number.isFinite(extraMinutes) || extraMinutes < 0 || extraMinutes > MAX_PROGRESS_VALUE) {
      return res.status(400).json({
        success: false,
        message: `Please enter a valid minutes amount between 0 and ${MAX_PROGRESS_VALUE}`
      });
    }

    if (!Number.isFinite(numericValue) || numericValue <= 0 || numericValue > MAX_PROGRESS_VALUE) {
      return res.status(400).json({
        success: false,
        message: `Please enter a valid progress amount between 1 and ${MAX_PROGRESS_VALUE}`
      });
    }

    const cleanNote = note ? String(note).trim() : '';
    if (cleanNote.length > 500) {
      return res.status(400).json({
        success: false,
        message: 'Session note cannot exceed 500 characters'
      });
    }

    const normalizedUnit = ['PAGES', 'MINUTES', 'CHAPTERS'].includes(String(unit).toUpperCase())
      ? String(unit).toUpperCase()
      : 'PAGES';

    const normalizedMode = ['DELTA', 'ABSOLUTE'].includes(String(entryMode).toUpperCase())
      ? String(entryMode).toUpperCase()
      : 'DELTA';

    const resolvedTodayKey = /^\d{4}-\d{2}-\d{2}$/.test(todayKey || '')
      ? todayKey
      : getFallbackDateKey();

    const resolvedDateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateKey || '')
      ? dateKey
      : resolvedTodayKey;

    const entry = await BookEntry.findOne({ _id: bookEntryId, user: userId }).populate('book');
    if (!entry || !entry.book) {
      return res.status(404).json({
        success: false,
        message: 'Book entry not found on your shelf'
      });
    }

    let pagesRead = 0;
    let minutesRead = 0;
    let chaptersRead = 0;
    let startProgress = null;
    let endProgress = null;

    if (normalizedUnit === 'PAGES') {
      const prevPage = entry.currentPage || 0;
      startProgress = prevPage;

      if (normalizedMode === 'ABSOLUTE') {
        endProgress = numericValue;
        pagesRead = Math.max(1, numericValue - prevPage);
        entry.currentPage = numericValue;
      } else {
        pagesRead = numericValue;
        endProgress = prevPage + numericValue;
        entry.currentPage = endProgress;
      }
      if (extraMinutes > 0) {
        minutesRead = extraMinutes;
      }
    } else if (normalizedUnit === 'CHAPTERS') {
      const prevChapter = entry.currentChapter || 0;
      startProgress = prevChapter;

      if (normalizedMode === 'ABSOLUTE') {
        endProgress = numericValue;
        chaptersRead = Math.max(1, numericValue - prevChapter);
        entry.currentChapter = numericValue;
      } else {
        chaptersRead = numericValue;
        endProgress = prevChapter + numericValue;
        entry.currentChapter = endProgress;
      }
      if (extraMinutes > 0) {
        minutesRead = extraMinutes;
      }
    } else if (normalizedUnit === 'MINUTES') {
      minutesRead = numericValue;
    }

    // Auto-promote TO_READ -> READING when logging progress
    if (entry.status === 'TO_READ') {
      entry.status = 'READING';
      if (!entry.startedDate) entry.startedDate = new Date();
    }

    // If user explicitly checked "Finished book today", mark as READ
    if (markFinished) {
      entry.status = 'READ';
      if (!entry.finishedDate) entry.finishedDate = new Date();
      if (entry.book.totalPages && entry.currentPage < entry.book.totalPages) {
        entry.currentPage = entry.book.totalPages;
      }
    }

    await entry.save();

    const createdLog = await ReadingLog.create({
      user: userId,
      bookEntry: entry._id,
      book: entry.book._id,
      dateKey: resolvedDateKey,
      unit: normalizedUnit,
      entryMode: normalizedMode,
      pagesRead,
      minutesRead,
      chaptersRead,
      startProgress,
      endProgress,
      note: cleanNote
    });

    const streakStats = await computeUserStreakStats(userId, resolvedTodayKey);

    const populatedLog = {
      ...createdLog.toObject(),
      book: {
        _id: entry.book._id,
        title: entry.book.title,
        author: entry.book.author,
        genre: entry.book.genre,
        series: entry.book.series,
        seriesOrder: entry.book.seriesOrder,
        totalPages: entry.book.totalPages
      }
    };

    const reachedTotalPages = Boolean(
      entry.book.totalPages &&
      entry.currentPage >= entry.book.totalPages &&
      entry.status !== 'READ'
    );

    return res.status(201).json({
      success: true,
      message: `Reading logged for "${entry.book.title}"`,
      data: {
        log: populatedLog,
        entry: entry.toObject(),
        streak: streakStats,
        reachedTotalPages
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Log Reading Session Error', error);
  }
};

/**
 * @desc    Delete a daily reading log entry
 * @route   DELETE /api/books/logs/:logId
 * @access  Private
 */
exports.deleteReadingLog = async (req, res) => {
  try {
    const { logId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(logId)) {
      return res.status(400).json({ success: false, message: 'Invalid log ID' });
    }

    const deleted = await ReadingLog.findOneAndDelete({ _id: logId, user: userId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Reading log not found' });
    }

    const resolvedTodayKey = /^\d{4}-\d{2}-\d{2}$/.test(req.query.todayKey || '')
      ? req.query.todayKey
      : getFallbackDateKey();

    const streakStats = await computeUserStreakStats(userId, resolvedTodayKey);

    return res.status(200).json({
      success: true,
      message: 'Reading log removed',
      data: {
        _id: deleted._id,
        dateKey: deleted.dateKey,
        streak: streakStats
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Delete Reading Log Error', error);
  }
};

/**
 * @desc    Update a daily reading log entry (minutes, pages, chapters, or note)
 * @route   PATCH /api/books/logs/:logId
 * @access  Private
 */
exports.updateReadingLog = async (req, res) => {
  try {
    const { logId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(logId)) {
      return res.status(400).json({ success: false, message: 'Invalid log ID' });
    }

    const log = await ReadingLog.findOne({ _id: logId, user: userId }).populate(
      'book',
      'title author genre series seriesOrder totalPages'
    );
    if (!log) {
      return res.status(404).json({ success: false, message: 'Reading log not found' });
    }

    const { minutesRead, pagesRead, chaptersRead, note, todayKey } = req.body;

    if (minutesRead !== undefined) {
      const m = Number(minutesRead);
      if (!Number.isFinite(m) || m < 0 || m > MAX_PROGRESS_VALUE) {
        return res.status(400).json({
          success: false,
          message: `Minutes must be between 0 and ${MAX_PROGRESS_VALUE}`
        });
      }
      log.minutesRead = m;
    }

    if (pagesRead !== undefined) {
      const p = Number(pagesRead);
      if (!Number.isFinite(p) || p < 0 || p > MAX_PROGRESS_VALUE) {
        return res.status(400).json({
          success: false,
          message: `Pages must be between 0 and ${MAX_PROGRESS_VALUE}`
        });
      }
      log.pagesRead = p;
    }

    if (chaptersRead !== undefined) {
      const c = Number(chaptersRead);
      if (!Number.isFinite(c) || c < 0 || c > MAX_PROGRESS_VALUE) {
        return res.status(400).json({
          success: false,
          message: `Chapters must be between 0 and ${MAX_PROGRESS_VALUE}`
        });
      }
      log.chaptersRead = c;
    }

    if (note !== undefined) {
      const cleanNote = String(note).trim();
      if (cleanNote.length > 500) {
        return res.status(400).json({
          success: false,
          message: 'Session note cannot exceed 500 characters'
        });
      }
      log.note = cleanNote;
    }

    await log.save();

    const resolvedTodayKey = /^\d{4}-\d{2}-\d{2}$/.test(todayKey || '')
      ? todayKey
      : getFallbackDateKey();
    const streakStats = await computeUserStreakStats(userId, resolvedTodayKey);

    return res.status(200).json({
      success: true,
      message: 'Reading log updated',
      data: {
        log: log.toObject(),
        streak: streakStats
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Update Reading Log Error', error);
  }
};

// =========================================================================
// 2. USER SHELF & READING ENTRIES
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
      .select('-ratingHistory')
      .populate('book')
      .lean();

    entries = entries.filter((e) => Boolean(e.book));

    if (genre && genre !== 'ALL') {
      const targetGenre = genre.trim().toLowerCase();
      entries = entries.filter((e) => e.book.genre?.toLowerCase() === targetGenre);
    }
    if (difficultyTier && difficultyTier !== 'ALL') {
      entries = entries.filter((e) => e.book.difficultyTier === difficultyTier);
    }
    if (popularityTier && popularityTier !== 'ALL') {
      entries = entries.filter((e) => e.book.popularityTier === popularityTier);
    }
    if (search && search.trim()) {
      const q = search.trim().slice(0, MAX_SEARCH_LENGTH).toLowerCase();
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
    return handleControllerError(res, 'Get My Books Error', error);
  }
};

/**
 * @desc    Get summary dashboard analytics (mirrors Excel Dashboard & Summary tab)
 * @route   GET /api/books/stats
 * @access  Private
 */
exports.getReadingStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user._id);
    const todayKey = /^\d{4}-\d{2}-\d{2}$/.test(req.query.todayKey || '')
      ? req.query.todayKey
      : getFallbackDateKey();

    const [entryAgg, logAgg] = await Promise.all([
      BookEntry.aggregate([
        { $match: { user: userId } },
        {
          $lookup: {
            from: 'books',
            localField: 'book',
            foreignField: '_id',
            as: 'bookDoc'
          }
        },
        { $unwind: '$bookDoc' },
        {
          $facet: {
            overview: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  read: { $sum: { $cond: [{ $eq: ['$status', 'READ'] }, 1, 0] } },
                  reading: { $sum: { $cond: [{ $eq: ['$status', 'READING'] }, 1, 0] } },
                  toRead: { $sum: { $cond: [{ $eq: ['$status', 'TO_READ'] }, 1, 0] } },
                  wishlist: { $sum: { $cond: [{ $eq: ['$status', 'WISHLIST'] }, 1, 0] } },
                  onHold: { $sum: { $cond: [{ $eq: ['$status', 'ON_HOLD'] }, 1, 0] } },
                  dropped: { $sum: { $cond: [{ $eq: ['$status', 'DROPPED'] }, 1, 0] } },
                  favorites: { $sum: { $cond: ['$isFavorite', 1, 0] } },
                  avgGoodreadsRating: { $avg: '$bookDoc.goodreadsRating' },
                  avgDifficulty: { $avg: '$bookDoc.difficulty' }
                }
              }
            ],
            byGenre: [
              {
                $group: {
                  _id: { $ifNull: ['$bookDoc.genre', 'Uncategorized'] },
                  total: { $sum: 1 },
                  read: { $sum: { $cond: [{ $eq: ['$status', 'READ'] }, 1, 0] } },
                  avgGoodreadsRating: { $avg: '$bookDoc.goodreadsRating' }
                }
              },
              { $sort: { total: -1 } }
            ],
            byDifficultyTier: [
              {
                $match: {
                  'bookDoc.difficultyTier': { $in: ['Beginner', 'Medium', 'Advanced'] }
                }
              },
              {
                $group: {
                  _id: '$bookDoc.difficultyTier',
                  total: { $sum: 1 },
                  read: { $sum: { $cond: [{ $eq: ['$status', 'READ'] }, 1, 0] } }
                }
              }
            ]
          }
        }
      ]),
      ReadingLog.aggregate([
        { $match: { user: userId } },
        {
          $facet: {
            totals: [
              {
                $group: {
                  _id: null,
                  totalPages: { $sum: { $ifNull: ['$pagesRead', 0] } },
                  totalMinutes: { $sum: { $ifNull: ['$minutesRead', 0] } },
                  totalChapters: { $sum: { $ifNull: ['$chaptersRead', 0] } },
                  totalSessions: { $sum: 1 }
                }
              }
            ],
            daily: [
              { $match: { dateKey: { $exists: true, $ne: '' } } },
              {
                $group: {
                  _id: '$dateKey',
                  pages: { $sum: { $ifNull: ['$pagesRead', 0] } },
                  minutes: { $sum: { $ifNull: ['$minutesRead', 0] } },
                  sessions: { $sum: 1 }
                }
              }
            ],
            monthly: [
              { $match: { dateKey: { $exists: true, $ne: '' } } },
              {
                $group: {
                  _id: { $substrBytes: ['$dateKey', 0, 7] },
                  pages: { $sum: { $ifNull: ['$pagesRead', 0] } },
                  minutes: { $sum: { $ifNull: ['$minutesRead', 0] } },
                  sessions: { $sum: 1 },
                  days: { $addToSet: '$dateKey' }
                }
              },
              { $sort: { _id: 1 } },
              { $limit: 100 }
            ]
          }
        }
      ])
    ]);

    const ov = entryAgg[0]?.overview?.[0] || {};
    const total = ov.total || 0;
    const readCount = ov.read || 0;

    const difficultyMap = {
      Beginner: { total: 0, read: 0 },
      Medium: { total: 0, read: 0 },
      Advanced: { total: 0, read: 0 }
    };
    for (const row of entryAgg[0]?.byDifficultyTier || []) {
      if (difficultyMap[row._id]) {
        difficultyMap[row._id] = { total: row.total, read: row.read };
      }
    }

    const byGenre = (entryAgg[0]?.byGenre || []).map((g) => ({
      genre: g._id || 'Uncategorized',
      total: g.total,
      read: g.read,
      avgGoodreadsRating: typeof g.avgGoodreadsRating === 'number'
        ? Number(g.avgGoodreadsRating.toFixed(2))
        : 0
    }));

    const logTotals = logAgg[0]?.totals?.[0] || {};
    const dailyRows = logAgg[0]?.daily || [];
    const dailyMap = {};
    const distinctDates = [];
    for (const d of dailyRows) {
      dailyMap[d._id] = {
        dateKey: d._id,
        pages: d.pages,
        minutes: d.minutes,
        sessions: d.sessions
      };
      distinctDates.push(d._id);
    }

    const monthlyTrend = (logAgg[0]?.monthly || [])
      .slice(-6)
      .map((m) => ({
        month: m._id,
        pages: m.pages,
        minutes: m.minutes,
        sessions: m.sessions,
        activeDays: Array.isArray(m.days) ? m.days.length : 0
      }));

    const streakStats = computeStreakFromDates(distinctDates, todayKey);

    return res.status(200).json({
      success: true,
      data: {
        overview: {
          totalBooks: total,
          read: readCount,
          reading: ov.reading || 0,
          toRead: ov.toRead || 0,
          wishlist: ov.wishlist || 0,
          onHold: ov.onHold || 0,
          dropped: ov.dropped || 0,
          favorites: ov.favorites || 0,
          completionPercentage: total ? Number(((readCount / total) * 100).toFixed(1)) : 0,
          avgGoodreadsRating: typeof ov.avgGoodreadsRating === 'number'
            ? Number(ov.avgGoodreadsRating.toFixed(2))
            : 0,
          avgDifficulty: typeof ov.avgDifficulty === 'number'
            ? Number(ov.avgDifficulty.toFixed(2))
            : 0
        },
        streak: streakStats,
        byDifficultyTier: difficultyMap,
        byGenre,
        activity: {
          totalPages: logTotals.totalPages || 0,
          totalMinutes: logTotals.totalMinutes || 0,
          totalChapters: logTotals.totalChapters || 0,
          totalSessions: logTotals.totalSessions || 0,
          dailyMap,
          monthlyTrend
        }
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Get Reading Stats Error', error);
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
      currentChapter,
      isFavorite,
      notes,
      review,
      startedDate,
      finishedDate
    } = req.body;

    if (!title || !String(title).trim() || !author || !String(author).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Book title and author are required'
      });
    }

    const cleanCoverUrl = coverUrl ? String(coverUrl).trim() : '';
    if (!isValidHttpUrl(cleanCoverUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Cover URL must be a valid http or https URL'
      });
    }

    const diffCheck = parseFiniteNumber(difficulty, { min: 1, max: 10 });
    const grCheck = parseFiniteNumber(goodreadsRating, { min: 0, max: 5 });
    const pagesCheck = parseFiniteNumber(totalPages, { min: 0, max: MAX_PROGRESS_VALUE });
    const seriesOrderCheck = parseFiniteNumber(seriesOrder, { min: 0, max: 1000 });
    const ratingCheck = parseFiniteNumber(rating, { min: 0, max: 10 });
    const curPageCheck = parseFiniteNumber(currentPage, { min: 0, max: MAX_PROGRESS_VALUE });
    const curChapCheck = parseFiniteNumber(currentChapter, { min: 0, max: MAX_PROGRESS_VALUE });

    if (
      !diffCheck.ok || !grCheck.ok || !pagesCheck.ok || !seriesOrderCheck.ok ||
      !ratingCheck.ok || !curPageCheck.ok || !curChapCheck.ok
    ) {
      return res.status(400).json({
        success: false,
        message: 'One or more numeric fields are out of valid bounds'
      });
    }

    const cleanTitle = String(title).trim();
    const cleanAuthor = String(author).trim();

    const book = await findOrCreateCanonicalBook(
      {
        title: cleanTitle,
        author: cleanAuthor,
        genre: genre ? String(genre).trim() : 'Uncategorized',
        series: series ? String(series).trim() : '',
        seriesOrder: seriesOrderCheck.value ?? extractSeriesOrder(cleanTitle),
        difficulty: diffCheck.value,
        difficultyTier: deriveDifficultyTier(diffCheck.value, difficultyTier),
        goodreadsRating: grCheck.value,
        popularityTier: popularityTier ? String(popularityTier).trim() : '',
        totalPages: pagesCheck.value,
        overview: overview ? String(overview).trim() : '',
        coverUrl: cleanCoverUrl
      },
      userId
    );

    const existingEntry = await BookEntry.findOne({ user: userId, book: book._id }).lean();
    if (existingEntry) {
      return res.status(409).json({
        success: false,
        message: `"${book.title}" is already in your reading list`
      });
    }

    const normalizedStatus = normalizeStatus(status);
    const numericRating = ratingCheck.value;

    const entry = await BookEntry.create({
      user: userId,
      book: book._id,
      status: normalizedStatus,
      rating: numericRating,
      ratingHistory:
        numericRating !== null
          ? [{ score: numericRating, reason: 'Initial rating', changedAt: new Date() }]
          : [],
      currentPage: curPageCheck.value ?? 0,
      currentChapter: curChapCheck.value ?? 0,
      isFavorite: Boolean(isFavorite),
      notes: notes ? String(notes).trim() : '',
      review: review ? String(review).trim() : '',
      startedDate: startedDate || (normalizedStatus === 'READING' ? new Date() : null),
      finishedDate: finishedDate || (normalizedStatus === 'READ' ? new Date() : null)
    });

    const populated = { ...entry.toObject(), book: book.toObject() };

    return res.status(201).json({
      success: true,
      message: `"${book.title}" added to your list`,
      data: populated
    });
  } catch (error) {
    return handleControllerError(res, 'Add Book Error', error);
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
      currentChapter,
      rereadCount,
      isFavorite,
      notes,
      review,
      startedDate,
      finishedDate
    } = req.body;

    if (coverUrl !== undefined && !isValidHttpUrl(coverUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Cover URL must be a valid http or https URL'
      });
    }

    const diffCheck = parseFiniteNumber(difficulty, { min: 1, max: 10 });
    const grCheck = parseFiniteNumber(goodreadsRating, { min: 0, max: 5 });
    const pagesCheck = parseFiniteNumber(totalPages, { min: 0, max: MAX_PROGRESS_VALUE });
    const seriesOrderCheck = parseFiniteNumber(seriesOrder, { min: 0, max: 1000 });
    const ratingCheck = parseFiniteNumber(rating, { min: 0, max: 10 });
    const curPageCheck = parseFiniteNumber(currentPage, { min: 0, max: MAX_PROGRESS_VALUE });
    const curChapCheck = parseFiniteNumber(currentChapter, { min: 0, max: MAX_PROGRESS_VALUE });
    const rereadCheck = parseFiniteNumber(rereadCount, { min: 0, max: 1000 });

    if (
      !diffCheck.ok || !grCheck.ok || !pagesCheck.ok || !seriesOrderCheck.ok ||
      !ratingCheck.ok || !curPageCheck.ok || !curChapCheck.ok || !rereadCheck.ok
    ) {
      return res.status(400).json({
        success: false,
        message: 'One or more numeric fields are out of valid bounds'
      });
    }

    const hasBookMetaUpdate = [
      title, author, genre, series, seriesOrder, difficulty, difficultyTier,
      goodreadsRating, popularityTier, totalPages, overview, coverUrl
    ].some((v) => v !== undefined);

    let book = await Book.findById(entry.book);
    if (book && hasBookMetaUpdate) {
      const nextBookData = {
        title: title !== undefined && String(title).trim() ? String(title).trim() : book.title,
        author: author !== undefined && String(author).trim() ? String(author).trim() : book.author,
        genre: genre !== undefined ? String(genre).trim() : book.genre,
        series: series !== undefined ? String(series).trim() : book.series,
        seriesOrder: seriesOrder !== undefined ? seriesOrderCheck.value : book.seriesOrder,
        difficulty: difficulty !== undefined ? diffCheck.value : book.difficulty,
        difficultyTier:
          difficulty !== undefined
            ? deriveDifficultyTier(diffCheck.value, difficultyTier)
            : difficultyTier !== undefined
              ? difficultyTier
              : book.difficultyTier,
        goodreadsRating: goodreadsRating !== undefined ? grCheck.value : book.goodreadsRating,
        popularityTier: popularityTier !== undefined ? String(popularityTier).trim() : book.popularityTier,
        totalPages: totalPages !== undefined ? pagesCheck.value : book.totalPages,
        overview: overview !== undefined ? String(overview).trim() : book.overview,
        coverUrl: coverUrl !== undefined ? String(coverUrl).trim() : book.coverUrl
      };

      // Prevent cross-tenant mutation: only mutate the canonical Book in place if no other user references it
      const sharedWithOthers = await BookEntry.exists({ book: book._id, user: { $ne: userId } });

      if (sharedWithOthers) {
        book = await findOrCreateCanonicalBook(nextBookData, userId);
        entry.book = book._id;
      } else {
        Object.assign(book, nextBookData);
        try {
          await book.save();
        } catch (err) {
          if (err?.code === 11000) {
            book = await findOrCreateCanonicalBook(nextBookData, userId);
            entry.book = book._id;
          } else {
            throw err;
          }
        }
      }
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
      entry._ratingChangeReason = ratingReason ? String(ratingReason).trim().slice(0, 200) : 'Rating updated';
      entry.rating = ratingCheck.value;
    }

    if (currentPage !== undefined) entry.currentPage = curPageCheck.value ?? 0;
    if (currentChapter !== undefined) entry.currentChapter = curChapCheck.value ?? 0;
    if (rereadCount !== undefined) entry.rereadCount = rereadCheck.value ?? 0;
    if (isFavorite !== undefined) entry.isFavorite = Boolean(isFavorite);
    if (notes !== undefined) entry.notes = String(notes).trim();
    if (review !== undefined) entry.review = String(review).trim();
    if (startedDate !== undefined) entry.startedDate = startedDate || null;
    if (finishedDate !== undefined) entry.finishedDate = finishedDate || null;

    await entry.save();

    const populated = {
      ...entry.toObject(),
      book: book ? book.toObject() : null
    };

    return res.status(200).json({
      success: true,
      message: 'Book updated successfully',
      data: populated
    });
  } catch (error) {
    return handleControllerError(res, 'Update Book Entry Error', error);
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
    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      return res.status(400).json({ success: false, message: 'Invalid entry ID' });
    }

    const entry = await BookEntry.findOne({ _id: entryId, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    entry.isFavorite = !entry.isFavorite;
    await entry.save();

    const populated = await BookEntry.findById(entry._id).select('-ratingHistory').populate('book').lean();

    return res.status(200).json({
      success: true,
      data: populated
    });
  } catch (error) {
    return handleControllerError(res, 'Toggle Favorite Error', error);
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

    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      return res.status(400).json({ success: false, message: 'Invalid entry ID' });
    }
    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required' });
    }

    const entry = await BookEntry.findOne({ _id: entryId, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    const nextStatus = normalizeStatus(status);
    entry.status = nextStatus;
    if (nextStatus === 'READING' && !entry.startedDate) entry.startedDate = new Date();
    if (nextStatus === 'READ' && !entry.finishedDate) entry.finishedDate = new Date();

    await entry.save();
    const populated = await BookEntry.findById(entry._id).select('-ratingHistory').populate('book').lean();

    return res.status(200).json({
      success: true,
      data: populated
    });
  } catch (error) {
    return handleControllerError(res, 'Update Status Error', error);
  }
};

/**
 * @desc    Remove a book from the user's shelf (also cleans up its daily logs)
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

    await ReadingLog.deleteMany({ user: req.user._id, bookEntry: deleted._id });

    return res.status(200).json({
      success: true,
      message: 'Book removed from your shelf',
      data: { _id: deleted._id }
    });
  } catch (error) {
    return handleControllerError(res, 'Remove Book Entry Error', error);
  }
};

// =========================================================================
// 3. BULK EXCEL IMPORT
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

    if (rows.length > MAX_IMPORT_ROWS) {
      return res.status(400).json({
        success: false,
        message: `Excel import is limited to ${MAX_IMPORT_ROWS} rows per upload`
      });
    }

    // 1. Parse and validate rows in memory first
    const parsedRows = [];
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

      const diffParsed = parseFiniteNumber(row['Difficulty (1-10)'], { min: 1, max: 10 });
      const grParsed = parseFiniteNumber(row['Goodreads Rating (out of 5)'], { min: 0, max: 5 });

      let normalizedRating = null;
      const rawPersonalRating = row['Personal Rating (1-5)'] ?? row['Rating'];
      if (rawPersonalRating !== '' && rawPersonalRating !== null && rawPersonalRating !== undefined) {
        const parsed = Number(rawPersonalRating);
        if (Number.isFinite(parsed) && parsed >= 0) {
          normalizedRating = parsed <= 5 ? Number((parsed * 2).toFixed(1)) : Math.min(10, parsed);
        }
      }

      const difficulty = diffParsed.ok ? diffParsed.value : null;
      const goodreadsRating = grParsed.ok ? grParsed.value : null;

      parsedRows.push({
        rowNum: i + 2,
        key: `${rawTitle.toLowerCase()}:::${rawAuthor.toLowerCase()}`,
        title: rawTitle.slice(0, 300),
        author: rawAuthor.slice(0, 200),
        genre: String(row['Genre'] || 'Uncategorized').trim().slice(0, 100),
        series: String(row['Series'] || '').trim().slice(0, 200),
        seriesOrder: extractSeriesOrder(rawTitle),
        difficulty,
        difficultyTier: deriveDifficultyTier(difficulty, row['Difficulty Tier']),
        goodreadsRating,
        popularityTier: String(row['Popularity Tier'] || '').trim().slice(0, 100),
        status: normalizeStatus(row['Status']),
        notes: String(row['Notes'] || '').trim().slice(0, 10000),
        rating: normalizedRating
      });
    }

    if (parsedRows.length === 0) {
      return res.status(200).json({
        success: true,
        message: `Import complete from "${targetSheetName}"`,
        summary: {
          totalRowsProcessed: rows.length,
          newCatalogBooksCreated: 0,
          addedToYourShelf: 0,
          updatedOnYourShelf: 0,
          skippedRows: skippedCount,
          errorCount: 0
        },
        errors: []
      });
    }

    // 2. Batch-fetch all matching canonical Books in 1 query
    const uniqueKeyMap = new Map();
    for (const r of parsedRows) {
      if (!uniqueKeyMap.has(r.key)) uniqueKeyMap.set(r.key, r);
    }

    const orClauses = Array.from(uniqueKeyMap.values()).map((r) => ({
      title: { $regex: new RegExp(`^${escapeRegex(r.title)}$`, 'i') },
      author: { $regex: new RegExp(`^${escapeRegex(r.author)}$`, 'i') }
    }));

    const existingBooks = await Book.find({ $or: orClauses }).lean();
    const bookByKey = new Map();
    for (const b of existingBooks) {
      bookByKey.set(`${b.title.toLowerCase()}:::${b.author.toLowerCase()}`, b);
    }

    // 3. Batch-insert missing canonical Books and batch-enrich existing ones
    const booksToInsert = [];
    const bookUpdateOps = [];

    for (const [key, r] of uniqueKeyMap.entries()) {
      const existing = bookByKey.get(key);
      if (!existing) {
        booksToInsert.push({
          title: r.title,
          author: r.author,
          genre: r.genre,
          series: r.series,
          seriesOrder: r.seriesOrder,
          difficulty: r.difficulty,
          difficultyTier: r.difficultyTier,
          goodreadsRating: r.goodreadsRating,
          popularityTier: r.popularityTier,
          createdBy: userId
        });
      } else {
        const setFields = {};
        if (!existing.series && r.series) setFields.series = r.series;
        if (!existing.difficulty && r.difficulty) setFields.difficulty = r.difficulty;
        if (!existing.difficultyTier && r.difficultyTier) setFields.difficultyTier = r.difficultyTier;
        if (!existing.goodreadsRating && r.goodreadsRating) setFields.goodreadsRating = r.goodreadsRating;
        if (!existing.popularityTier && r.popularityTier) setFields.popularityTier = r.popularityTier;
        if (Object.keys(setFields).length > 0) {
          bookUpdateOps.push({
            updateOne: {
              filter: { _id: existing._id },
              update: { $set: setFields }
            }
          });
        }
      }
    }

    let createdCatalogCount = 0;
    if (booksToInsert.length > 0) {
      try {
        const inserted = await Book.insertMany(booksToInsert, { ordered: false });
        createdCatalogCount = inserted.length;
        for (const b of inserted) {
          bookByKey.set(`${b.title.toLowerCase()}:::${b.author.toLowerCase()}`, b.toObject());
        }
      } catch (bulkErr) {
        const insertedDocs = bulkErr?.insertedDocs || [];
        createdCatalogCount = insertedDocs.length;
        for (const b of insertedDocs) {
          bookByKey.set(`${b.title.toLowerCase()}:::${b.author.toLowerCase()}`, b.toObject ? b.toObject() : b);
        }
      }
    }

    if (bookUpdateOps.length > 0) {
      await Book.bulkWrite(bookUpdateOps, { ordered: false });
    }

    // 4. Batch-fetch existing BookEntries for this user in 1 query
    const bookIds = Array.from(bookByKey.values()).map((b) => b._id);
    const existingEntries = await BookEntry.find({
      user: userId,
      book: { $in: bookIds }
    })
      .select('_id book')
      .lean();

    const entryByBookId = new Map();
    for (const e of existingEntries) {
      entryByBookId.set(String(e.book), e);
    }

    // 5. Batch-insert new BookEntries & batch-update existing BookEntries
    const entriesToInsert = [];
    const entryUpdateOps = [];
    const seenBookIdsInUpload = new Set();

    for (const r of parsedRows) {
      const book = bookByKey.get(r.key);
      if (!book) {
        errors.push({ row: r.rowNum, title: r.title, error: 'Could not resolve canonical book' });
        continue;
      }

      const bookIdStr = String(book._id);
      if (seenBookIdsInUpload.has(bookIdStr)) {
        skippedCount++;
        continue;
      }
      seenBookIdsInUpload.add(bookIdStr);

      const existingEntry = entryByBookId.get(bookIdStr);
      if (!existingEntry) {
        entriesToInsert.push({
          user: userId,
          book: book._id,
          status: r.status,
          rating: r.rating,
          ratingHistory:
            r.rating !== null
              ? [{ score: r.rating, reason: 'Imported from Excel', changedAt: new Date() }]
              : [],
          notes: r.notes,
          finishedDate: r.status === 'READ' ? new Date() : null
        });
      } else {
        const setFields = { status: r.status };
        if (r.rating !== null) setFields.rating = r.rating;
        if (r.notes) setFields.notes = r.notes;
        entryUpdateOps.push({
          updateOne: {
            filter: { _id: existingEntry._id, user: userId },
            update: { $set: setFields }
          }
        });
      }
    }

    let addedToShelfCount = 0;
    if (entriesToInsert.length > 0) {
      const insertedEntries = await BookEntry.insertMany(entriesToInsert, { ordered: false });
      addedToShelfCount = insertedEntries.length;
    }

    let updatedShelfCount = 0;
    if (entryUpdateOps.length > 0) {
      const bulkResult = await BookEntry.bulkWrite(entryUpdateOps, { ordered: false });
      updatedShelfCount = bulkResult.matchedCount || entryUpdateOps.length;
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
    return handleControllerError(res, 'Excel Import Error', error);
  }
};

// =========================================================================
// 4. SHARED CATALOG SEARCH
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

    if (search && String(search).trim()) {
      const cleanSearch = String(search).trim().slice(0, MAX_SEARCH_LENGTH);
      const regex = new RegExp(escapeRegex(cleanSearch), 'i');
      filter.$or = [{ title: regex }, { author: regex }, { series: regex }];
    }
    if (genre && genre !== 'ALL') {
      filter.genre = String(genre).trim();
    }

    const parsedPage = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
    const skip = (parsedPage - 1) * pageSize;

    const [books, total] = await Promise.all([
      Book.find(filter).sort({ title: 1 }).skip(skip).limit(pageSize).lean(),
      Book.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      data: books,
      pagination: {
        total,
        page: parsedPage,
        pages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Search Catalog Error', error);
  }
};

/**
 * @desc    Temporary utility: Move all user's TO_READ (Backlog) books to WISHLIST
 * @route   PATCH /api/books/entries/bulk-backlog-to-wishlist
 * @access  Private
 */
exports.moveAllBacklogToWishlist = async (req, res) => {
  try {
    const result = await BookEntry.updateMany(
      { user: req.user._id, status: 'TO_READ' },
      { $set: { status: 'WISHLIST' } }
    );

    return res.status(200).json({
      success: true,
      message: `Moved ${result.modifiedCount} book(s) from Backlog to Wishlist`,
      modifiedCount: result.modifiedCount
    });
  } catch (error) {
    return handleControllerError(res, 'Move Backlog to Wishlist Error', error);
  }
};

/**
 * @desc    Get Commonplace Book data (book quotes, book notes & daily session reflections)
 * @route   GET /api/books/journal
 * @access  Private
 */
exports.getJournalEntries = async (req, res) => {
  try {
    const userId = req.user._id;
    const [entries, sessionLogs] = await Promise.all([
      BookEntry.find({
        user: userId,
        $or: [
          { 'quotes.0': { $exists: true } },
          { notes: { $ne: '' } },
          { review: { $ne: '' } }
        ]
      })
        .select('book quotes notes review status rating updatedAt')
        .populate('book', 'title author genre series')
        .sort({ updatedAt: -1 })
        .lean(),
      ReadingLog.find({ user: userId, note: { $exists: true, $ne: '' } })
        .populate('book', 'title author genre series')
        .sort({ dateKey: -1, createdAt: -1 })
        .lean()
    ]);

    return res.status(200).json({
      success: true,
      data: {
        entries: entries.filter((e) => Boolean(e.book)),
        sessionNotes: sessionLogs.filter((l) => Boolean(l.book) && l.note?.trim())
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Get Journal Entries Error', error);
  }
};

/**
 * @desc    Add a quote to a BookEntry
 * @route   POST /api/books/entries/:entryId/quotes
 * @access  Private
 */
exports.addQuote = async (req, res) => {
  try {
    const { entryId } = req.params;
    const { text, page, note } = req.body;

    if (!mongoose.Types.ObjectId.isValid(entryId)) {
      return res.status(400).json({ success: false, message: 'Invalid book entry ID' });
    }
    const cleanText = text ? String(text).trim() : '';
    if (!cleanText) {
      return res.status(400).json({ success: false, message: 'Quote text is required' });
    }
    if (cleanText.length > 2000) {
      return res.status(400).json({ success: false, message: 'Quote cannot exceed 2000 characters' });
    }

    const pageCheck = parseFiniteNumber(page, { min: 0, max: MAX_PROGRESS_VALUE });
    if (!pageCheck.ok) {
      return res.status(400).json({ success: false, message: 'Page number must be a valid non-negative number' });
    }

    const cleanNote = note ? String(note).trim() : '';
    if (cleanNote.length > 1000) {
      return res.status(400).json({ success: false, message: 'Quote note cannot exceed 1000 characters' });
    }

    const entry = await BookEntry.findOne({ _id: entryId, user: req.user._id });
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    entry.quotes.unshift({
      text: cleanText,
      page: pageCheck.value,
      note: cleanNote,
      createdAt: new Date()
    });

    await entry.save();
    await entry.populate('book', 'title author genre series');

    return res.status(201).json({
      success: true,
      message: 'Quote inscribed in Commonplace Book',
      data: entry
    });
  } catch (error) {
    return handleControllerError(res, 'Add Quote Error', error);
  }
};

/**
 * @desc    Remove a quote from a BookEntry
 * @route   DELETE /api/books/entries/:entryId/quotes/:quoteId
 * @access  Private
 */
exports.deleteQuote = async (req, res) => {
  try {
    const { entryId, quoteId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(entryId) || !mongoose.Types.ObjectId.isValid(quoteId)) {
      return res.status(400).json({ success: false, message: 'Invalid ID' });
    }

    const entry = await BookEntry.findOneAndUpdate(
      { _id: entryId, user: req.user._id },
      { $pull: { quotes: { _id: quoteId } } },
      { returnDocument: 'after' }
    ).populate('book', 'title author genre series');

    if (!entry) {
      return res.status(404).json({ success: false, message: 'Book entry not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Quote removed',
      data: entry
    });
  } catch (error) {
    return handleControllerError(res, 'Delete Quote Error', error);
  }
};
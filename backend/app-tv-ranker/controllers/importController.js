const Show = require('../models/Show');
const ShowRating = require('../models/ShowRating');
const { escapeRegex, handleControllerError } = require('../utils/tvHelpers');

const MAX_IMPORT_ITEMS = 2000;

/**
 * Helper: Parses raw notes text into structured show entries.
 */
const parseNotesText = (rawText) => {
  const lines = rawText.split(/\r?\n/);
  const parsedEntries = [];

  let currentRegion = 'INTERNATIONAL';

  const sectionRegex = /^(INTERNATIONAL|INDIAN SHOWS|INDIAN)\b/i;
  const ratedLineRegex = /^\s*\d+[\.\)]\s*(.*?)\s*\(\s*(\d+(?:\.\d+)?)\s*\/\s*10\s*\)\s*$/i;
  const seasonSuffixRegex = /-\s*s(\d+)\s*$/i;

  for (let line of lines) {
    line = line.trim();
    if (!line) continue;

    const sectionMatch = line.match(sectionRegex);
    if (sectionMatch) {
      currentRegion = sectionMatch[1].toUpperCase().includes('INDIAN') ? 'INDIAN' : 'INTERNATIONAL';
      continue;
    }

    const ratedMatch = line.match(ratedLineRegex);
    if (ratedMatch) {
      let rawTitle = ratedMatch[1].trim();
      const score = parseFloat(ratedMatch[2]);
      let seasonsWatched = 1;

      const seasonMatch = rawTitle.match(seasonSuffixRegex);
      if (seasonMatch) {
        seasonsWatched = parseInt(seasonMatch[1], 10) || 1;
        rawTitle = rawTitle.replace(seasonSuffixRegex, '').trim();
      }

      if (!rawTitle) continue;

      parsedEntries.push({
        title: rawTitle.slice(0, 300),
        rating: Number.isFinite(score) ? Math.min(10, Math.max(0, score)) : 0,
        status: 'COMPLETED',
        seasonsWatched: Math.min(1000, Math.max(0, seasonsWatched)),
        region: currentRegion,
        isRated: true
      });
      continue;
    }

    if (!/^\d+[\.\)]/.test(line) && !line.includes('/10')) {
      parsedEntries.push({
        title: line.trim().slice(0, 300),
        rating: null,
        status: 'PLAN_TO_WATCH',
        seasonsWatched: 0,
        region: currentRegion,
        isRated: false
      });
    }
  }

  return parsedEntries;
};

/**
 * @desc    Import raw notes text, extract shows & ratings, upsert shows and ratings
 * @route   POST /api/shows/import-notes
 * @access  Private
 */
exports.importFromNotes = async (req, res) => {
  try {
    const userId = req.user._id;
    let rawText = '';

    if (req.file && req.file.buffer) {
      rawText = req.file.buffer.toString('utf-8');
    } else if (req.body && req.body.text) {
      rawText = String(req.body.text);
    }

    if (!rawText || !rawText.trim()) {
      return res.status(400).json({
        success: false,
        message: 'No note content received. Paste text or upload a .txt file.'
      });
    }

    const parsedItems = parseNotesText(rawText);

    if (parsedItems.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Could not parse any shows from the provided text.'
      });
    }

    if (parsedItems.length > MAX_IMPORT_ITEMS) {
      return res.status(400).json({
        success: false,
        message: `Notes import is limited to ${MAX_IMPORT_ITEMS} entries per upload`
      });
    }

    // Deduplicate by lowercase title (last occurrence wins)
    const uniqueByTitle = new Map();
    for (const item of parsedItems) {
      uniqueByTitle.set(item.title.toLowerCase(), item);
    }
    const items = Array.from(uniqueByTitle.values());

    // 1. Batch-fetch existing Shows in 1 query
    const titleRegexes = items.map((i) => new RegExp(`^${escapeRegex(i.title)}$`, 'i'));
    const existingShows = await Show.find({ title: { $in: titleRegexes } }).lean();
    const showByTitle = new Map();
    for (const s of existingShows) {
      showByTitle.set(s.title.toLowerCase(), s);
    }

    // 2. Batch-insert missing Shows
    const showsToInsert = [];
    for (const item of items) {
      if (!showByTitle.has(item.title.toLowerCase())) {
        showsToInsert.push({
          title: item.title,
          type: 'TV_SERIES',
          genres: item.region === 'INDIAN' ? ['Indian'] : [],
          totalSeasons: item.seasonsWatched > 1 ? item.seasonsWatched : 1,
          createdBy: userId
        });
      }
    }

    let createdShowsCount = 0;
    if (showsToInsert.length > 0) {
      const inserted = await Show.insertMany(showsToInsert, { ordered: false });
      createdShowsCount = inserted.length;
      for (const s of inserted) {
        showByTitle.set(s.title.toLowerCase(), s.toObject());
      }
    }

    // 3. Batch-fetch existing ShowRatings for this user in 1 query
    const showIds = Array.from(showByTitle.values()).map((s) => s._id);
    const existingRatings = await ShowRating.find({
      user: userId,
      show: { $in: showIds }
    })
      .select('_id show rating seasonsWatched')
      .lean();

    const ratingByShowId = new Map();
    for (const r of existingRatings) {
      ratingByShowId.set(String(r.show), r);
    }

    // 4. Batch-insert new ShowRatings & batch-update existing ones
    const ratingsToInsert = [];
    const ratingUpdateOps = [];

    for (const item of items) {
      const show = showByTitle.get(item.title.toLowerCase());
      if (!show) continue;

      const existingRating = ratingByShowId.get(String(show._id));
      if (existingRating) {
        const setFields = { status: item.status };
        const pushOp = {};
        if (item.isRated && existingRating.rating !== item.rating) {
          setFields.rating = item.rating;
          pushOp.ratingHistory = {
            score: item.rating,
            changedAt: new Date(),
            reason: 'Updated via notes bulk import'
          };
        }
        if (item.seasonsWatched > (existingRating.seasonsWatched || 0)) {
          setFields.seasonsWatched = item.seasonsWatched;
        }
        const updateDoc = { $set: setFields };
        if (pushOp.ratingHistory) updateDoc.$push = pushOp;

        ratingUpdateOps.push({
          updateOne: {
            filter: { _id: existingRating._id, user: userId },
            update: updateDoc
          }
        });
      } else {
        const finalRating = item.isRated ? item.rating : 0;
        ratingsToInsert.push({
          user: userId,
          show: show._id,
          rating: finalRating,
          status: item.status,
          seasonsWatched: item.seasonsWatched,
          isFavorite: false,
          lastWatchedDate: new Date(),
          ratingHistory: item.isRated
            ? [
                {
                  score: item.rating,
                  changedAt: new Date(),
                  reason: 'Initial import from Notes'
                }
              ]
            : []
        });
      }
    }

    let createdRatingsCount = 0;
    if (ratingsToInsert.length > 0) {
      const insertedRatings = await ShowRating.insertMany(ratingsToInsert, { ordered: false });
      createdRatingsCount = insertedRatings.length;
    }

    let updatedRatingsCount = 0;
    if (ratingUpdateOps.length > 0) {
      const bulkRes = await ShowRating.bulkWrite(ratingUpdateOps, { ordered: false });
      updatedRatingsCount = bulkRes.matchedCount || ratingUpdateOps.length;
    }

    return res.status(200).json({
      success: true,
      message: 'Notes imported successfully',
      stats: {
        totalParsed: parsedItems.length,
        newCatalogShowsCreated: createdShowsCount,
        newRatingsCreated: createdRatingsCount,
        existingRatingsUpdated: updatedRatingsCount
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Error importing shows from notes', error);
  }
};
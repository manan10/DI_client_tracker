const mongoose = require('mongoose');
const Show = require('../models/Show');
const ShowRating = require('../models/ShowRating');
const ShowList = require('../models/ShowList');
const { isValidHttpUrl, parseFiniteNumber, handleControllerError } = require('../utils/tvHelpers');

/**
 * @desc    Search or list catalog shows (sorted alphabetically)
 * @route   GET /api/shows
 * @access  Private
 */
exports.getShows = async (req, res) => {
  try {
    const { search, type, genre, page = 1, limit = 25, all } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.$text = {$search: search.trim() };
    }

    if (type && type !== 'ALL') {
      filter.type = type;
    }

    if (genre) {
      filter.genres = genre;
    }

    // Determine sort strategy: text score for search, alphabetical by title otherwise
    const sortOrder = filter.$text ? { score: { $meta: 'textScore' } } : { title: 1 };

    // When all=true or limit=0 or limit >= 1000, return complete catalog without page cap
    const parsedLimit = parseInt(limit, 10);
    const fetchAll = all === 'true' || parsedLimit === 0 || parsedLimit >= 1000;

    if (fetchAll) {
      const shows = await Show.find(filter)
        .collation({ locale: 'en', strength: 2 }) // Case-insensitive A-Z sorting
        .sort(sortOrder)
        .lean();

      return res.status(200).json({
        success: true,
        data: shows,
        shows,
        pagination: {
          total: shows.length,
          page: 1,
          pages: 1
        }
      });
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const pageSize = Math.min(500, Math.max(1, parsedLimit || 25));
    const skip = (pageNum - 1) * pageSize;

    const [shows, total] = await Promise.all([
      Show.find(filter)
        .collation({ locale: 'en', strength: 2 })
        .sort(sortOrder)
        .skip(skip)
        .limit(pageSize)
        .lean(),
      Show.countDocuments(filter)
    ]);

    return res.status(200).json({
      success: true,
      data: shows,
      shows,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    return handleControllerError(res, 'Error fetching shows', error);
  }
};

/**
 * @desc    Get single catalog show details
 * @route   GET /api/shows/:id
 * @access  Private
 */
exports.getShowById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    const show = await Show.findById(id).lean();
    if (!show) {
      return res.status(404).json({ success: false, message: 'Show not found' });
    }

    return res.status(200).json({ success: true, data: show });
  } catch (error) {
    return handleControllerError(res, 'Error fetching show by ID', error);
  }
};

/**
 * @desc    Create a new show in the catalog
 * @route   POST /api/shows
 * @access  Private
 */
exports.createShow = async (req, res) => {
  try {
    const {
      title,
      originalTitle,
      type,
      genres,
      releaseYear,
      totalSeasons,
      totalEpisodes,
      overview,
      posterUrl,
      backdropUrl,
      externalIds
    } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ success: false, message: 'Title is required' });
    }

    const cleanPoster = posterUrl ? String(posterUrl).trim() : '';
    const cleanBackdrop = backdropUrl ? String(backdropUrl).trim() : '';
    if (!isValidHttpUrl(cleanPoster) || !isValidHttpUrl(cleanBackdrop)) {
      return res.status(400).json({
        success: false,
        message: 'Poster and backdrop URLs must be valid http or https URLs'
      });
    }

    const yearCheck = parseFiniteNumber(releaseYear, { min: 1888, max: 2100 });
    const seasonsCheck = parseFiniteNumber(totalSeasons, { min: 0, max: 1000 });
    const episodesCheck = parseFiniteNumber(totalEpisodes, { min: 0, max: 50000 });
    if (!yearCheck.ok || !seasonsCheck.ok || !episodesCheck.ok) {
      return res.status(400).json({
        success: false,
        message: 'Release year, seasons, or episodes are out of valid bounds'
      });
    }

    const show = await Show.create({
      title: String(title).trim(),
      originalTitle: originalTitle ? String(originalTitle).trim() : '',
      type: type || 'TV_SERIES',
      genres: Array.isArray(genres) ? genres.map((g) => String(g).trim()).filter(Boolean).slice(0, 20) : [],
      releaseYear: yearCheck.value,
      totalSeasons: seasonsCheck.value ?? 1,
      totalEpisodes: episodesCheck.value,
      overview: overview ? String(overview).trim() : '',
      posterUrl: cleanPoster,
      backdropUrl: cleanBackdrop,
      externalIds: {
        imdbId: externalIds?.imdbId ? String(externalIds.imdbId).trim() : null,
        tmdbId: externalIds?.tmdbId ? String(externalIds.tmdbId).trim() : null
      },
      createdBy: req.user?._id || null
    });

    return res.status(201).json({ success: true, data: show });
  } catch (error) {
    return handleControllerError(res, 'Error creating show', error);
  }
};

/**
 * @desc    Update show details in catalog
 * @route   PUT /api/shows/:id
 * @access  Private
 */
exports.updateShow = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    const existing = await Show.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Show not found' });
    }

    // Prevent cross-tenant tampering: allow edit only if creator, admin, or unshared
    const isCreator = existing.createdBy && String(existing.createdBy) === String(userId);
    if (!req.user.isAdmin && !isCreator) {
      const otherUserRef = await ShowRating.exists({ show: id, user: { $ne: userId } });
      if (otherUserRef || existing.createdBy) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to modify a catalog show created or used by other users'
        });
      }
    }

    const {
      title,
      originalTitle,
      type,
      genres,
      releaseYear,
      totalSeasons,
      totalEpisodes,
      overview,
      posterUrl,
      backdropUrl,
      externalIds
    } = req.body;

    if (
      (posterUrl !== undefined && !isValidHttpUrl(posterUrl)) ||
      (backdropUrl !== undefined && !isValidHttpUrl(backdropUrl))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Poster and backdrop URLs must be valid http or https URLs'
      });
    }

    const yearCheck = parseFiniteNumber(releaseYear, { min: 1888, max: 2100 });
    const seasonsCheck = parseFiniteNumber(totalSeasons, { min: 0, max: 1000 });
    const episodesCheck = parseFiniteNumber(totalEpisodes, { min: 0, max: 50000 });
    if (!yearCheck.ok || !seasonsCheck.ok || !episodesCheck.ok) {
      return res.status(400).json({
        success: false,
        message: 'Release year, seasons, or episodes are out of valid bounds'
      });
    }

    const updates = {};
    if (title !== undefined && String(title).trim()) updates.title = String(title).trim();
    if (originalTitle !== undefined) updates.originalTitle = String(originalTitle).trim();
    if (type !== undefined) updates.type = type;
    if (Array.isArray(genres)) {
      updates.genres = genres.map((g) => String(g).trim()).filter(Boolean).slice(0, 20);
    }
    if (releaseYear !== undefined) updates.releaseYear = yearCheck.value;
    if (totalSeasons !== undefined) updates.totalSeasons = seasonsCheck.value ?? 1;
    if (totalEpisodes !== undefined) updates.totalEpisodes = episodesCheck.value;
    if (overview !== undefined) updates.overview = String(overview).trim();
    if (posterUrl !== undefined) updates.posterUrl = String(posterUrl).trim();
    if (backdropUrl !== undefined) updates.backdropUrl = String(backdropUrl).trim();
    if (externalIds !== undefined && typeof externalIds === 'object' && externalIds !== null) {
      updates.externalIds = {
        imdbId: externalIds.imdbId ? String(externalIds.imdbId).trim() : null,
        tmdbId: externalIds.tmdbId ? String(externalIds.tmdbId).trim() : null
      };
    }

    const show = await Show.findByIdAndUpdate(
      id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    return res.status(200).json({ success: true, data: show });
  } catch (error) {
    return handleControllerError(res, 'Error updating show', error);
  }
};

/**
 * @desc    Delete catalog show entry
 * @route   DELETE /api/shows/:id
 * @access  Private
 */
exports.deleteShow = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    const existing = await Show.findById(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Show not found' });
    }

    // Prevent deleting a catalog show owned by another user or referenced by other users
    const isCreator = existing.createdBy && String(existing.createdBy) === String(userId);
    if (!req.user.isAdmin) {
      if (existing.createdBy && !isCreator) {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to delete a show created by another user'
        });
      }
      const [otherRating, otherList] = await Promise.all([
        ShowRating.exists({ show: id, user: { $ne: userId } }),
        ShowList.exists({ 'items.show': id, user: { $ne: userId } })
      ]);
      if (otherRating || otherList) {
        return res.status(409).json({
          success: false,
          message: 'Cannot delete show because it is referenced by other users'
        });
      }
    }

    await Show.findByIdAndDelete(id);
    await Promise.all([
      ShowRating.deleteMany({ show: id, user: userId }),
      ShowList.updateMany({ user: userId }, { $pull: { items: { show: id } } })
    ]);

    return res.status(200).json({
      success: true,
      message: 'Show deleted successfully from catalog'
    });
  } catch (error) {
    return handleControllerError(res, 'Error deleting show', error);
  }
};
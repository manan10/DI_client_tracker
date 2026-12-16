const mongoose = require('mongoose');
const Show = require('../models/Show');
const ShowRating = require('../models/ShowRating');
const { parseFiniteNumber, handleControllerError } = require('../utils/tvHelpers');

const ALLOWED_SORTS = new Set([
  'updatedAt',
  '-updatedAt',
  'createdAt',
  '-createdAt',
  'rating',
  '-rating',
  'lastWatchedDate',
  '-lastWatchedDate'
]);

const ALLOWED_STATUSES = new Set([
  'WATCHING',
  'COMPLETED',
  'ON_HOLD',
  'DROPPED',
  'PLAN_TO_WATCH'
]);

/**
 * @desc    Get all ratings for the authenticated user (supports filters & sort)
 * @route   GET /api/shows/ratings/my
 * @access  Private
 */
exports.getMyRatings = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status, isFavorite, sort = '-updatedAt' } = req.query;

    const filter = { user: userId };

    if (status && ALLOWED_STATUSES.has(String(status))) {
      filter.status = String(status);
    }

    if (typeof isFavorite !== 'undefined') {
      filter.isFavorite = isFavorite === 'true';
    }

    const safeSort = ALLOWED_SORTS.has(String(sort)) ? String(sort) : '-updatedAt';

    const ratings = await ShowRating.find(filter)
      .populate('show')
      .sort(safeSort)
      .lean();

    return res.status(200).json({
      success: true,
      count: ratings.length,
      data: ratings
    });
  } catch (error) {
    return handleControllerError(res, 'Error fetching user ratings', error);
  }
};

/**
 * @desc    Get rating for a specific show by the authenticated user
 * @route   GET /api/shows/:showId/rating
 * @access  Private
 */
exports.getRatingForShow = async (req, res) => {
  try {
    const userId = req.user._id;
    const { showId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    const userRating = await ShowRating.findOne({ user: userId, show: showId })
      .populate('show')
      .lean();

    return res.status(200).json({
      success: true,
      data: userRating || null
    });
  } catch (error) {
    return handleControllerError(res, 'Error fetching rating for show', error);
  }
};

/**
 * @desc    Add or update rating for a show (tracks rating history on score changes)
 * @route   POST /api/shows/:showId/rating
 * @access  Private
 */
exports.saveShowRating = async (req, res) => {
  try {
    const userId = req.user._id;
    const { showId } = req.params;
    const {
      rating,
      reason,
      status,
      seasonsWatched,
      episodesWatched,
      rewatchCount,
      review,
      favoriteCharacters,
      isFavorite,
      firstWatchedDate,
      lastWatchedDate
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ success: false, message: 'Invalid show ID format' });
    }

    const ratingCheck = parseFiniteNumber(rating, { min: 0, max: 10 });
    if (!ratingCheck.ok || ratingCheck.value === null) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be a finite number between 0 and 10'
      });
    }

    const seasonsCheck = parseFiniteNumber(seasonsWatched, { min: 0, max: 1000 });
    const episodesCheck = parseFiniteNumber(episodesWatched, { min: 0, max: 50000 });
    const rewatchCheck = parseFiniteNumber(rewatchCount, { min: 0, max: 1000 });
    if (!seasonsCheck.ok || !episodesCheck.ok || !rewatchCheck.ok) {
      return res.status(400).json({
        success: false,
        message: 'Watch counts must be valid non-negative numbers'
      });
    }

    if (status && !ALLOWED_STATUSES.has(String(status))) {
      return res.status(400).json({ success: false, message: 'Invalid watch status' });
    }

    const showExists = await Show.exists({ _id: showId });
    if (!showExists) {
      return res.status(404).json({ success: false, message: 'Catalog show does not exist' });
    }

    const cleanCharacters = Array.isArray(favoriteCharacters)
      ? favoriteCharacters.map((c) => String(c).trim()).filter(Boolean).slice(0, 30)
      : undefined;

    let userRating = await ShowRating.findOne({ user: userId, show: showId });

    if (userRating) {
      if (reason) {
        userRating._ratingChangeReason = String(reason).trim().slice(0, 200);
      }

      userRating.rating = ratingCheck.value;
      if (status) userRating.status = String(status);
      if (seasonsWatched !== undefined) userRating.seasonsWatched = seasonsCheck.value ?? 0;
      if (episodesWatched !== undefined) userRating.episodesWatched = episodesCheck.value ?? 0;
      if (rewatchCount !== undefined) userRating.rewatchCount = rewatchCheck.value ?? 0;
      if (review !== undefined) userRating.review = String(review).trim();
      if (cleanCharacters !== undefined) userRating.favoriteCharacters = cleanCharacters;
      if (typeof isFavorite !== 'undefined') userRating.isFavorite = Boolean(isFavorite);
      if (firstWatchedDate) userRating.firstWatchedDate = firstWatchedDate;
      if (lastWatchedDate) userRating.lastWatchedDate = lastWatchedDate;

      await userRating.save();
    } else {
      userRating = new ShowRating({
        user: userId,
        show: showId,
        rating: ratingCheck.value,
        status: status ? String(status) : 'COMPLETED',
        seasonsWatched: seasonsCheck.value ?? 0,
        episodesWatched: episodesCheck.value ?? 0,
        rewatchCount: rewatchCheck.value ?? 0,
        review: review ? String(review).trim() : '',
        favoriteCharacters: cleanCharacters || [],
        isFavorite: Boolean(isFavorite),
        firstWatchedDate: firstWatchedDate || null,
        lastWatchedDate: lastWatchedDate || new Date(),
        ratingHistory: [
          {
            score: ratingCheck.value,
            changedAt: new Date(),
            reason: reason ? String(reason).trim().slice(0, 200) : 'Initial rating'
          }
        ]
      });

      await userRating.save();
    }

    const populatedRating = await ShowRating.findById(userRating._id).populate('show').lean();
    return res.status(200).json({ success: true, data: populatedRating });
  } catch (error) {
    return handleControllerError(res, 'Error saving show rating', error);
  }
};

/**
 * @desc    Toggle favorite flag on user's rating record
 * @route   PATCH /api/shows/ratings/:ratingId/favorite
 * @access  Private
 */
exports.toggleFavorite = async (req, res) => {
  try {
    const userId = req.user._id;
    const { ratingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ratingId)) {
      return res.status(400).json({ success: false, message: 'Invalid rating ID format' });
    }

    const ratingDoc = await ShowRating.findOne({ _id: ratingId, user: userId });
    if (!ratingDoc) {
      return res.status(404).json({ success: false, message: 'Rating entry not found' });
    }

    ratingDoc.isFavorite = !ratingDoc.isFavorite;
    await ratingDoc.save();

    return res.status(200).json({
      success: true,
      isFavorite: ratingDoc.isFavorite,
      message: ratingDoc.isFavorite ? 'Marked as favorite' : 'Removed from favorites'
    });
  } catch (error) {
    return handleControllerError(res, 'Error toggling favorite', error);
  }
};

/**
 * @desc    Delete user rating entry
 * @route   DELETE /api/shows/ratings/:ratingId
 * @access  Private
 */
exports.deleteRating = async (req, res) => {
  try {
    const userId = req.user._id;
    const { ratingId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(ratingId)) {
      return res.status(400).json({ success: false, message: 'Invalid rating ID format' });
    }

    const deleted = await ShowRating.findOneAndDelete({ _id: ratingId, user: userId });
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Rating entry not found' });
    }

    return res.status(200).json({ success: true, message: 'Rating removed successfully' });
  } catch (error) {
    return handleControllerError(res, 'Error deleting rating', error);
  }
};
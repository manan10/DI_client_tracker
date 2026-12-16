const mongoose = require('mongoose');
const ShowList = require('../models/ShowList');
const Show = require('../models/Show');
const ShowRating = require('../models/ShowRating');
const { isValidHttpUrl, handleControllerError } = require('../utils/tvHelpers');

// Definitions of default system lists
const SYSTEM_LIST_DEFINITIONS = [
  {
    id: 'system-favourites',
    title: 'Favourites',
    description: 'Shows and series flagged as your all-time favourites.',
    predicate: (r) => Boolean(r.isFavorite),
    filter: (userId) => ({ user: userId, isFavorite: true }),
    sortBy: (a, b) => (b.rating - a.rating) || (new Date(b.updatedAt) - new Date(a.updatedAt)),
    sort: { rating: -1, updatedAt: -1 },
    isRanked: true,
    tags: ['system', 'favourites']
  },
  {
    id: 'system-watchlist',
    title: 'Watchlist',
    description: 'Shows queued and planned to watch in the future.',
    predicate: (r) => r.status === 'PLAN_TO_WATCH',
    filter: (userId) => ({ user: userId, status: 'PLAN_TO_WATCH' }),
    sortBy: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    sort: { updatedAt: -1 },
    isRanked: false,
    tags: ['system', 'watchlist']
  },
  {
    id: 'system-watching',
    title: 'Currently Watching',
    description: 'Shows and series actively in progress.',
    predicate: (r) => r.status === 'WATCHING',
    filter: (userId) => ({ user: userId, status: 'WATCHING' }),
    sortBy: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    sort: { updatedAt: -1 },
    isRanked: false,
    tags: ['system', 'watching']
  },
  {
    id: 'system-completed',
    title: 'Finished Shows',
    description: 'All series and productions watched and completed.',
    predicate: (r) => r.status === 'COMPLETED',
    filter: (userId) => ({ user: userId, status: 'COMPLETED' }),
    sortBy: (a, b) => (b.rating - a.rating) || (new Date(b.updatedAt) - new Date(a.updatedAt)),
    sort: { rating: -1, updatedAt: -1 },
    isRanked: true,
    tags: ['system', 'completed']
  },
  {
    id: 'system-on-hold',
    title: 'On Hold',
    description: 'Series paused mid-watch to be resumed later.',
    predicate: (r) => r.status === 'ON_HOLD',
    filter: (userId) => ({ user: userId, status: 'ON_HOLD' }),
    sortBy: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    sort: { updatedAt: -1 },
    isRanked: false,
    tags: ['system', 'on-hold']
  },
  {
    id: 'system-dropped',
    title: 'Dropped',
    description: 'Shows discontinued or discontinued mid-season.',
    predicate: (r) => r.status === 'DROPPED',
    filter: (userId) => ({ user: userId, status: 'DROPPED' }),
    sortBy: (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
    sort: { updatedAt: -1 },
    isRanked: false,
    tags: ['system', 'dropped']
  }
];

const formatSystemListFromRatings = (def, userId, matchedRatings) => {
  const items = matchedRatings
    .filter((r) => Boolean(r.show))
    .map((r, idx) => ({
      _id: r._id,
      show: r.show,
      order: idx + 1,
      note: r.review ? `Rating: ${r.rating}/10 — ${r.review}` : `Rating: ${r.rating}/10`,
      addedAt: r.updatedAt || r.createdAt
    }));

  return {
    _id: def.id,
    user: userId,
    title: def.title,
    description: def.description,
    coverImage: items[0]?.show?.posterUrl || '',
    isRanked: def.isRanked,
    isPublic: false,
    isSystem: true,
    tags: def.tags,
    items,
    itemCount: items.length,
    createdAt: new Date(),
    updatedAt: matchedRatings[0]?.updatedAt || new Date()
  };
};

/**
 * Helper to build a single virtual ShowList document from ShowRating query
 */
const buildSystemListDoc = async (def, userId) => {
  const ratings = await ShowRating.find(def.filter(userId))
    .populate({
      path: 'show',
      select: 'title posterUrl releaseYear type genres totalSeasons backdropUrl overview'
    })
    .sort(def.sort)
    .lean();

  return formatSystemListFromRatings(def, userId, ratings);
};

/**
 * @desc    Get all lists (System Default Lists + Custom User Lists)
 * @route   GET /api/lists
 * @access  Private
 */
const getMyLists = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { search, tag, type } = req.query;

    const filter = { user: userId };
    if (tag && tag.trim()) {
      filter.tags = tag.trim();
    }

    // Fetch all user ratings once (instead of 6 separate queries) and custom lists in parallel
    const [allUserRatings, customLists] = await Promise.all([
      type !== 'CUSTOM_ONLY'
        ? ShowRating.find({ user: userId })
            .select('show rating review status isFavorite updatedAt createdAt')
            .populate({
              path: 'show',
              select: 'title posterUrl releaseYear type genres totalSeasons backdropUrl overview'
            })
            .lean()
        : Promise.resolve([]),
      type !== 'SYSTEM_ONLY'
        ? ShowList.find(filter)
            .populate({
              path: 'items.show',
              select: 'title posterUrl releaseYear type genres totalSeasons backdropUrl'
            })
            .sort({ updatedAt: -1 })
            .lean()
        : Promise.resolve([])
    ]);

    const systemLists =
      type !== 'CUSTOM_ONLY'
        ? SYSTEM_LIST_DEFINITIONS.map((def) => {
            const matched = allUserRatings.filter(def.predicate).sort(def.sortBy);
            return formatSystemListFromRatings(def, userId, matched);
          })
        : [];

    let combined = [...systemLists, ...customLists];

    // In-memory search filter if requested
    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      combined = combined.filter((l) =>
        (l.title || '').toLowerCase().includes(q) ||
        (l.description || '').toLowerCase().includes(q) ||
        (Array.isArray(l.tags) && l.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }

    return res.status(200).json({
      success: true,
      count: combined.length,
      data: combined
    });
  } catch (error) {
    return handleControllerError(res, 'Error fetching lists', error);
  }
};

/**
 * @desc    Get a single list by ID (supports 'system-*' or ObjectId)
 * @route   GET /api/lists/:id
 * @access  Private
 */
const getListById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;

    // Check if it's a system list
    if (typeof id === 'string' && id.startsWith('system-')) {
      const def = SYSTEM_LIST_DEFINITIONS.find((d) => d.id === id);
      if (!def) {
        return res.status(404).json({ success: false, message: 'System list not found' });
      }
      const systemDoc = await buildSystemListDoc(def, userId);
      return res.status(200).json({ success: true, data: systemDoc });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid list ID' });
    }

    const list = await ShowList.findById(id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons overview backdropUrl'
    });

    if (!list) {
      return res.status(404).json({ success: false, message: 'List not found' });
    }

    if (!list.isPublic && String(list.user) !== String(userId)) {
      return res.status(403).json({ success: false, message: 'Access denied to this private list' });
    }

    if (list.items && list.items.length > 0) {
      list.items.sort((a, b) => (a.order || 0) - (b.order || 0));
    }

    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (error) {
    console.error('Error fetching list by id:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve list details',
      error: error.message
    });
  }
};

/**
 * @desc    Create a new user list
 * @route   POST /api/lists
 * @access  Private
 */
const createList = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const { title, description, coverImage, isRanked, isPublic, tags, items } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'List title is required' });
    }

    // Disallow reserved names
    const reserved = SYSTEM_LIST_DEFINITIONS.map(d => d.title.toLowerCase());
    if (reserved.includes(title.trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: `"${title}" is a default system list name. Please use another title.`
      });
    }

    const existing = await ShowList.findOne({
      user: userId,
      title: title.trim()
    });

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A list with this title already exists'
      });
    }

    const cleanCover = coverImage ? String(coverImage).trim() : '';
    if (!isValidHttpUrl(cleanCover)) {
      return res.status(400).json({ success: false, message: 'Cover image must be a valid http or https URL' });
    }

    let formattedItems = [];
    if (Array.isArray(items) && items.length > 0) {
      formattedItems = items
        .filter((item) => mongoose.Types.ObjectId.isValid(item.show || item))
        .map((item, idx) => ({
          show: item.show || item,
          order: typeof item.order === 'number' ? item.order : idx + 1,
          note: item.note ? String(item.note).trim().slice(0, 1000) : ''
        }));
    }

    const newList = await ShowList.create({
      user: userId,
      title: title.trim(),
      description: description ? description.trim() : '',
      coverImage: cleanCover,
      isRanked: Boolean(isRanked),
      isPublic: Boolean(isPublic),
      tags: Array.isArray(tags) ? tags.map((t) => String(t).trim()).filter(Boolean) : [],
      items: formattedItems
    });

    const populatedList = await ShowList.findById(newList._id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons'
    });

    return res.status(201).json({
      success: true,
      message: 'List created successfully',
      data: populatedList
    });
  } catch (error) {
    console.error('Error creating list:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create list',
      error: error.message
    });
  }
};

/**
 * @desc    Update custom list metadata
 * @route   PUT /api/lists/:id
 * @access  Private
 */
const updateList = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (typeof id === 'string' && id.startsWith('system-')) {
      return res.status(400).json({ success: false, message: 'System default lists cannot be modified directly' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid list ID' });
    }

    const list = await ShowList.findOne({ _id: id, user: userId });
    if (!list) {
      return res.status(404).json({ success: false, message: 'List not found or unauthorized' });
    }

    const { title, description, coverImage, isRanked, isPublic, tags, items } = req.body;

    if (title && title.trim()) {
      if (title.trim() !== list.title) {
        const duplicate = await ShowList.findOne({
          user: userId,
          title: title.trim(),
          _id: { $ne: id }
        });
        if (duplicate) {
          return res.status(409).json({ success: false, message: 'A list with this title already exists' });
        }
      }
      list.title = title.trim();
    }

    if (typeof description === 'string') list.description = description.trim();
    if (typeof coverImage === 'string') {
      const cleanCover = coverImage.trim();
      if (!isValidHttpUrl(cleanCover)) {
        return res.status(400).json({ success: false, message: 'Cover image must be a valid http or https URL' });
      }
      list.coverImage = cleanCover;
    }
    if (typeof isRanked === 'boolean') list.isRanked = isRanked;
    if (typeof isPublic === 'boolean') list.isPublic = isPublic;
    if (Array.isArray(tags)) list.tags = tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 30);
    if (Array.isArray(items)) {
      list.items = items
        .filter((item) => mongoose.Types.ObjectId.isValid(item?.show || item))
        .map((item, idx) => ({
          show: item.show || item,
          order: typeof item.order === 'number' ? item.order : idx + 1,
          note: item.note ? String(item.note).trim().slice(0, 1000) : ''
        }));
    }

    await list.save();

    const updated = await ShowList.findById(list._id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons'
    });

    return res.status(200).json({
      success: true,
      message: 'List updated successfully',
      data: updated
    });
  } catch (error) {
    console.error('Error updating list:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to update list',
      error: error.message
    });
  }
};

/**
 * @desc    Delete custom list
 * @route   DELETE /api/lists/:id
 * @access  Private
 */
const deleteList = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (typeof id === 'string' && id.startsWith('system-')) {
      return res.status(400).json({ success: false, message: 'System default lists cannot be deleted' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid list ID' });
    }

    const deleted = await ShowList.findOneAndDelete({ _id: id, user: userId });

    if (!deleted) {
      return res.status(404).json({ success: false, message: 'List not found or unauthorized' });
    }

    return res.status(200).json({
      success: true,
      message: `List "${deleted.title}" deleted successfully`,
      data: { _id: deleted._id }
    });
  } catch (error) {
    console.error('Error deleting list:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to delete list',
      error: error.message
    });
  }
};

/**
 * @desc    Add show item to a custom list
 * @route   POST /api/lists/:id/items
 * @access  Private
 */
const addShowToList = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;
    const { showId, note } = req.body;

    if (typeof id === 'string' && id.startsWith('system-')) {
      return res.status(400).json({
        success: false,
        message: 'Shows in system lists are automatically managed via show ratings/status'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ success: false, message: 'Invalid List or Show ID' });
    }

    const list = await ShowList.findOne({ _id: id, user: userId });
    if (!list) {
      return res.status(404).json({ success: false, message: 'List not found or unauthorized' });
    }

    const showExists = await Show.findById(showId);
    if (!showExists) {
      return res.status(404).json({ success: false, message: 'Show not found in catalog' });
    }

    const alreadyInList = list.items.some((item) => String(item.show) === String(showId));
    if (alreadyInList) {
      return res.status(409).json({ success: false, message: 'Show is already in this list' });
    }

    const nextOrder = list.items.length + 1;
    list.items.push({
      show: showId,
      order: nextOrder,
      note: note ? String(note).trim() : ''
    });

    if (!list.coverImage && showExists.posterUrl) {
      list.coverImage = showExists.posterUrl;
    }

    await list.save();

    const populated = await ShowList.findById(list._id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons'
    });

    return res.status(200).json({
      success: true,
      message: `Added "${showExists.title}" to list`,
      data: populated
    });
  } catch (error) {
    console.error('Error adding show to list:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to add show to list',
      error: error.message
    });
  }
};

/**
 * @desc    Remove show item from a custom list
 * @route   DELETE /api/lists/:id/items/:showId
 * @access  Private
 */
const removeShowFromList = async (req, res) => {
  try {
    const { id, showId } = req.params;
    const userId = req.user?._id || req.user?.id;

    if (typeof id === 'string' && id.startsWith('system-')) {
      return res.status(400).json({
        success: false,
        message: 'Items in system lists are managed by changing the show rating/status'
      });
    }

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(showId)) {
      return res.status(400).json({ success: false, message: 'Invalid List or Show ID' });
    }

    const list = await ShowList.findOne({ _id: id, user: userId });
    if (!list) {
      return res.status(404).json({ success: false, message: 'List not found or unauthorized' });
    }

    list.items = list.items.filter((item) => String(item.show) !== String(showId));
    list.items.forEach((item, index) => {
      item.order = index + 1;
    });

    await list.save();

    const populated = await ShowList.findById(list._id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons'
    });

    return res.status(200).json({
      success: true,
      message: 'Show removed from list',
      data: populated
    });
  } catch (error) {
    console.error('Error removing show from list:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to remove show from list',
      error: error.message
    });
  }
};

/**
 * @desc    Reorder list items
 * @route   PUT /api/lists/:id/reorder
 * @access  Private
 */
const reorderListItems = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id || req.user?.id;
    const { orderedShowIds } = req.body;

    if (typeof id === 'string' && id.startsWith('system-')) {
      return res.status(400).json({ success: false, message: 'System list ordering is automatic' });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid list ID' });
    }

    const list = await ShowList.findOne({ _id: id, user: userId });
    if (!list) {
      return res.status(404).json({ success: false, message: 'List not found or unauthorized' });
    }

    const itemMap = new Map();
    list.items.forEach((item) => {
      itemMap.set(String(item.show), item);
    });

    const newItems = [];
    (orderedShowIds || []).forEach((sId, index) => {
      const existingItem = itemMap.get(String(sId));
      if (existingItem) {
        existingItem.order = index + 1;
        newItems.push(existingItem);
        itemMap.delete(String(sId));
      }
    });

    itemMap.forEach((remaining) => {
      remaining.order = newItems.length + 1;
      newItems.push(remaining);
    });

    list.items = newItems;
    await list.save();

    const populated = await ShowList.findById(list._id).populate({
      path: 'items.show',
      select: 'title posterUrl releaseYear type genres totalSeasons'
    });

    return res.status(200).json({
      success: true,
      message: 'List order updated successfully',
      data: populated
    });
  } catch (error) {
    console.error('Error reordering list items:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to reorder list items',
      error: error.message
    });
  }
};

module.exports = {
  getMyLists,
  getListById,
  createList,
  updateList,
  deleteList,
  addShowToList,
  removeShowFromList,
  reorderListItems
};
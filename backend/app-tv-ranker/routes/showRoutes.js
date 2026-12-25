const express = require('express');
const router = express.Router();
const multer = require('multer');

// Controllers
const importController = require('../controllers/importController');
const ratingController = require('../controllers/ratingController');
const showController = require('../controllers/showController');

// Authentication Middleware
const plottwistAuthController = require('../controllers/plottwistAuthController');
const {
  protectPlottwist,
  protectPlottwistOnly,
} = require('../middleware/plottwistAuthMiddleware');
const { createRateLimiter } = require('../../config/rateLimit');

// Memory storage for notes file upload (.txt)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const hasValidExt = /\.(txt|md|csv)$/i.test(file.originalname || '');
    const hasValidMime = !file.mimetype || file.mimetype.startsWith('text/') || file.mimetype === 'application/octet-stream';
    if (hasValidExt && hasValidMime) {
      cb(null, true);
    } else {
      cb(new Error('Only .txt, .md, or .csv text files are supported'), false);
    }
  }
});

const handleNotesUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Notes file size cannot exceed 5MB'
          : err.message || 'Invalid file upload';
      return res.status(400).json({ success: false, message });
    }
    return next();
  });
};

const importLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many notes imports. Please wait a minute and try again.'
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.'
});

// --- Standalone PlotTwist Auth (Public + PlotTwist-scoped) ---
router.post('/auth/signup', authLimiter, plottwistAuthController.signup);
router.post('/auth/login', authLimiter, plottwistAuthController.login);
router.post('/auth/import-account', authLimiter, plottwistAuthController.importAccount);
router.post('/auth/forgot-username', authLimiter, plottwistAuthController.forgotUsername);
router.post('/auth/forgot-password', authLimiter, plottwistAuthController.forgotPassword);
router.post('/auth/reset-password', authLimiter, plottwistAuthController.resetPassword);
router.post('/auth/webauthn/login-options', authLimiter, plottwistAuthController.generateAuthOptions);
router.post('/auth/webauthn/login-verify', authLimiter, plottwistAuthController.verifyAuth);

router.get('/auth/me', protectPlottwistOnly, plottwistAuthController.me);
router.post('/auth/webauthn/register-options', protectPlottwistOnly, plottwistAuthController.generateRegistrationOptions);
router.post('/auth/webauthn/register-verify', protectPlottwistOnly, plottwistAuthController.verifyRegistration);

// Accepts both PlotTwist standalone users and internal users with SHOW_RATER access
router.use(protectPlottwist);

// =========================================================================
// 1. BULK NOTE PARSER & INGESTION
// =========================================================================
// Supports either { text: "..." } JSON payload OR multipart form-data with file field 'file'
router.post('/import-notes', importLimiter, handleNotesUpload, importController.importFromNotes);

// =========================================================================
// 2. USER PERSONAL RATINGS & WATCH LOGS
// =========================================================================
router.get('/ratings/my', ratingController.getMyRatings);
router.patch('/ratings/:ratingId/favorite', ratingController.toggleFavorite);
router.delete('/ratings/:ratingId', ratingController.deleteRating);

// Show-Specific Ratings
router.get('/:showId/rating', ratingController.getRatingForShow);
router.post('/:showId/rating', ratingController.saveShowRating);

// =========================================================================
// 3. CANONICAL SHOW CATALOG
// =========================================================================
router.get('/', showController.getShows);
router.post('/', showController.createShow);
router.get('/:id', showController.getShowById);
router.put('/:id', showController.updateShow);
router.delete('/:id', showController.deleteShow);

module.exports = router;
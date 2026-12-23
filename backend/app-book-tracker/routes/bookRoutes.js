const express = require('express');
const router = express.Router();
const multer = require('multer');

const bookController = require('../controllers/bookController');
const bookmarkdAuthController = require('../controllers/bookmarkdAuthController');
const {
  protectBookmarkd,
  protectBookmarkdOnly,
} = require('../middleware/bookmarkdAuthMiddleware');
const { createRateLimiter } = require('../../config/rateLimit');

const ALLOWED_EXCEL_MIMES = new Set([
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'application/octet-stream'
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const hasValidExt = /\.(xlsx|xls)$/i.test(file.originalname || '');
    const hasValidMime = !file.mimetype || ALLOWED_EXCEL_MIMES.has(file.mimetype);
    if (hasValidExt && hasValidMime) {
      cb(null, true);
    } else {
      cb(new Error('Only .xlsx and .xls Excel files are supported'), false);
    }
  }
});

const handleExcelUpload = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'Excel file size cannot exceed 10MB'
          : err.message || 'Invalid file upload';
      return res.status(400).json({ success: false, message });
    }
    return next();
  });
};

const autofillLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 20,
  message: 'Too many AI autofill requests. Please wait a minute and try again.'
});

const importLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many Excel imports. Please wait a minute and try again.'
});

const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: 'Too many authentication attempts. Please wait a few minutes and try again.'
});

// --- Standalone Bookmark'd Auth (Public + Bookmark'd-scoped) ---
router.post('/auth/signup', authLimiter, bookmarkdAuthController.signup);
router.post('/auth/login', authLimiter, bookmarkdAuthController.login);
router.post('/auth/forgot-username', authLimiter, bookmarkdAuthController.forgotUsername);
router.post('/auth/forgot-password', authLimiter, bookmarkdAuthController.forgotPassword);
router.post('/auth/reset-password', authLimiter, bookmarkdAuthController.resetPassword);
router.post('/auth/webauthn/login-options', authLimiter, bookmarkdAuthController.generateAuthOptions);
router.post('/auth/webauthn/login-verify', authLimiter, bookmarkdAuthController.verifyAuth);

router.get('/auth/me', protectBookmarkdOnly, bookmarkdAuthController.me);
router.post('/auth/webauthn/register-options', protectBookmarkdOnly, bookmarkdAuthController.generateRegistrationOptions);
router.post('/auth/webauthn/register-verify', protectBookmarkdOnly, bookmarkdAuthController.verifyRegistration);

// Accepts both Bookmark'd standalone users and internal users with BOOK_TRACKER access
router.use(protectBookmarkd);

// --- AI Auto-Fill & Bulk Import ---
router.post('/autofill', autofillLimiter, bookController.autofillBookDetails);
router.post('/import-excel', importLimiter, handleExcelUpload, bookController.importFromExcel);

// --- Analytics & Catalog Search ---
router.get('/stats', bookController.getReadingStats);
router.get('/catalog', bookController.searchCatalog);

// --- Daily Habit Calendar & Reading Logs ---
router.get('/logs', bookController.getReadingLogs);
router.post('/logs', bookController.logReadingSession);
router.patch('/logs/:logId', bookController.updateReadingLog);
router.delete('/logs/:logId', bookController.deleteReadingLog);

// --- Commonplace Book (Quotes, Notes & Reflections) ---
router.get('/journal', bookController.getJournalEntries);
router.post('/entries/:entryId/quotes', bookController.addQuote);
router.delete('/entries/:entryId/quotes/:quoteId', bookController.deleteQuote);

// --- User Reading Shelf CRUD ---
router.get('/my', bookController.getMyBooks);
router.post('/', bookController.addBook);
router.put('/entries/:entryId', bookController.updateBookEntry);
router.patch('/entries/:entryId/favorite', bookController.toggleFavorite);
router.patch('/entries/:entryId/status', bookController.updateStatus);
router.delete('/entries/:entryId', bookController.removeBookEntry);

module.exports = router;
const express = require('express');
const router = express.Router();
const multer = require('multer');

const bookController = require('../controllers/bookController');
const { protect } = require('../../authentication/authmiddleware');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (
      file.originalname.match(/\.(xlsx|xls)$/i) ||
      file.mimetype.includes('spreadsheet') ||
      file.mimetype.includes('excel')
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only .xlsx and .xls Excel files are supported'), false);
    }
  }
});

router.use(protect);

// --- AI Auto-Fill & Bulk Import ---
router.post('/autofill', bookController.autofillBookDetails);
router.post('/import-excel', upload.single('file'), bookController.importFromExcel);

// --- Analytics & Catalog Search ---
router.get('/stats', bookController.getReadingStats);
router.get('/catalog', bookController.searchCatalog);

// --- Daily Habit Calendar & Reading Logs ---
router.get('/logs', bookController.getReadingLogs);
router.post('/logs', bookController.logReadingSession);
router.delete('/logs/:logId', bookController.deleteReadingLog);

// --- Commonplace Book (Quotes, Notes & Reflections) ---
router.get('/journal', bookController.getJournalEntries);
router.post('/entries/:entryId/quotes', bookController.addQuote);
router.delete('/entries/:entryId/quotes/:quoteId', bookController.deleteQuote);

// --- User Reading Shelf CRUD ---
router.get('/my', bookController.getMyBooks);
router.post('/', bookController.addBook);
router.patch('/entries/bulk-backlog-to-wishlist', bookController.moveAllBacklogToWishlist);
router.put('/entries/:entryId', bookController.updateBookEntry);
router.patch('/entries/:entryId/favorite', bookController.toggleFavorite);
router.patch('/entries/:entryId/status', bookController.updateStatus);
router.delete('/entries/:entryId', bookController.removeBookEntry);

module.exports = router;
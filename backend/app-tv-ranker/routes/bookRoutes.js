const express = require('express');
const router = express.Router();
const multer = require('multer');

const bookController = require('../controllers/bookController');
const { protect } = require('../../authentication/authmiddleware');

// Memory storage for Excel file uploads (.xlsx / .xls)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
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

// Protect all book routes
router.use(protect);

// --- Bulk Import ---
router.post('/import-excel', upload.single('file'), bookController.importFromExcel);

// --- Analytics & Catalog Search ---
router.get('/stats', bookController.getReadingStats);
router.get('/catalog', bookController.searchCatalog);

// --- User Reading Shelf CRUD ---
router.get('/my', bookController.getMyBooks);
router.post('/', bookController.addBook);
router.put('/entries/:entryId', bookController.updateBookEntry);
router.patch('/entries/:entryId/favorite', bookController.toggleFavorite);
router.patch('/entries/:entryId/status', bookController.updateStatus);
router.delete('/entries/:entryId', bookController.removeBookEntry);

module.exports = router;
const express = require('express');
const router = express.Router();
const { getGlobalAnalytics } = require('../controllers/analyticsController');
const { protect, requireAppAccess } = require('../../authentication/authmiddleware');

router.use(protect);
router.use(requireAppAccess('CLIENT_TRACKER'));

// All global enterprise-level analytics
router.get('/global-summary', getGlobalAnalytics);

module.exports = router;
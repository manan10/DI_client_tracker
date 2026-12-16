const router = require('express').Router();
const { getAllAmcs, createAmc, updateAmc, deleteAmc } = require('../controllers/amcController');
const { protect, requireAppAccess } = require('../../authentication/authmiddleware');

router.use(protect);
router.use(requireAppAccess('CLIENT_TRACKER'));

router.route('/').get(getAllAmcs).post(createAmc);
router.route('/:id').put(updateAmc).delete(deleteAmc);

module.exports = router;
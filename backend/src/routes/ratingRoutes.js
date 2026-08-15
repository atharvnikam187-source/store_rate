const router = require('express').Router();
const ctrl = require('../controllers/ratingController');
const { authenticate, authorize } = require('../middleware/auth');
const { ratingRule, handleValidation } = require('../utils/validators');

router.use(authenticate, authorize('USER'));

router.put('/:storeId', [ratingRule()], handleValidation, ctrl.upsertRating);
router.delete('/:storeId', ctrl.deleteRating);

module.exports = router;

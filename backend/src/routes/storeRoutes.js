const router = require('express').Router();
const ctrl = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  nameRule,
  emailRule,
  addressRule,
  sortRule,
  handleValidation,
} = require('../utils/validators');

router.use(authenticate);

// Store Owner dashboard - must be declared before any "/:id" style route.
router.get('/my-store', authorize('OWNER'), ctrl.myStore);

// Admins and normal users both read this list (the response adapts per role).
router.get(
  '/',
  sortRule(['name', 'email', 'address', 'rating']),
  handleValidation,
  ctrl.listStores
);

router.post(
  '/',
  authorize('ADMIN'),
  [nameRule(), emailRule(), addressRule(true)],
  handleValidation,
  ctrl.createStore
);

module.exports = router;

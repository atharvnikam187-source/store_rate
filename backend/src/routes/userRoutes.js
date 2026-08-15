const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { authenticate, authorize } = require('../middleware/auth');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  roleRule,
  sortRule,
  handleValidation,
} = require('../utils/validators');

// Every route below is admin-only.
router.use(authenticate, authorize('ADMIN'));

router.get('/owners', ctrl.listOwners);

router.get(
  '/',
  sortRule(['name', 'email', 'address', 'role']),
  handleValidation,
  ctrl.listUsers
);

router.post(
  '/',
  [nameRule(), emailRule(), addressRule(true), passwordRule(), roleRule()],
  handleValidation,
  ctrl.createUser
);

router.get('/:id', ctrl.getUser);

module.exports = router;

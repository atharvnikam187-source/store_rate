const router = require('express').Router();
const { body } = require('express-validator');
const ctrl = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const {
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  handleValidation,
} = require('../utils/validators');

router.post(
  '/register',
  [nameRule(), emailRule(), addressRule(true), passwordRule()],
  handleValidation,
  ctrl.register
);

router.post(
  '/login',
  [emailRule(), body('password').notEmpty().withMessage('Password is required.')],
  handleValidation,
  ctrl.login
);

router.get('/me', authenticate, ctrl.me);

router.patch(
  '/password',
  authenticate,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    passwordRule('newPassword'),
  ],
  handleValidation,
  ctrl.updatePassword
);

module.exports = router;

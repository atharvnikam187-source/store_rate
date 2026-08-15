const { body, query, validationResult } = require('express-validator');

/**
 * All the rules from the problem statement live here in ONE place,
 * so the same rule is never written twice.
 *
 *  Name     : 20-60 characters
 *  Address  : max 400 characters
 *  Password : 8-16 chars, >=1 uppercase, >=1 special character
 *  Email    : standard email format
 */
const PASSWORD_RULE = /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`';])[\s\S]{8,16}$/;

const nameRule = () =>
  body('name')
    .trim()
    .isLength({ min: 20, max: 60 })
    .withMessage('Name must be between 20 and 60 characters.');

const emailRule = () =>
  body('email')
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email address.')
    .normalizeEmail();

const addressRule = (optional = false) => {
  const chain = body('address').trim();
  return (optional ? chain.optional({ values: 'falsy' }) : chain)
    .isLength({ max: 400 })
    .withMessage('Address cannot be longer than 400 characters.');
};

const passwordRule = (field = 'password') =>
  body(field)
    .matches(PASSWORD_RULE)
    .withMessage(
      'Password must be 8-16 characters and include at least one uppercase letter and one special character.'
    );

const roleRule = () =>
  body('role')
    .optional()
    .isIn(['ADMIN', 'USER', 'OWNER'])
    .withMessage('Role must be ADMIN, USER or OWNER.');

const ratingRule = () =>
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be a whole number between 1 and 5.');

/** Whitelist for ORDER BY so a user can never inject SQL through a sort param. */
const sortRule = (allowed) => [
  query('sortBy').optional().isIn(allowed).withMessage('Invalid sort field.'),
  query('order').optional().isIn(['asc', 'desc', 'ASC', 'DESC']),
];

/** Collects express-validator errors into a single clean 422 response. */
function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const errors = {};
  for (const err of result.array()) {
    if (!errors[err.path]) errors[err.path] = err.msg;
  }
  return res.status(422).json({ message: 'Validation failed.', errors });
}

module.exports = {
  PASSWORD_RULE,
  nameRule,
  emailRule,
  addressRule,
  passwordRule,
  roleRule,
  ratingRule,
  sortRule,
  handleValidation,
};

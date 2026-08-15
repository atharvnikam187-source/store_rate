/**
 * The exact same rules the backend enforces, mirrored on the client
 * so the user gets instant feedback. The backend is still the source
 * of truth - this is convenience, not security.
 */
export const PASSWORD_RULE =
  /^(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>_\-+=[\]\\/~`';])[\s\S]{8,16}$/;

export const EMAIL_RULE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const RULES = {
  name: (v = '') =>
    v.trim().length < 20 || v.trim().length > 60
      ? 'Name must be between 20 and 60 characters.'
      : '',
  email: (v = '') => (EMAIL_RULE.test(v.trim()) ? '' : 'Please enter a valid email address.'),
  address: (v = '') =>
    v.length > 400 ? 'Address cannot be longer than 400 characters.' : '',
  password: (v = '') =>
    PASSWORD_RULE.test(v)
      ? ''
      : 'Password must be 8-16 characters with at least one uppercase letter and one special character.',
  required: (v = '') => (v.trim() ? '' : 'This field is required.'),
};

/** Validates an object against a { field: rule } map. Returns { field: message }. */
export function validate(values, schema) {
  const errors = {};
  for (const [field, rule] of Object.entries(schema)) {
    const message = rule(values[field] ?? '');
    if (message) errors[field] = message;
  }
  return errors;
}

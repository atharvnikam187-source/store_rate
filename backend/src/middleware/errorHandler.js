/** 404 for anything that did not match a route. */
function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found.` });
}

/** One place where every thrown error turns into a clean JSON response. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  console.error('[error]', err);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'That email is already registered.' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2') {
    return res.status(400).json({ message: 'Referenced record does not exist.' });
  }

  res.status(err.status || 500).json({
    message: err.message || 'Something went wrong on our side.',
  });
}

/** Wraps async controllers so we never need try/catch in every handler. */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { notFound, errorHandler, asyncHandler };

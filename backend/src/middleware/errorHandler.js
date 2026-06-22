/* eslint-disable no-unused-vars */

function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error('[error]', err);
  const status = err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && status === 500
      ? 'Something went wrong on our end. Please try again.'
      : err.message || 'Internal server error.';
  res.status(status).json({ error: message });
}

module.exports = { notFoundHandler, errorHandler };

export const notFound = (req, res) =>
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.statusCode || err.status || 500;
  let message = err.message || 'Server error';
  if (err.code === 11000) {
    status = 409;
    message = 'A record with this value already exists';
  }
  if (err.name === 'CastError') {
    status = 400;
    message = 'Invalid resource identifier';
  }
  if (status >= 500 && process.env.NODE_ENV === 'production') {
    console.error(err);
    message = 'Server error';
  }
  res.status(status).json({
    success: false,
    message,
    details: err.details || undefined,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};

/**
 * Global error handling middleware
 */

const { apiLogger } = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  // Log the error
  apiLogger.system.error(err, req);

  // Default error
  let error = {
    message: err.message || 'Internal Server Error',
    status: err.status || 500
  };

  // Firebase errors
  if (err.code && err.code.startsWith('auth/')) {
    error.status = 401;
    error.message = 'Authentication failed';
  }

  // Validation errors
  if (err.isJoi) {
    error.status = 400;
    error.message = 'Validation error';
    error.details = err.details.map(detail => ({
      field: detail.path.join('.'),
      message: detail.message
    }));
  }

  // Rate limit errors
  if (err.status === 429) {
    error.message = 'Too many requests';
  }

  // Don't leak error details in production
  if (process.env.NODE_ENV === 'production' && error.status === 500) {
    error.message = 'Internal Server Error';
  }

  res.status(error.status).json({
    error: true,
    message: error.message,
    status: error.status,
    timestamp: new Date().toISOString(),
    ...(error.details && { details: error.details })
  });
};

module.exports = errorHandler;

import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export class ApiError extends Error {
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function globalErrorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return sendError(res, {
      statusCode: err.statusCode,
      message: err.message,
      errors: err.errors,
    });
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyPattern || {});
    return sendError(res, {
      statusCode: 409,
      message: `Duplicate value for ${fields.join(', ') || 'unique field'}.`,
    });
  }

  if (err?.name === 'ValidationError') {
    const errors = Object.values(err.errors || {}).map((item) => item.message);
    return sendError(res, {
      statusCode: 400,
      message: 'Database validation failed.',
      errors,
    });
  }

  if (err?.name === 'CastError') {
    return sendError(res, {
      statusCode: 400,
      message: 'Invalid identifier format.',
    });
  }

  if (err?.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE'
        ? 'Uploaded file exceeds maximum allowed size limit.'
        : err.message || 'Invalid file upload request.';
    return sendError(res, { statusCode: 400, message });
  }

  if (err?.message === 'Not allowed by CORS') {
    return sendError(res, { statusCode: 403, message: 'Origin not allowed by CORS policy.' });
  }

  if (!env.isTest) {
    console.error('[API Error]', err);
  }

  return sendError(res, {
    statusCode: err?.statusCode || 500,
    message: env.isProduction ? 'Internal server error.' : err?.message || 'Internal server error.',
  });
}


export function sendSuccess(res, { statusCode = 200, message = 'OK', data = null, meta, ...extra } = {}) {
  const payload = {
    success: true,
    message,
    data,
    ...(meta !== undefined ? { meta } : {}),
    ...extra,
  };
  return res.status(statusCode).json(payload);
}

export function sendError(res, { statusCode = 500, message = 'Internal server error', errors } = {}) {
  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
}


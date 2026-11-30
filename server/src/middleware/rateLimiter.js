import rateLimit from 'express-rate-limit';

export function createGlobalLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 400,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many requests from this IP. Please slow down and try again shortly.',
    },
  });
}

export function createLoginLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many login attempts. Please wait 15 minutes before retrying.',
    },
  });
}

export function createContactLimiter() {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 6,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      success: false,
      message: 'Too many contact submissions from this IP. Please try again later.',
    },
  });
}


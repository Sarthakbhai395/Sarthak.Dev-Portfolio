import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AdminSession } from '../models/AdminSession.js';
import { ApiError, asyncHandler } from './errorHandler.js';

export const authenticate = asyncHandler(async (req, _res, next) => {
  const token = req.cookies?.accessToken;
  if (!token) {
    throw new ApiError(401, 'Authentication required.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Invalid or expired authentication token.');
  }

  if (!decoded?.sub || !mongoose.Types.ObjectId.isValid(decoded.sub) || !decoded?.sid) {
    throw new ApiError(401, 'Invalid token payload.');
  }

  const [user, activeSession] = await Promise.all([
    User.findById(decoded.sub).select('-passwordHash'),
    AdminSession.findOne({
      sessionId: decoded.sid,
      userId: decoded.sub,
      revokedAt: null,
      expiresAt: { $gt: new Date() },
    }),
  ]);

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Account unavailable or inactive.');
  }

  if (!activeSession) {
    throw new ApiError(401, 'Session has been revoked or expired.');
  }

  req.user = user;
  req.sessionId = activeSession.sessionId;
  next();
});

export function requireAdmin(req, _res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Administrator authorization required.'));
  }
  return next();
}

export function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const val = req.params?.[paramName];
    if (!val || !mongoose.Types.ObjectId.isValid(val)) {
      return next(new ApiError(400, `Invalid ${paramName} identifier.`));
    }
    return next();
  };
}

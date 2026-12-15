import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { AdminSession } from '../models/AdminSession.js';
import { ApiError, asyncHandler } from './errorHandler.js';

export async function resolveAuthenticatedSession(token) {
  if (!token) {
    return { error: 'Authentication required.' };
  }

  let decoded;
  try {
    decoded = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return { error: 'Invalid or expired authentication token.' };
  }

  if (!decoded?.sub || !mongoose.Types.ObjectId.isValid(decoded.sub) || !decoded?.sid) {
    return { error: 'Invalid token payload.' };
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
    return { error: 'Account unavailable or inactive.' };
  }

  if (!activeSession) {
    return { error: 'Session has been revoked or expired.' };
  }

  return { user, sessionId: activeSession.sessionId };
}

export const authenticate = asyncHandler(async (req, _res, next) => {
  const result = await resolveAuthenticatedSession(req.cookies?.accessToken);
  if (result.error) {
    throw new ApiError(401, result.error);
  }

  req.user = result.user;
  req.sessionId = result.sessionId;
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

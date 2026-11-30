import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import { env, hasGoogleOAuthConfig } from '../config/env.js';
import { User } from '../models/User.js';
import { AdminSession } from '../models/AdminSession.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApiError } from '../middleware/errorHandler.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function hashClientIp(ip = '') {
  if (!ip) return '';
  return crypto.createHmac('sha256', env.jwtSecret).update(ip).digest('hex');
}

export async function recordAuditLog({
  actorEmail = 'anonymous',
  action,
  resourceType = 'auth',
  resourceId = '',
  status = 'success',
  detail = '',
  ipHash = '',
}) {
  try {
    await AuditLog.create({
      actorEmail,
      action,
      resourceType,
      resourceId,
      status,
      detail,
      ipHash,
    });
  } catch {
    // Audit write failures should not crash application responses
  }
}

export function signAccessToken(user, sessionId) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role, email: user.email, sid: sessionId },
    env.jwtSecret,
    { algorithm: 'HS256', expiresIn: env.jwtAccessExpiresIn }
  );
}

export function signRefreshToken(user, sessionId) {
  return jwt.sign(
    { sub: user._id.toString(), tokenType: 'refresh', sid: sessionId },
    env.jwtRefreshSecret,
    { algorithm: 'HS256', expiresIn: env.jwtRefreshExpiresIn }
  );
}

export function getAuthCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
    path: '/',
    maxAge: maxAgeMs,
  };
}

async function createUserSession(user, authMethod, meta = {}) {
  const sessionId = crypto.randomUUID();
  await AdminSession.create({
    userId: user._id,
    sessionId,
    authMethod,
    ipHash: hashClientIp(meta.ip),
    userAgent: String(meta.userAgent || '').slice(0, 280),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    lastActiveAt: new Date(),
  });

  return {
    sessionId,
    accessToken: signAccessToken(user, sessionId),
    refreshToken: signRefreshToken(user, sessionId),
  };
}

export async function loginAdminUser(email, password, meta = {}) {
  const normalizedEmail = email.toLowerCase();
  const ipHash = hashClientIp(meta.ip);
  const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

  if (!user || !user.isActive || user.role !== 'admin') {
    await recordAuditLog({
      actorEmail: normalizedEmail,
      action: 'auth.password.failed',
      status: 'failure',
      detail: 'Unknown or inactive admin email',
      ipHash,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (user.isLocked()) {
    await recordAuditLog({
      actorEmail: normalizedEmail,
      action: 'auth.password.locked',
      status: 'failure',
      detail: 'Login rejected due to temporary account lock',
      ipHash,
    });
    throw new ApiError(
      423,
      'Account temporarily locked due to repeated failed login attempts. Please try again later.'
    );
  }

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) {
    user.failedLoginAttempts += 1;
    if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
      user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
    }
    await user.save();
    await recordAuditLog({
      actorEmail: normalizedEmail,
      action: 'auth.password.failed',
      status: 'failure',
      detail: 'Invalid password attempt',
      ipHash,
    });
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.failedLoginAttempts = 0;
  user.lockUntil = null;
  user.lastLoginAt = new Date();
  await user.save();

  const { sessionId, accessToken, refreshToken } = await createUserSession(user, 'password', meta);

  await recordAuditLog({
    actorEmail: user.email,
    action: 'auth.password.login',
    resourceId: sessionId,
    status: 'success',
    detail: 'Admin signed in with email and password',
    ipHash,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
    },
  };
}

export async function verifyGoogleAdminLogin(idToken, meta = {}, verifierOverride = null) {
  const ipHash = hashClientIp(meta.ip);

  if (!hasGoogleOAuthConfig()) {
    throw new ApiError(
      503,
      'Google OAuth is not configured on the server. Set GOOGLE_CLIENT_ID and ADMIN_GOOGLE_EMAIL.'
    );
  }

  let payload;
  try {
    if (typeof verifierOverride === 'function') {
      payload = await verifierOverride(idToken);
    } else {
      const client = new OAuth2Client(env.google.clientId);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: env.google.clientId,
      });
      payload = ticket.getPayload();
    }
  } catch {
    await recordAuditLog({
      actorEmail: 'google-unknown',
      action: 'auth.google.invalid_token',
      status: 'failure',
      detail: 'Google ID token verification failed',
      ipHash,
    });
    throw new ApiError(401, 'Invalid or expired Google credential.');
  }

  const validIssuer =
    payload?.iss === 'accounts.google.com' || payload?.iss === 'https://accounts.google.com';
  const validAudience = payload?.aud === env.google.clientId;
  const notExpired = Boolean(payload?.exp && Number(payload.exp) * 1000 > Date.now());
  const emailVerified = payload?.email_verified === true;
  const googleEmail = String(payload?.email || '').trim().toLowerCase();

  if (!validIssuer || !validAudience || !notExpired || !emailVerified || !googleEmail) {
    await recordAuditLog({
      actorEmail: googleEmail || 'google-unknown',
      action: 'auth.google.claims_rejected',
      status: 'failure',
      detail: 'Google token failed issuer, audience, expiry, or email verification checks',
      ipHash,
    });
    throw new ApiError(401, 'Google account could not be verified.');
  }

  // Strictly enforce configured administrator Google allowlist
  if (googleEmail !== env.google.adminGoogleEmail) {
    await recordAuditLog({
      actorEmail: googleEmail,
      action: 'auth.google.unauthorized',
      status: 'failure',
      detail: 'Google account is not in the administrator allowlist',
      ipHash,
    });
    throw new ApiError(403, 'This Google account is not authorized for admin access.');
  }

  // Never auto-create admin accounts; require an existing active admin record
  const user = await User.findOne({
    email: { $in: [googleEmail, env.adminSeed.email] },
    role: 'admin',
    isActive: true,
  });

  if (!user) {
    await recordAuditLog({
      actorEmail: googleEmail,
      action: 'auth.google.no_admin_record',
      status: 'failure',
      detail: 'No active admin user exists for verified Google account',
      ipHash,
    });
    throw new ApiError(403, 'Administrator account is not provisioned.');
  }

  user.lastLoginAt = new Date();
  await user.save();

  const { sessionId, accessToken, refreshToken } = await createUserSession(user, 'google', meta);

  await recordAuditLog({
    actorEmail: googleEmail,
    action: 'auth.google.login',
    resourceId: sessionId,
    status: 'success',
    detail: 'Admin signed in via Google OAuth',
    ipHash,
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      lastLoginAt: user.lastLoginAt,
    },
  };
}

export async function rotateRefreshSession(refreshToken) {
  if (!refreshToken) {
    throw new ApiError(401, 'Refresh token missing.');
  }

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, env.jwtRefreshSecret, { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token.');
  }

  if (decoded?.tokenType !== 'refresh' || !decoded?.sub || !decoded?.sid) {
    throw new ApiError(401, 'Invalid refresh token payload.');
  }

  const session = await AdminSession.findOne({
    sessionId: decoded.sid,
    userId: decoded.sub,
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });

  if (!session) {
    throw new ApiError(401, 'Session revoked or expired.');
  }

  const user = await User.findById(decoded.sub);
  if (!user || !user.isActive || user.role !== 'admin') {
    throw new ApiError(401, 'Account unavailable.');
  }

  session.lastActiveAt = new Date();
  await session.save();

  return {
    accessToken: signAccessToken(user, session.sessionId),
    refreshToken: signRefreshToken(user, session.sessionId),
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function revokeSessionByToken(accessToken) {
  if (!accessToken) return;
  try {
    const decoded = jwt.verify(accessToken, env.jwtSecret, {
      algorithms: ['HS256'],
      ignoreExpiration: true,
    });
    if (decoded?.sid) {
      await AdminSession.updateOne(
        { sessionId: decoded.sid, revokedAt: null },
        { $set: { revokedAt: new Date() } }
      );
    }
  } catch {
    // Ignore malformed token on logout
  }
}

import { env } from '../config/env.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { resolveAuthenticatedSession } from '../middleware/auth.js';
import { issueCsrfToken } from '../middleware/security.js';
import {
  getAuthCookieOptions,
  hashClientIp,
  loginAdminUser,
  recordAuditLog,
  revokeSessionByToken,
  rotateRefreshSession,
  verifyGoogleAdminLogin,
} from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';

const ACCESS_MAX_AGE = 15 * 60 * 1000;
const REFRESH_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

export const getCsrf = asyncHandler(async (req, res) => {
  const csrfToken = issueCsrfToken(req, res);
  return sendSuccess(res, {
    message: 'CSRF token issued.',
    data: { csrfToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const session = await loginAdminUser(email, password, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  res.cookie('accessToken', session.accessToken, getAuthCookieOptions(ACCESS_MAX_AGE));
  res.cookie('refreshToken', session.refreshToken, getAuthCookieOptions(REFRESH_MAX_AGE));
  const csrfToken = issueCsrfToken(req, res);

  return sendSuccess(res, {
    message: 'Authenticated successfully.',
    data: { user: session.user, csrfToken },
  });
});

export const googleLogin = asyncHandler(async (req, res) => {
  const { credential } = req.body;
  const session = await verifyGoogleAdminLogin(credential, {
    ip: req.ip,
    userAgent: req.get('user-agent'),
  });

  res.cookie('accessToken', session.accessToken, getAuthCookieOptions(ACCESS_MAX_AGE));
  res.cookie('refreshToken', session.refreshToken, getAuthCookieOptions(REFRESH_MAX_AGE));
  const csrfToken = issueCsrfToken(req, res);

  return sendSuccess(res, {
    message: 'Authenticated via Google OAuth.',
    data: { user: session.user, csrfToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken;
  const session = await rotateRefreshSession(token);

  res.cookie('accessToken', session.accessToken, getAuthCookieOptions(ACCESS_MAX_AGE));
  res.cookie('refreshToken', session.refreshToken, getAuthCookieOptions(REFRESH_MAX_AGE));
  const csrfToken = issueCsrfToken(req, res);

  return sendSuccess(res, {
    message: 'Session refreshed.',
    data: { user: session.user, csrfToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await revokeSessionByToken(req.cookies?.accessToken);
  await recordAuditLog({
    actorEmail: req.user?.email || 'admin',
    action: 'auth.logout',
    status: 'success',
    detail: 'Admin session ended',
    ipHash: hashClientIp(req.ip),
  });

  const clearOptions = {
    httpOnly: true,
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
    path: '/',
  };

  res.clearCookie('accessToken', clearOptions);
  res.clearCookie('refreshToken', clearOptions);

  return sendSuccess(res, {
    message: 'Logged out successfully.',
    data: null,
  });
});

export const getSession = asyncHandler(async (req, res) => {
  const accessResult = await resolveAuthenticatedSession(req.cookies?.accessToken);
  if (accessResult.user) {
    return sendSuccess(res, {
      message: 'Session active.',
      data: {
        authenticated: true,
        user: {
          id: accessResult.user._id.toString(),
          name: accessResult.user.name,
          email: accessResult.user.email,
          role: accessResult.user.role,
          lastLoginAt: accessResult.user.lastLoginAt,
        },
        sessionId: accessResult.sessionId,
      },
    });
  }

  const refreshToken = req.cookies?.refreshToken;
  if (refreshToken) {
    try {
      const rotated = await rotateRefreshSession(refreshToken);
      res.cookie('accessToken', rotated.accessToken, getAuthCookieOptions(ACCESS_MAX_AGE));
      res.cookie('refreshToken', rotated.refreshToken, getAuthCookieOptions(REFRESH_MAX_AGE));
      issueCsrfToken(req, res);
      return sendSuccess(res, {
        message: 'Session active.',
        data: {
          authenticated: true,
          user: rotated.user,
        },
      });
    } catch {
      // Fall through to unauthenticated 200 status so login screen avoids console 401s
    }
  }

  return sendSuccess(res, {
    message: 'No active session.',
    data: { authenticated: false, user: null },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Current session user.',
    data: {
      user: {
        id: req.user._id.toString(),
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        lastLoginAt: req.user.lastLoginAt,
      },
      sessionId: req.sessionId,
    },
  });
});

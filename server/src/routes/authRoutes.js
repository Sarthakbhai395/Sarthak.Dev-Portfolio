import { Router } from 'express';
import { getCsrf, getMe, getSession, googleLogin, login, logout, refresh } from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { createLoginLimiter } from '../middleware/rateLimiter.js';
import { verifyCsrf } from '../middleware/security.js';
import { validateBody } from '../middleware/validate.js';
import { googleLoginSchema, loginSchema } from '../validators/schemas.js';

export function createAuthRouter() {
  const router = Router();
  const loginLimiter = createLoginLimiter();

  router.get('/csrf', getCsrf);
  router.post('/login', loginLimiter, validateBody(loginSchema), login);
  router.post('/google', loginLimiter, validateBody(googleLoginSchema), googleLogin);
  router.post('/refresh', verifyCsrf, refresh);
  router.post('/logout', verifyCsrf, logout);
  router.get('/session', getSession);
  router.get('/me', authenticate, getMe);

  return router;
}

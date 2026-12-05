import express from 'express';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import { sanitizeInputs } from './middleware/security.js';
import { createGlobalLimiter } from './middleware/rateLimiter.js';
import { globalErrorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createPublicRouter } from './routes/publicRoutes.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { getRobotsTxt, getSitemapXml } from './controllers/publicController.js';
import { UPLOADS_ROOT } from './services/storageService.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  const allowedOrigins = new Set([
    env.clientUrl,
    'http://localhost:5173',
    'http://127.0.0.1:5173',
  ]);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com'],
          objectSrc: ["'self'"],
          frameAncestors: ["'self'"],
        },
      },
    })
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'x-csrf-token'],
      exposedHeaders: ['x-csrf-token'],
    })
  );

  app.use(compression());
  app.use(express.json({ limit: '100kb' }));
  app.use(express.urlencoded({ extended: true, limit: '100kb' }));
  app.use(cookieParser());
  app.use(sanitizeInputs);

  if (!env.isTest) {
    app.use(morgan(env.isProduction ? 'combined' : 'dev'));
  }

  app.use('/api/v1', createGlobalLimiter());

  // Serve locally stored uploaded media and PDFs safely
  app.use(
    '/uploads',
    (req, res, next) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      if (req.path.toLowerCase().endsWith('.pdf')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
      next();
    },
    express.static(UPLOADS_ROOT)
  );

  // SEO discovery endpoints
  app.get('/sitemap.xml', getSitemapXml);
  app.get('/robots.txt', getRobotsTxt);

  // Versioned API v1
  app.use('/api/v1/auth', createAuthRouter());
  app.use('/api/v1', createPublicRouter());
  app.use('/api/v1/admin', createAdminRouter());

  app.use(notFoundHandler);
  app.use(globalErrorHandler);

  return app;
}


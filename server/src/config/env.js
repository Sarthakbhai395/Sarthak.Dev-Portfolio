import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';
const isTest = nodeEnv === 'test';

function requireSecret(name, devFallback) {
  const value = process.env[name];
  if (value && value.trim().length >= 16) {
    return value.trim();
  }
  if (isProduction) {
    throw new Error(`Missing or weak required environment variable: ${name}`);
  }
  return devFallback;
}

const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : '';

export const env = {
  nodeEnv,
  isProduction,
  isTest,
  isVercel: process.env.VERCEL === '1' || process.env.VERCEL === 'true',
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || vercelUrl || 'http://localhost:5173',
  serverUrl: process.env.SERVER_URL || vercelUrl || 'http://localhost:5000',
  mongodbUri:
    process.env.MONGODB_URI ||
    (isTest
      ? 'mongodb://127.0.0.1:27017/sarthak_portfolio_test'
      : 'mongodb://127.0.0.1:27017/sarthak_portfolio'),
  jwtSecret: requireSecret('JWT_SECRET', 'dev_only_jwt_access_secret_do_not_use_in_prod_9182'),
  jwtRefreshSecret: requireSecret(
    'JWT_REFRESH_SECRET',
    'dev_only_jwt_refresh_secret_do_not_use_in_prod_3746'
  ),
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  cookieSameSite:
    process.env.COOKIE_SAME_SITE ||
    (process.env.VERCEL ? 'lax' : isProduction ? 'none' : 'lax'),
  cookieSecure:
    process.env.COOKIE_SECURE !== undefined
      ? process.env.COOKIE_SECURE === 'true'
      : isProduction,
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || '',
    adminGoogleEmail: (
      process.env.ADMIN_GOOGLE_EMAIL ||
      process.env.ADMIN_EMAIL ||
      'sarthakbhatnagar2005@gmail.com'
    )
      .trim()
      .toLowerCase(),
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  email: {
    providerApiKey: process.env.EMAIL_PROVIDER_API_KEY || '',
    from: process.env.EMAIL_FROM || 'portfolio@localhost.dev',
    to: process.env.EMAIL_TO || process.env.ADMIN_EMAIL || 'sarthakbhatnagar2005@gmail.com',
    smtpHost: process.env.SMTP_HOST || '',
    smtpPort: Number(process.env.SMTP_PORT) || 587,
    smtpUser: process.env.SMTP_USER || '',
    smtpPass: process.env.SMTP_PASS || '',
  },
  adminSeed: {
    name: process.env.ADMIN_NAME || 'Sarthak Bhatnagar',
    email: (process.env.ADMIN_EMAIL || 'sarthakbhatnagar2005@gmail.com').trim().toLowerCase(),
    password: process.env.ADMIN_INITIAL_PASSWORD || '',
  },
};

export function hasCloudinaryConfig() {
  return Boolean(
    env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret
  );
}

export function hasGoogleOAuthConfig() {
  return Boolean(env.google.clientId && env.google.adminGoogleEmail);
}

import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { ApiError } from './errorHandler.js';

export function sanitizeStringValue(value) {
  if (typeof value !== 'string') return value;
  return value
    .replace(/\0/g, '')
    .replace(/<\s*script[^>]*>[\s\S]*?<\s*\/\s*script\s*>/gi, '')
    .replace(/<\s*iframe[^>]*>[\s\S]*?<\s*\/\s*iframe\s*>/gi, '')
    .replace(/<\s*\/?\s*(script|iframe|object|embed|svg|math)[^>]*>/gi, '')
    .replace(/\bon\w+\s*=\s*(['"]).*?\1/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '');
}

function sanitizeNode(node, depth = 0) {
  if (depth > 10 || node === null || node === undefined) return node;
  if (typeof node === 'string') return sanitizeStringValue(node);
  if (Array.isArray(node)) return node.map((item) => sanitizeNode(item, depth + 1));
  if (typeof node === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(node)) {
      // Prevent NoSQL operator injection and prototype pollution keys
      if (
        key.startsWith('$') ||
        key.includes('.') ||
        key === '__proto__' ||
        key === 'constructor' ||
        key === 'prototype'
      ) {
        continue;
      }
      clean[key] = sanitizeNode(val, depth + 1);
    }
    return clean;
  }
  return node;
}

export function sanitizeInputs(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = sanitizeNode(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    req.query = sanitizeNode(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    req.params = sanitizeNode(req.params);
  }
  next();
}

export function getCsrfCookieOptions() {
  return {
    httpOnly: false,
    sameSite: env.cookieSameSite,
    secure: env.cookieSecure,
    path: '/',
    maxAge: 24 * 60 * 60 * 1000,
  };
}

export function issueCsrfToken(req, res) {
  const existing = req.cookies?.['XSRF-TOKEN'];
  const token =
    typeof existing === 'string' && existing.length >= 32
      ? existing
      : crypto.randomBytes(32).toString('hex');
  res.cookie('XSRF-TOKEN', token, getCsrfCookieOptions());
  res.setHeader('x-csrf-token', token);
  return token;
}

export function verifyCsrf(req, _res, next) {
  const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);
  if (safeMethods.has(req.method)) return next();

  const cookieToken = req.cookies?.['XSRF-TOKEN'];
  const headerToken = req.headers['x-csrf-token'];

  if (
    typeof cookieToken !== 'string' ||
    typeof headerToken !== 'string' ||
    cookieToken.length < 32 ||
    cookieToken.length !== headerToken.length
  ) {
    return next(new ApiError(403, 'Invalid or missing CSRF token.'));
  }

  const a = Buffer.from(cookieToken);
  const b = Buffer.from(headerToken);
  if (!crypto.timingSafeEqual(a, b)) {
    return next(new ApiError(403, 'CSRF token verification failed.'));
  }

  return next();
}


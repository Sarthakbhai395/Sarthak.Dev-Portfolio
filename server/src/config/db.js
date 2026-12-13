import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

let connectingPromise = null;

function extractSrvHost(uri) {
  const withoutScheme = uri.slice('mongodb+srv://'.length);
  const atIndex = withoutScheme.lastIndexOf('@');
  const hostPart = atIndex >= 0 ? withoutScheme.slice(atIndex + 1) : withoutScheme;
  return hostPart.split(/[/?]/)[0].trim();
}

async function ensureSrvDnsIfNeeded(uri) {
  if (typeof uri !== 'string' || !uri.startsWith('mongodb+srv://')) return;
  try {
    const host = extractSrvHost(uri);
    if (host) {
      await dns.promises.resolveSrv(`_mongodb._tcp.${host}`);
    }
  } catch {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
}

function isNonRetryableAuthError(error) {
  const msg = String(error?.message || '').toLowerCase();
  return (
    error?.code === 8000 ||
    error?.codeName === 'AtlasError' ||
    msg.includes('bad auth') ||
    msg.includes('authentication failed')
  );
}

export async function connectDatabase(uri = env.mongodbUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectingPromise) {
    return connectingPromise;
  }

  const maxAttempts = env.isTest ? 1 : 3;

  connectingPromise = (async () => {
    let lastError;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      try {
        await ensureSrvDnsIfNeeded(uri);
        await mongoose.connect(uri, {
          autoIndex: true,
          family: 4,
          maxPoolSize: 10,
          serverSelectionTimeoutMS: 15000,
          connectTimeoutMS: 15000,
          socketTimeoutMS: 45000,
        });
        return mongoose.connection;
      } catch (error) {
        lastError = error;
        if (isNonRetryableAuthError(error) || attempt === maxAttempts) {
          break;
        }
        const delayMs = attempt * 1500;
        console.warn(
          `[Database] Connection attempt ${attempt}/${maxAttempts} failed (${error.name}). Retrying in ${delayMs}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
    throw lastError;
  })();

  try {
    return await connectingPromise;
  } finally {
    connectingPromise = null;
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

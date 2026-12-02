import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env.js';

mongoose.set('strictQuery', true);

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

export async function connectDatabase(uri = env.mongodbUri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  await ensureSrvDnsIfNeeded(uri);
  await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 12000,
  });
  return mongoose.connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

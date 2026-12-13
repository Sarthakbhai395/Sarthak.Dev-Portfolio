import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { createApp } from './app.js';

const __filename = fileURLToPath(import.meta.url);
const app = createApp();

export async function startServer() {
  await connectDatabase(env.mongodbUri);

  const server = app.listen(env.port, () => {
    console.log(`[Server] Running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  const shutdown = async (signal) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

const isDirectExecution =
  Boolean(process.argv[1]) && path.resolve(process.argv[1]) === __filename;

if (!env.isVercel && !env.isTest && isDirectExecution) {
  startServer().catch((error) => {
    console.error('[Server] Startup failed:', error);
    process.exit(1);
  });
}

export default app;

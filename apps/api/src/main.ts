import { app } from './app.js';
import { env } from './config/env.js';
import { database } from './database/pool.js';

const server = app.listen(env.PORT, '0.0.0.0', () => console.log(`Daily Bread API listening on ${env.PORT}`));

function shutdown(signal: string) {
  console.log(`${signal} received, shutting down.`);
  // Finish in-flight requests, but never hang longer than 10 seconds.
  setTimeout(() => process.exit(1), 10_000).unref();
  server.close(async () => {
    await database.end();
    process.exit(0);
  });
}

process.once('SIGTERM', shutdown);
process.once('SIGINT', shutdown);

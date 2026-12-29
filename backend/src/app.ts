import Fastify, { type FastifyInstance } from 'fastify';
import { loadEnvironmentConfig, type AppConfig } from './config/env.js';
import { createDatabasePool, type DatabasePool } from './db/pool.js';
import { registerErrorHandlers } from './plugins/errorHandler.js';
import { registerSecurityPlugins } from './plugins/security.js';
import { registerApiRoutes } from './routes/index.js';

export interface BuildAppOptions {
  configOverrides?: Partial<Record<string, string | undefined>>;
  logger?: boolean;
}

export interface BuiltApp {
  app: FastifyInstance;
  pool: DatabasePool;
  config: AppConfig;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<BuiltApp> {
  const config = loadEnvironmentConfig(options.configOverrides);
  const pool = createDatabasePool(config);

  const app = Fastify({
    logger: options.logger ?? config.nodeEnv !== 'test',
    bodyLimit: 1024 * 1024,
  });

  app.addHook('onClose', async () => {
    await pool.end();
  });

  await registerSecurityPlugins(app, config);
  registerErrorHandlers(app);
  await registerApiRoutes(app, pool, config);

  await app.ready();

  return { app, pool, config };
}

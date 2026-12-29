import Fastify, { type FastifyInstance } from 'fastify';
import { loadEnvironmentConfig, type AppConfig } from './config/env.js';
import { createDatabasePool, type DatabasePool } from './db/pool.js';
import { registerErrorHandlers } from './plugins/errorHandler.js';
import { registerSecurityPlugins } from './plugins/security.js';
import { registerApiRoutes } from './routes/index.js';
import {
  createAiProviderClient,
  type AiProviderClient,
} from './services/ai/aiProviderClient.js';
import { createAiService, type AiService } from './services/ai/aiService.js';

export interface BuildAppOptions {
  configOverrides?: Partial<Record<string, string | undefined>>;
  logger?: boolean;
  aiProviderClient?: AiProviderClient;
}

export interface BuiltApp {
  app: FastifyInstance;
  pool: DatabasePool;
  config: AppConfig;
  aiService: AiService;
}

export async function buildApp(options: BuildAppOptions = {}): Promise<BuiltApp> {
  const config = loadEnvironmentConfig(options.configOverrides);
  const pool = createDatabasePool(config);
  const aiProviderClient = options.aiProviderClient ?? createAiProviderClient(config);
  const aiService = createAiService(pool, config, aiProviderClient);

  const app = Fastify({
    logger: options.logger ?? config.nodeEnv !== 'test',
    bodyLimit: 1024 * 1024,
  });

  app.addHook('onClose', async () => {
    await aiService.waitForPendingClassifications();
    await pool.end();
  });

  await registerSecurityPlugins(app, config);
  registerErrorHandlers(app);
  await registerApiRoutes(app, pool, config, aiService);

  await app.ready();

  return { app, pool, config, aiService };
}

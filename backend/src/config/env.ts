import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const currentDirectory = path.dirname(fileURLToPath(import.meta.url));
const backendRootDirectory = path.resolve(currentDirectory, '..', '..');
const projectRootDirectory = path.resolve(backendRootDirectory, '..');

let environmentLoaded = false;

function ensureDotenvLoaded(): void {
  if (environmentLoaded) {
    return;
  }
  // Load backend-specific .env first, then repository root .env without overwriting existing process env vars.
  dotenv.config({ path: path.join(backendRootDirectory, '.env'), override: false });
  dotenv.config({ path: path.join(projectRootDirectory, '.env'), override: false });
  environmentLoaded = true;
}

const booleanFromStringSchema = z
  .enum(['true', 'false', '1', '0'])
  .transform((value) => value === 'true' || value === '1');

const rawEnvironmentSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().trim().min(1).default('127.0.0.1'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  DATABASE_URL: z.string().trim().optional(),
  PGHOST: z.string().trim().min(1).default('localhost'),
  PGPORT: z.coerce.number().int().min(1).max(65535).default(5432),
  PGUSER: z.string().trim().min(1).default('postgres'),
  PGPASSWORD: z.string().optional(),
  PGDATABASE: z.string().trim().min(1).default('smartsupport'),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters long.'),
  JWT_EXPIRES_IN: z
    .string()
    .trim()
    .regex(/^\d+[smhd]$/, 'JWT_EXPIRES_IN must match <number><s|m|h|d> (e.g. 8h).')
    .default('8h'),
  COOKIE_SECURE: booleanFromStringSchema.optional(),
  CORS_ORIGIN: z.string().trim().min(1).default('http://localhost:5173'),
  RATE_LIMIT_GLOBAL_MAX: z.coerce.number().int().positive().default(200),
  RATE_LIMIT_GLOBAL_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_LOGIN_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_LOGIN_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  AI_PROVIDER: z.string().trim().min(1).default('mock'),
  AI_TIMEOUT_MS: z.coerce.number().int().min(1000).max(120000).default(30000),
  AI_API_KEY: z.string().optional(),
  AI_BASE_URL: z.string().trim().optional(),
  AI_MODEL: z.string().trim().optional(),
});

export interface AppConfig {
  nodeEnv: 'development' | 'test' | 'production';
  host: string;
  port: number;
  database: {
    connectionString?: string;
    host: string;
    port: number;
    user: string;
    password?: string;
    database: string;
  };
  jwtSecret: string;
  jwtExpiresIn: string;
  cookieSecure: boolean;
  corsOrigins: string[];
  rateLimit: {
    globalMax: number;
    globalWindowMs: number;
    loginMax: number;
    loginWindowMs: number;
  };
  ai: {
    provider: string;
    timeoutMs: number;
    apiKey?: string;
    baseUrl?: string;
    model?: string;
  };
}

export function loadEnvironmentConfig(
  overrides: Partial<Record<string, string | undefined>> = {}
): AppConfig {
  ensureDotenvLoaded();

  const mergedEnvironment: Record<string, string | undefined> = {
    ...process.env,
    ...overrides,
  };

  const parsed = rawEnvironmentSchema.parse(mergedEnvironment);

  const corsOrigins = parsed.CORS_ORIGIN.split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  const hasDatabaseUrl = Boolean(parsed.DATABASE_URL && parsed.DATABASE_URL.length > 0);

  if (!hasDatabaseUrl && parsed.PGPASSWORD === undefined) {
    throw new Error('Database configuration missing: set DATABASE_URL or PGPASSWORD.');
  }

  return {
    nodeEnv: parsed.NODE_ENV,
    host: parsed.HOST,
    port: parsed.PORT,
    database: {
      connectionString: hasDatabaseUrl ? parsed.DATABASE_URL : undefined,
      host: parsed.PGHOST,
      port: parsed.PGPORT,
      user: parsed.PGUSER,
      password: parsed.PGPASSWORD,
      database: parsed.PGDATABASE,
    },
    jwtSecret: parsed.JWT_SECRET,
    jwtExpiresIn: parsed.JWT_EXPIRES_IN,
    cookieSecure: parsed.COOKIE_SECURE ?? parsed.NODE_ENV === 'production',
    corsOrigins,
    rateLimit: {
      globalMax: parsed.RATE_LIMIT_GLOBAL_MAX,
      globalWindowMs: parsed.RATE_LIMIT_GLOBAL_WINDOW_MS,
      loginMax: parsed.RATE_LIMIT_LOGIN_MAX,
      loginWindowMs: parsed.RATE_LIMIT_LOGIN_WINDOW_MS,
    },
    ai: {
      provider: parsed.AI_PROVIDER,
      timeoutMs: parsed.AI_TIMEOUT_MS,
      apiKey: parsed.AI_API_KEY && parsed.AI_API_KEY.length > 0 ? parsed.AI_API_KEY : undefined,
      baseUrl: parsed.AI_BASE_URL && parsed.AI_BASE_URL.length > 0 ? parsed.AI_BASE_URL : undefined,
      model: parsed.AI_MODEL && parsed.AI_MODEL.length > 0 ? parsed.AI_MODEL : undefined,
    },
  };
}

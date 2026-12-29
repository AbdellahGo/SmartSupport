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

export const aiProviderSchema = z.enum(['mock', 'local', 'openrouter', 'google']);
export type AiProviderName = z.infer<typeof aiProviderSchema>;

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
  RATE_LIMIT_REGISTER_MAX: z.coerce.number().int().positive().default(10),
  RATE_LIMIT_REGISTER_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  RATE_LIMIT_AI_MAX: z.coerce.number().int().positive().default(15),
  RATE_LIMIT_AI_WINDOW_MS: z.coerce.number().int().positive().default(60000),
  AI_PROVIDER: aiProviderSchema.default('mock'),
  AI_TIMEOUT_MS: z.coerce.number().int().min(50).max(120000).default(30000),
  LOCAL_AI_BASE_URL: z
    .string()
    .trim()
    .url('LOCAL_AI_BASE_URL must be a valid URL.')
    .default('http://127.0.0.1:10100/inference/v1'),
  LOCAL_AI_MODEL: z
    .string()
    .trim()
    .min(1)
    .default(
      'hf:magnitudedev/Muse-Glimmer-1.5-30B-GGUF/IQ3_XXS/Muse-Glimmer-1.5-30B-IQ3_XXS.gguf'
    ),
  OPENROUTER_BASE_URL: z
    .string()
    .trim()
    .url('OPENROUTER_BASE_URL must be a valid URL.')
    .default('https://openrouter.ai/api/v1'),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().trim().optional(),
  GOOGLE_AI_API_KEY: z.string().optional(),
  GOOGLE_AI_MODEL: z.string().trim().optional(),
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
    registerMax: number;
    registerWindowMs: number;
    aiMax: number;
    aiWindowMs: number;
  };
  ai: {
    provider: AiProviderName;
    timeoutMs: number;
    local: {
      baseUrl: string;
      model: string;
    };
    openrouter: {
      baseUrl: string;
      apiKey?: string;
      model?: string;
    };
    google: {
      apiKey?: string;
      model?: string;
    };
  };
}

function normalizeOptionalSecret(rawValue: string | undefined): string | undefined {
  if (!rawValue) {
    return undefined;
  }
  const trimmed = rawValue.trim();
  return trimmed.length > 0 ? trimmed : undefined;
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
      registerMax: parsed.RATE_LIMIT_REGISTER_MAX,
      registerWindowMs: parsed.RATE_LIMIT_REGISTER_WINDOW_MS,
      aiMax: parsed.RATE_LIMIT_AI_MAX,
      aiWindowMs: parsed.RATE_LIMIT_AI_WINDOW_MS,
    },
    ai: {
      provider: parsed.AI_PROVIDER,
      timeoutMs: parsed.AI_TIMEOUT_MS,
      local: {
        baseUrl: parsed.LOCAL_AI_BASE_URL.replace(/\/+$/, ''),
        model: parsed.LOCAL_AI_MODEL,
      },
      openrouter: {
        baseUrl: parsed.OPENROUTER_BASE_URL.replace(/\/+$/, ''),
        apiKey: normalizeOptionalSecret(parsed.OPENROUTER_API_KEY),
        model: normalizeOptionalSecret(parsed.OPENROUTER_MODEL),
      },
      google: {
        apiKey: normalizeOptionalSecret(parsed.GOOGLE_AI_API_KEY),
        model: normalizeOptionalSecret(parsed.GOOGLE_AI_MODEL),
      },
    },
  };
}

import pg from 'pg';
import type { AppConfig } from '../config/env.js';

const { Pool } = pg;

export type DatabasePool = pg.Pool;
export type DatabaseClient = pg.PoolClient;

export function createDatabasePool(config: AppConfig): DatabasePool {
  const poolConfig: pg.PoolConfig = config.database.connectionString
    ? { connectionString: config.database.connectionString }
    : {
        host: config.database.host,
        port: config.database.port,
        user: config.database.user,
        password: config.database.password,
        database: config.database.database,
      };

  return new Pool({
    ...poolConfig,
    max: 15,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 5000,
  });
}

export async function checkDatabaseHealth(pool: DatabasePool): Promise<boolean> {
  try {
    const result = await pool.query('SELECT 1 AS alive');
    return result.rowCount === 1;
  } catch {
    return false;
  }
}

export async function withTransaction<ResultType>(
  pool: DatabasePool,
  callback: (client: DatabaseClient) => Promise<ResultType>
): Promise<ResultType> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

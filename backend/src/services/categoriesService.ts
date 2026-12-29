import type { DatabasePool } from '../db/pool.js';
import { findAllCategories } from '../repositories/categoriesRepository.js';
import type { CategoryRecord } from '../types/domain.js';

export async function listCategories(pool: DatabasePool): Promise<CategoryRecord[]> {
  return findAllCategories(pool);
}

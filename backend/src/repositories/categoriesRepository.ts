import type { DatabasePool } from '../db/pool.js';
import type { CategoryRecord } from '../types/domain.js';

export async function findAllCategories(pool: DatabasePool): Promise<CategoryRecord[]> {
  const result = await pool.query<CategoryRecord>(
    `SELECT id_categorie, libelle
     FROM categorie
     ORDER BY id_categorie ASC`
  );

  return result.rows;
}

export async function findCategoryById(
  pool: DatabasePool,
  categoryId: number
): Promise<CategoryRecord | null> {
  const result = await pool.query<CategoryRecord>(
    `SELECT id_categorie, libelle
     FROM categorie
     WHERE id_categorie = $1
     LIMIT 1`,
    [categoryId]
  );

  return result.rows[0] ?? null;
}

export async function findCategoryByLabel(
  pool: DatabasePool,
  label: string
): Promise<CategoryRecord | null> {
  const result = await pool.query<CategoryRecord>(
    `SELECT id_categorie, libelle
     FROM categorie
     WHERE libelle = $1
     LIMIT 1`,
    [label]
  );

  return result.rows[0] ?? null;
}

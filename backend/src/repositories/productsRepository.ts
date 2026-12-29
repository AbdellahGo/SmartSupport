import type { DatabasePool } from '../db/pool.js';
import type { ProductRecord } from '../types/domain.js';

export async function findAllProducts(pool: DatabasePool): Promise<ProductRecord[]> {
  // Ordering preserves NULL version first so '1.0', '1.0.0' and unversioned products remain clearly distinguishable.
  const result = await pool.query<ProductRecord>(
    `SELECT id_produit, nom, description, version
     FROM produit
     ORDER BY nom ASC, version ASC NULLS FIRST, id_produit ASC`
  );

  return result.rows;
}

export async function findProductById(
  pool: DatabasePool,
  productId: number
): Promise<ProductRecord | null> {
  const result = await pool.query<ProductRecord>(
    `SELECT id_produit, nom, description, version
     FROM produit
     WHERE id_produit = $1
     LIMIT 1`,
    [productId]
  );

  return result.rows[0] ?? null;
}

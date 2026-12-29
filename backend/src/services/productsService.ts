import type { DatabasePool } from '../db/pool.js';
import {
  findAllProducts,
  findProductById,
} from '../repositories/productsRepository.js';
import type { ProductRecord } from '../types/domain.js';
import { createNotFoundError } from '../utils/errors.js';

export async function listProducts(pool: DatabasePool): Promise<ProductRecord[]> {
  return findAllProducts(pool);
}

export async function getProductById(
  pool: DatabasePool,
  productId: number
): Promise<ProductRecord> {
  const product = await findProductById(pool, productId);
  if (!product) {
    throw createNotFoundError('PRODUCT_NOT_FOUND', 'Ce produit est introuvable.');
  }
  return product;
}

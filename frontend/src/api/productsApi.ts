import { apiRequest } from './apiClient';
import type { ApiSuccessResponse, ProductRecord } from '../types/api';

export async function listProducts(): Promise<ProductRecord[]> {
  const response = await apiRequest<ApiSuccessResponse<ProductRecord[]>>(
    '/api/products'
  );
  return response.data;
}

export async function getProductById(productId: number): Promise<ProductRecord> {
  const response = await apiRequest<ApiSuccessResponse<ProductRecord>>(
    `/api/products/${productId}`
  );
  return response.data;
}

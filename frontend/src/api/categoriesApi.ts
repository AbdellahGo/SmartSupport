import { apiRequest } from './apiClient';
import type { ApiSuccessResponse, CategoryRecord } from '../types/api';

export async function listCategories(): Promise<CategoryRecord[]> {
  const response = await apiRequest<ApiSuccessResponse<CategoryRecord[]>>(
    '/api/categories'
  );
  return response.data;
}

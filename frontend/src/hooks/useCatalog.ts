import { useQuery } from '@tanstack/react-query';
import { listCategories } from '../api/categoriesApi';
import { listProducts } from '../api/productsApi';
import { queryKeys } from './queryKeys';

const CATALOG_STALE_TIME_MS = 5 * 60 * 1000;

export function useProducts() {
  return useQuery({
    queryKey: queryKeys.products.all,
    queryFn: listProducts,
    staleTime: CATALOG_STALE_TIME_MS,
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: listCategories,
    staleTime: CATALOG_STALE_TIME_MS,
  });
}

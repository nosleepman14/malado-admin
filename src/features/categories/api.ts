import { apiClient } from '@/lib/api-client';
import type { Category, CategoryPayload } from './types';

export const categoriesApi = {
  listAdmin: () => apiClient.get<Category[]>('/categories/admin/all'),
  create: (payload: CategoryPayload) =>
    apiClient.post<Category, CategoryPayload>('/categories', payload),
  update: (id: string, payload: Partial<CategoryPayload>) =>
    apiClient.patch<Category, Partial<CategoryPayload>>(
      `/categories/${id}`,
      payload,
    ),
  remove: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/categories/${id}`),
};

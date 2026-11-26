import { apiClient } from '@/lib/api-client';
import type {
  AdminProduct,
  NotifyWaitlistResult,
  PaginatedProductsResponse,
  ProductPayload,
  ProductQueryParams,
  WaitlistEntry,
} from './types';

export const productsApi = {
  listAdmin: (params: ProductQueryParams) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') clean[k] = v;
    }
    return apiClient.get<PaginatedProductsResponse>('/products/admin/list', {
      params: clean,
    });
  },
  getAdminOne: (id: string) =>
    apiClient.get<AdminProduct>(`/products/admin/${id}`),
  create: (payload: ProductPayload) =>
    apiClient.post<AdminProduct, ProductPayload>('/products', payload),
  update: (id: string, payload: Partial<ProductPayload>) =>
    apiClient.patch<AdminProduct, Partial<ProductPayload>>(
      `/products/${id}`,
      payload,
    ),
  toggleAvailability: (id: string, estDisponible: boolean) =>
    apiClient.patch<
      {
        id: string;
        nom: string;
        slug: string;
        estDisponible: boolean;
        pendingWaitlistCount: number;
        waitlistRelance?: NotifyWaitlistResult;
      },
      { estDisponible: boolean }
    >(`/products/${id}/availability`, { estDisponible }),
  remove: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/products/${id}`),
  listWaitlist: (id: string) =>
    apiClient.get<WaitlistEntry[]>(`/products/${id}/waitlist`),
  notifyWaitlist: (id: string) =>
    apiClient.post<NotifyWaitlistResult>(`/products/${id}/waitlist/notify`),
};

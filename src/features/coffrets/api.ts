import { apiClient } from '@/lib/api-client';
import type { AdminCoffret, CoffretPayload } from './types';

export const coffretsApi = {
  listAdmin: () => apiClient.get<AdminCoffret[]>('/coffrets/admin/list'),
  create: (payload: CoffretPayload) =>
    apiClient.post<AdminCoffret, CoffretPayload>('/coffrets', payload),
  update: (id: string, payload: Partial<CoffretPayload>) =>
    apiClient.patch<AdminCoffret, Partial<CoffretPayload>>(
      `/coffrets/${id}`,
      payload,
    ),
  toggleAvailability: (id: string, estDisponible: boolean) =>
    apiClient.patch<
      { id: string; nom: string; estDisponible: boolean },
      { estDisponible: boolean }
    >(`/coffrets/${id}/availability`, { estDisponible }),
  remove: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/coffrets/${id}`),
};

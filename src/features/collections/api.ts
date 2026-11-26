import { apiClient } from '@/lib/api-client';
import type { Collection, CollectionPayload } from './types';

export const collectionsApi = {
  listAdmin: () => apiClient.get<Collection[]>('/collections/admin/all'),
  create: (payload: CollectionPayload) =>
    apiClient.post<Collection, CollectionPayload>('/collections', payload),
  update: (id: string, payload: Partial<CollectionPayload>) =>
    apiClient.patch<Collection, Partial<CollectionPayload>>(
      `/collections/${id}`,
      payload,
    ),
  remove: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/collections/${id}`),
};

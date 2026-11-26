import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { collectionsApi } from './api';
import type { CollectionPayload } from './types';

export function useCollectionsQuery() {
  return useQuery({
    queryKey: queryKeys.collections.admin,
    queryFn: collectionsApi.listAdmin,
  });
}

export function useCreateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CollectionPayload) => collectionsApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.collections.all });
      toast.success(`Collection « ${created.nom} » créée`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CollectionPayload>;
    }) => collectionsApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.collections.all });
      toast.success(`Collection « ${updated.nom} » mise à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteCollection() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => collectionsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.collections.all });
      toast.success('Collection supprimée');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

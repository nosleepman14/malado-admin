import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { categoriesApi } from './api';
import type { CategoryPayload } from './types';

export function useCategoriesQuery() {
  return useQuery({
    queryKey: queryKeys.categories.admin,
    queryFn: categoriesApi.listAdmin,
  });
}

export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CategoryPayload) => categoriesApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success(`Catégorie « ${created.nom} » créée`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CategoryPayload>;
    }) => categoriesApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success(`Catégorie « ${updated.nom} » mise à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => categoriesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.categories.all });
      toast.success('Catégorie supprimée');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

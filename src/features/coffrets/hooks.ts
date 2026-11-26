import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { coffretsApi } from './api';
import type { CoffretPayload } from './types';

export function useCoffretsQuery() {
  return useQuery({
    queryKey: queryKeys.coffrets.adminList,
    queryFn: coffretsApi.listAdmin,
  });
}

export function useCreateCoffret() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CoffretPayload) => coffretsApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(`Coffret « ${created.nom} » créé`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateCoffret() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<CoffretPayload>;
    }) => coffretsApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(`Coffret « ${updated.nom} » mis à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useToggleCoffretAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      estDisponible,
    }: {
      id: string;
      estDisponible: boolean;
    }) => coffretsApi.toggleAvailability(id, estDisponible),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(
        `Coffret « ${res.nom} » marqué ${res.estDisponible ? 'disponible' : 'indisponible'}`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteCoffret() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => coffretsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success('Coffret supprimé');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

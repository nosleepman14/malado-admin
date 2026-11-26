import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { productsApi } from './api';
import type { ProductPayload, ProductQueryParams } from './types';

export function useProductsQuery(params: ProductQueryParams) {
  return useQuery({
    queryKey: queryKeys.products.adminList(params as Record<string, unknown>),
    queryFn: () => productsApi.listAdmin(params),
  });
}

export function useProductWaitlistQuery(productId: string | null) {
  return useQuery({
    queryKey: queryKeys.products.waitlist(productId ?? ''),
    enabled: Boolean(productId),
    queryFn: () => productsApi.listWaitlist(productId!),
  });
}

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ProductPayload) => productsApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      toast.success(`Produit « ${created.nom} » ajouté`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ProductPayload>;
    }) => productsApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(`Produit « ${updated.nom} » mis à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useToggleProductAvailability() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      estDisponible,
    }: {
      id: string;
      estDisponible: boolean;
    }) => productsApi.toggleAvailability(id, estDisponible),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      qc.invalidateQueries({ queryKey: queryKeys.analytics.all });
      if (res.waitlistRelance && res.waitlistRelance.notifiedCount > 0) {
        toast.success(
          `« ${res.nom} » disponible — ${res.waitlistRelance.notifiedCount} client(s) en attente relancé(s) automatiquement`,
        );
      } else if (res.estDisponible && res.pendingWaitlistCount > 0) {
        toast.info(
          `« ${res.nom} » disponible — ${res.pendingWaitlistCount} client(s) en attente à relancer`,
        );
      } else {
        toast.success(
          `« ${res.nom} » marqué ${res.estDisponible ? 'disponible' : 'indisponible'}`,
        );
      }
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useNotifyProductWaitlist() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (productId: string) => productsApi.notifyWaitlist(productId),
    onSuccess: (res, productId) => {
      qc.invalidateQueries({ queryKey: queryKeys.products.waitlist(productId) });
      qc.invalidateQueries({ queryKey: queryKeys.analytics.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      if (res.notifiedCount === 0) {
        toast.info('Aucun contact en attente à relancer.');
      } else {
        toast.success(
          `${res.notifiedCount} contact(s) relancé(s) (${res.emailSentCount} e-mail(s), ${res.smsSentCount} SMS)`,
        );
      }
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => productsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      toast.success('Produit supprimé');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

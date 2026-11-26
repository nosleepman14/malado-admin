import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { promoCodesApi, promotionsApi } from './api';
import type {
  PromoCodePayload,
  PromotionPayload,
  ValidatePromoCodePayload,
} from './types';

export function usePromotionsQuery() {
  return useQuery({
    queryKey: queryKeys.promotions.list,
    queryFn: promotionsApi.list,
  });
}

export function useCreatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PromotionPayload) => promotionsApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions.all });
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(`Promotion « ${created.nom} » créée`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdatePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<PromotionPayload>;
    }) => promotionsApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions.all });
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      qc.invalidateQueries({ queryKey: queryKeys.coffrets.all });
      toast.success(`Promotion « ${updated.nom} » mise à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useTogglePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      promotionsApi.toggleActive(id, isActive),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions.all });
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      toast.success(
        `Promotion « ${updated.nom} » ${updated.isActive ? 'activée' : 'désactivée'}`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeletePromotion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promotionsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.promotions.all });
      qc.invalidateQueries({ queryKey: queryKeys.products.all });
      toast.success('Promotion supprimée');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function usePromoCodesQuery() {
  return useQuery({
    queryKey: queryKeys.promoCodes.list,
    queryFn: promoCodesApi.list,
  });
}

export function useCreatePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: PromoCodePayload) => promoCodesApi.create(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.promoCodes.all });
      toast.success(`Code promo « ${created.code} » créé`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdatePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<PromoCodePayload>;
    }) => promoCodesApi.update(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.promoCodes.all });
      toast.success(`Code promo « ${updated.code} » mis à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useTogglePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      promoCodesApi.toggleActive(id, isActive),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.promoCodes.all });
      toast.success(
        `Code « ${updated.code} » ${updated.isActive ? 'activé' : 'désactivé'}`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeletePromoCode() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promoCodesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.promoCodes.all });
      toast.success('Code promo supprimé');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useValidatePromoCode() {
  return useMutation({
    mutationFn: (payload: ValidatePromoCodePayload) =>
      promoCodesApi.validate(payload),
    onError: (err) => toast.error(extractApiError(err)),
  });
}

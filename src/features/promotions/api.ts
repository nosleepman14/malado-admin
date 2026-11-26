import { apiClient } from '@/lib/api-client';
import type {
  PromoCode,
  PromoCodePayload,
  Promotion,
  PromotionPayload,
  ValidatePromoCodePayload,
  ValidatePromoCodeResult,
} from './types';

export const promotionsApi = {
  list: () => apiClient.get<Promotion[]>('/promotions'),
  create: (payload: PromotionPayload) =>
    apiClient.post<Promotion, PromotionPayload>('/promotions', payload),
  update: (id: string, payload: Partial<PromotionPayload>) =>
    apiClient.patch<Promotion, Partial<PromotionPayload>>(
      `/promotions/${id}`,
      payload,
    ),
  toggleActive: (id: string, isActive: boolean) =>
    apiClient.patch<Promotion, { isActive: boolean }>(
      `/promotions/${id}/toggle`,
      { isActive },
    ),
  remove: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/promotions/${id}`),
};

export const promoCodesApi = {
  list: () => apiClient.get<PromoCode[]>('/promo-codes'),
  create: (payload: PromoCodePayload) =>
    apiClient.post<PromoCode, PromoCodePayload>('/promo-codes', payload),
  update: (id: string, payload: Partial<PromoCodePayload>) =>
    apiClient.patch<PromoCode, Partial<PromoCodePayload>>(
      `/promo-codes/${id}`,
      payload,
    ),
  toggleActive: (id: string, isActive: boolean) =>
    apiClient.patch<PromoCode, { isActive: boolean }>(
      `/promo-codes/${id}/toggle`,
      { isActive },
    ),
  remove: (id: string) =>
    apiClient.delete<{ deleted: boolean }>(`/promo-codes/${id}`),
  validate: (payload: ValidatePromoCodePayload) =>
    apiClient.post<ValidatePromoCodeResult, ValidatePromoCodePayload>(
      '/promo-codes/validate',
      payload,
    ),
};

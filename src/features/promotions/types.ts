export type PromotionScope = 'ALL' | 'CATEGORY' | 'COLLECTION' | 'PRODUCT';

export interface Promotion {
  id: string;
  nom: string;
  eventLabel: string | null;
  percent: number;
  scope: PromotionScope;
  categorieId: string | null;
  collectionId: string | null;
  produitId: string | null;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  createdById: string | null;
  createdAt: string;
}

export interface PromotionPayload {
  nom: string;
  eventLabel?: string;
  percent: number;
  scope: PromotionScope;
  categorieId?: string;
  collectionId?: string;
  produitId?: string;
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
}

export type PromoCodeType = 'PERCENT' | 'FIXED_AMOUNT';

export interface PromoCode {
  id: string;
  code: string;
  description: string | null;
  type: PromoCodeType;
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  maxUses: number | null;
  maxUsesPerUser: number | null;
  currentUses: number;
  startsAt: string;
  endsAt: string;
  isActive: boolean;
  partnerName: string | null;
  partnerCommissionPercent: number | null;
  createdAt: string;
}

export interface PromoCodePayload {
  code: string;
  description?: string | null;
  type: PromoCodeType;
  value: number;
  minOrderAmount?: number | null;
  maxDiscount?: number | null;
  maxUses?: number | null;
  maxUsesPerUser?: number | null;
  startsAt: string;
  endsAt: string;
  isActive?: boolean;
  partnerName?: string | null;
  partnerCommissionPercent?: number | null;
}

export interface ValidatePromoCodePayload {
  code: string;
  orderAmount: number;
  userId?: string;
}

export interface ValidatePromoCodeResult {
  valid: true;
  code: string;
  type: PromoCodeType;
  value: number;
  partnerName: string | null;
  discountAmount: number;
  finalAmount: number;
}

import type { Category } from '@/features/categories/types';
import type { Collection } from '@/features/collections/types';

export type ProductType =
  | 'MONTRE'
  | 'BRACELET_MONTRE'
  | 'SAC'
  | 'MAROQUINERIE'
  | 'LUNETTES'
  | 'CHAUSSURES'
  | 'BIJOU'
  | 'COFFRET'
  | 'CARTE'
  | 'CALENDRIER';

export type ProductGender = 'ELLE' | 'LUI' | 'MIXTE';

export interface ProductImage {
  id?: string;
  url: string;
  storageKey?: string | null;
  altText?: string | null;
  position?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface MarginSummary {
  costPrice: number | null;
  grossProfit: number | null;
  marginPercent: number | null;
  hasCostData: boolean;
}

export interface AppliedPromotionSummary {
  id: string;
  nom: string;
  percent: number;
  scope: string;
}

export interface AdminProduct {
  id: string;
  nom: string;
  slug: string;
  sku: string | null;
  description: string | null;
  type: ProductType;
  gender: ProductGender;
  prix: number;
  regularPrice: number | null;
  coutAchat: number | null;
  estDisponible: boolean;
  estCache: boolean;
  specs: ProductSpec[];
  is3dEnabled: boolean;
  model3dUrl: string | null;
  categorieId: string;
  collectionId: string | null;
  categorie?: Category;
  collection?: Collection | null;
  images: ProductImage[];
  effectivePrice: number;
  compareAt: number | null;
  appliedPromotion: AppliedPromotionSummary | null;
  costSummary: MarginSummary;
  pendingWaitlistCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedProductsResponse {
  items: AdminProduct[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ProductQueryParams {
  search?: string;
  category?: string;
  collection?: string;
  type?: ProductType | '';
  estDisponible?: boolean;
  estCache?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
  page?: number;
  limit?: number;
}

export interface ProductPayload {
  nom: string;
  slug?: string;
  sku?: string;
  description?: string;
  type?: ProductType;
  gender?: ProductGender;
  prix: number;
  regularPrice?: number;
  coutAchat?: number | null;
  estDisponible?: boolean;
  estCache?: boolean;
  categorieId: string;
  collectionId?: string;
  images?: { url: string; storageKey?: string; altText?: string; position?: number }[];
  specs?: ProductSpec[];
  is3dEnabled?: boolean;
  model3dUrl?: string | null;
}

export interface WaitlistEntry {
  id: string;
  produitId: string;
  phone: string | null;
  email: string | null;
  notifiedAt: string | null;
  createdAt: string;
}

export interface WaitlistWhatsappLink {
  entryId: string;
  phone: string;
  whatsappUrl: string;
}

export interface NotifyWaitlistResult {
  productId: string;
  productName: string;
  notifiedCount: number;
  emailSentCount: number;
  smsSentCount: number;
  whatsappLinks: WaitlistWhatsappLink[];
}

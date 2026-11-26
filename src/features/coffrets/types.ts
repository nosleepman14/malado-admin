import type { MarginSummary, ProductImage } from '@/features/products/types';

export type CoffretTier = 'ESSENTIEL' | 'PREMIUM' | 'PRESTIGE';
export type CoffretPricingMode = 'AUTO_DISCOUNT' | 'FIXED_PRICE';

export interface CoffretItemView {
  id: string;
  nom: string;
  slug: string;
  prix: number;
  coutAchat: number | null;
  estDisponible: boolean;
  estCache: boolean;
  quantite: number;
  position: number;
  images?: ProductImage[];
}

export interface AdminCoffret {
  id: string;
  nom: string;
  slug: string;
  description: string | null;
  image: string | null;
  imageStorageKey?: string | null;
  tier: CoffretTier;
  tierSupplement: number;
  pricingMode: CoffretPricingMode;
  discountPercent: number;
  fixedPrice: number | null;
  estDisponible: boolean;
  estCache: boolean;
  isFeatured: boolean;
  catalogueSubtotal: number;
  price: number;
  compareAt: number | null;
  savings: number;
  effectiveAvailability: boolean;
  items: CoffretItemView[];
  costSummary: MarginSummary;
  createdAt?: string;
}

export interface CoffretPayload {
  nom: string;
  slug?: string;
  description?: string;
  image?: string;
  imageStorageKey?: string;
  tier?: CoffretTier;
  tierSupplement?: number;
  pricingMode?: CoffretPricingMode;
  discountPercent?: number;
  fixedPrice?: number | null;
  estDisponible?: boolean;
  estCache?: boolean;
  isFeatured?: boolean;
  items: { produitId: string; quantite: number; position: number }[];
}

export type PaymentMethod =
  | 'WAVE'
  | 'ORANGE_MONEY'
  | 'YAS'
  | 'CARD'
  | 'COD';

export type PaymentProviderType =
  | 'DEXPAY'
  | 'WAVE_DIRECT'
  | 'PAYTECH'
  | 'COD'
  | 'MANUAL';

export interface StoreSettings {
  id: string;
  storeName: string;
  tagline: string | null;
  whatsappPhone: string;
  supportEmail: string;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  pickupAddress: string;
  pickupHours: string;
  currency: string;
  loyaltyEnabled: boolean;
  loyaltyPointsPerAmount: number;
  loyaltyAmountStep: number;
  loyaltyPointValueFcfa: number;
  loyaltySilverMin: number;
  loyaltyGoldMin: number;
  loyaltyPlatinumMin: number;
  coffretEssentielSupplement: number;
  coffretPremiumSupplement: number;
  coffretPrestigeSupplement: number;
  coffretTwoItemsDiscount: number;
  coffretThreePlusDiscount: number;
  enabledPaymentMethods: PaymentMethod[];
  paymentProviderRouting: Record<string, PaymentProviderType>;
  defaultPaymentProvider: PaymentProviderType;
  reviewsEnabled: boolean;
  reviewsAutoApprove: boolean;
  waitlistAutoNotifyOnRestock: boolean;
  orderNotificationsEnabled: boolean;
  updatedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export type UpdateSettingsPayload = Partial<
  Omit<StoreSettings, 'id' | 'currency' | 'updatedById' | 'createdAt' | 'updatedAt'>
>;

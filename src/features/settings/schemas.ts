import { z } from 'zod';
import type {
  PaymentMethod,
  PaymentProviderType,
  StoreSettings,
} from './types';

const paymentMethodEnum = z.enum([
  'WAVE',
  'ORANGE_MONEY',
  'YAS',
  'CARD',
  'COD',
]);

const paymentProviderEnum = z.enum([
  'DEXPAY',
  'WAVE_DIRECT',
  'PAYTECH',
  'COD',
  'MANUAL',
]);

export const settingsFormSchema = z
  .object({
    storeName: z.string().min(2, 'Nom requis').max(80),
    tagline: z.string().max(200),
    whatsappPhone: z.string().min(6, 'Numéro WhatsApp requis').max(30),
    supportEmail: z.string().email('Adresse e-mail invalide'),
    pickupEnabled: z.boolean(),
    deliveryEnabled: z.boolean(),
    pickupAddress: z.string().min(3, 'Adresse de retrait requise').max(240),
    pickupHours: z.string().min(3, 'Horaires requis').max(120),

    loyaltyEnabled: z.boolean(),
    loyaltyPointsPerAmount: z.coerce.number().int().min(0).max(1000),
    loyaltyAmountStep: z.coerce.number().int().min(100).max(1000000),
    loyaltyPointValueFcfa: z.coerce.number().int().min(1).max(10000),
    loyaltySilverMin: z.coerce.number().int().min(1),
    loyaltyGoldMin: z.coerce.number().int().min(1),
    loyaltyPlatinumMin: z.coerce.number().int().min(1),

    coffretEssentielSupplement: z.coerce.number().int().min(0),
    coffretPremiumSupplement: z.coerce.number().int().min(0),
    coffretPrestigeSupplement: z.coerce.number().int().min(0),
    coffretTwoItemsDiscount: z.coerce.number().int().min(0).max(90),
    coffretThreePlusDiscount: z.coerce.number().int().min(0).max(90),

    enabledPaymentMethods: z
      .array(paymentMethodEnum)
      .min(1, 'Activez au moins un moyen de paiement'),
    defaultPaymentProvider: paymentProviderEnum,
    routeWave: paymentProviderEnum,
    routeOrangeMoney: paymentProviderEnum,
    routeYas: paymentProviderEnum,
    routeCard: paymentProviderEnum,

    reviewsEnabled: z.boolean(),
    reviewsAutoApprove: z.boolean(),
    waitlistAutoNotifyOnRestock: z.boolean(),
    orderNotificationsEnabled: z.boolean(),
  })
  .superRefine((val, ctx) => {
    if (val.loyaltySilverMin >= val.loyaltyGoldMin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['loyaltyGoldMin'],
        message: 'Gold doit être strictement supérieur à Silver',
      });
    }
    if (val.loyaltyGoldMin >= val.loyaltyPlatinumMin) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['loyaltyPlatinumMin'],
        message: 'Platinum doit être strictement supérieur à Gold',
      });
    }
  });

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export const PAYMENT_METHOD_OPTIONS: {
  value: PaymentMethod;
  label: string;
  hint: string;
}[] = [
  { value: 'WAVE', label: 'Wave Sénégal', hint: 'Mobile Money instantané' },
  {
    value: 'ORANGE_MONEY',
    label: 'Orange Money',
    hint: 'Portefeuille mobile Sénégal',
  },
  { value: 'YAS', label: 'Yas / Mixx', hint: 'Anciennement Free Money' },
  {
    value: 'CARD',
    label: 'Carte bancaire',
    hint: 'Visa / Mastercard (Diaspora & local)',
  },
  {
    value: 'COD',
    label: 'Paiement à la livraison',
    hint: 'Selon zones éligibles',
  },
];

export const PAYMENT_PROVIDER_OPTIONS: {
  value: PaymentProviderType;
  label: string;
  hint: string;
}[] = [
  {
    value: 'DEXPAY',
    label: 'DexPay (Agrégateur unifié)',
    hint: 'Même écosystème que DexSMS · multi-moyens',
  },
  {
    value: 'WAVE_DIRECT',
    label: 'Wave Direct API',
    hint: '1 % après 20 000 FCFA/jour sans frais',
  },
  {
    value: 'PAYTECH',
    label: 'PayTech',
    hint: 'Agrégateur local alternatif',
  },
  {
    value: 'MANUAL',
    label: 'Validation manuelle',
    hint: 'Confirmation équipe / WhatsApp',
  },
];

export const DEFAULT_SETTINGS_FORM_VALUES: SettingsFormValues = {
  storeName: 'MALADO',
  tagline: '',
  whatsappPhone: '221770806555',
  supportEmail: 'contact@malado.fr',
  pickupEnabled: true,
  deliveryEnabled: true,
  pickupAddress: 'Amitié – Résidence Lavande Sablux, Dakar',
  pickupHours: 'Lun–Sam · 10h–19h',
  loyaltyEnabled: true,
  loyaltyPointsPerAmount: 1,
  loyaltyAmountStep: 1000,
  loyaltyPointValueFcfa: 10,
  loyaltySilverMin: 100,
  loyaltyGoldMin: 500,
  loyaltyPlatinumMin: 1500,
  coffretEssentielSupplement: 0,
  coffretPremiumSupplement: 5000,
  coffretPrestigeSupplement: 12000,
  coffretTwoItemsDiscount: 10,
  coffretThreePlusDiscount: 15,
  enabledPaymentMethods: ['WAVE', 'ORANGE_MONEY', 'YAS', 'CARD', 'COD'],
  defaultPaymentProvider: 'DEXPAY',
  routeWave: 'DEXPAY',
  routeOrangeMoney: 'DEXPAY',
  routeYas: 'DEXPAY',
  routeCard: 'DEXPAY',
  reviewsEnabled: true,
  reviewsAutoApprove: false,
  waitlistAutoNotifyOnRestock: false,
  orderNotificationsEnabled: true,
};

export function settingsToFormValues(s: StoreSettings): SettingsFormValues {
  const routing = s.paymentProviderRouting ?? {};
  return {
    storeName: s.storeName,
    tagline: s.tagline ?? '',
    whatsappPhone: s.whatsappPhone,
    supportEmail: s.supportEmail,
    pickupEnabled: s.pickupEnabled,
    deliveryEnabled: s.deliveryEnabled,
    pickupAddress: s.pickupAddress,
    pickupHours: s.pickupHours,
    loyaltyEnabled: s.loyaltyEnabled,
    loyaltyPointsPerAmount: s.loyaltyPointsPerAmount,
    loyaltyAmountStep: s.loyaltyAmountStep,
    loyaltyPointValueFcfa: s.loyaltyPointValueFcfa,
    loyaltySilverMin: s.loyaltySilverMin,
    loyaltyGoldMin: s.loyaltyGoldMin,
    loyaltyPlatinumMin: s.loyaltyPlatinumMin,
    coffretEssentielSupplement: s.coffretEssentielSupplement,
    coffretPremiumSupplement: s.coffretPremiumSupplement,
    coffretPrestigeSupplement: s.coffretPrestigeSupplement,
    coffretTwoItemsDiscount: s.coffretTwoItemsDiscount,
    coffretThreePlusDiscount: s.coffretThreePlusDiscount,
    enabledPaymentMethods:
      Array.isArray(s.enabledPaymentMethods) && s.enabledPaymentMethods.length > 0
        ? s.enabledPaymentMethods
        : ['WAVE', 'ORANGE_MONEY', 'YAS', 'CARD', 'COD'],
    defaultPaymentProvider: s.defaultPaymentProvider ?? 'DEXPAY',
    routeWave: routing.WAVE ?? s.defaultPaymentProvider ?? 'DEXPAY',
    routeOrangeMoney:
      routing.ORANGE_MONEY ?? s.defaultPaymentProvider ?? 'DEXPAY',
    routeYas: routing.YAS ?? s.defaultPaymentProvider ?? 'DEXPAY',
    routeCard: routing.CARD ?? s.defaultPaymentProvider ?? 'DEXPAY',
    reviewsEnabled: s.reviewsEnabled,
    reviewsAutoApprove: s.reviewsAutoApprove,
    waitlistAutoNotifyOnRestock: s.waitlistAutoNotifyOnRestock,
    orderNotificationsEnabled: s.orderNotificationsEnabled,
  };
}

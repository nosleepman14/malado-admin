import { z } from 'zod';

export const promotionFormSchema = z
  .object({
    nom: z.string().min(2, 'Nom requis (min 2 caractères)').max(120),
    eventLabel: z.string().max(80).optional(),
    percent: z.coerce
      .number()
      .int('Entier requis')
      .min(1, 'Minimum 1 %')
      .max(90, 'Maximum 90 %'),
    scope: z.enum(['ALL', 'CATEGORY', 'COLLECTION', 'PRODUCT']),
    categorieId: z.string().optional(),
    collectionId: z.string().optional(),
    produitId: z.string().optional(),
    startsAt: z.string().min(10, 'Date de début requise'),
    endsAt: z.string().min(10, 'Date de fin requise'),
    isActive: z.boolean(),
  })
  .superRefine((val, ctx) => {
    if (val.scope === 'CATEGORY' && !val.categorieId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['categorieId'],
        message: 'Sélectionnez une catégorie',
      });
    }
    if (val.scope === 'COLLECTION' && !val.collectionId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['collectionId'],
        message: 'Sélectionnez une collection',
      });
    }
    if (val.scope === 'PRODUCT' && !val.produitId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['produitId'],
        message: 'Sélectionnez un produit',
      });
    }
    if (val.startsAt && val.endsAt && val.endsAt < val.startsAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endsAt'],
        message: 'La fin doit être postérieure au début',
      });
    }
  });

export type PromotionFormValues = z.infer<typeof promotionFormSchema>;

const optionalPositiveInt = z
  .string()
  .optional()
  .refine(
    (v) => !v?.trim() || (/^\d+$/.test(v.trim()) && Number(v.trim()) >= 1),
    'Entier supérieur ou égal à 1 requis',
  );

const optionalCommission = z
  .string()
  .optional()
  .refine(
    (v) =>
      !v?.trim() ||
      (!Number.isNaN(Number(v.trim())) &&
        Number(v.trim()) >= 0 &&
        Number(v.trim()) <= 50),
    'Commission entre 0 et 50 %',
  );

export const promoCodeFormSchema = z
  .object({
    code: z
      .string()
      .min(3, 'Minimum 3 caractères')
      .max(40, 'Maximum 40 caractères')
      .regex(/^[A-Za-z0-9_-]+$/, 'Lettres, chiffres, _ ou - uniquement'),
    description: z.string().max(240).optional(),
    type: z.enum(['PERCENT', 'FIXED_AMOUNT']),
    value: z.coerce.number().int('Entier requis').min(1, 'Minimum 1'),
    minOrderAmount: optionalPositiveInt,
    maxDiscount: optionalPositiveInt,
    maxUses: optionalPositiveInt,
    maxUsesPerUser: optionalPositiveInt,
    startsAt: z.string().min(10, 'Date de début requise'),
    endsAt: z.string().min(10, 'Date de fin requise'),
    partnerName: z.string().max(100).optional(),
    partnerCommissionPercent: optionalCommission,
    isActive: z.boolean(),
  })
  .superRefine((val, ctx) => {
    if (val.type === 'PERCENT' && val.value > 90) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['value'],
        message: 'Remise en % limitée à 90 %',
      });
    }
    if (val.startsAt && val.endsAt && val.endsAt < val.startsAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endsAt'],
        message: 'La fin doit être postérieure au début',
      });
    }
  });

export type PromoCodeFormValues = z.infer<typeof promoCodeFormSchema>;

export const SEASONAL_PRESETS = [
  {
    label: 'Flash 48h',
    nom: 'Vente Flash 48h — Dakar',
    eventLabel: 'Flash 48h',
    percent: 15,
    days: 2,
  },
  {
    label: 'Saint-Valentin',
    nom: 'Collection Saint-Valentin',
    eventLabel: 'Saint-Valentin',
    percent: 15,
    days: 14,
  },
  {
    label: 'Korité',
    nom: 'Offre Spéciale Korité',
    eventLabel: 'Korité',
    percent: 20,
    days: 10,
  },
  {
    label: 'Tabaski',
    nom: 'Édition Tabaski — Prestige',
    eventLabel: 'Tabaski',
    percent: 20,
    days: 12,
  },
  {
    label: 'Noël',
    nom: 'Fêtes de fin d’année MALADO',
    eventLabel: 'Noël',
    percent: 25,
    days: 21,
  },
] as const;

export function addDaysIsoDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function generateRandomCode(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `MALADO-${suffix}`;
}

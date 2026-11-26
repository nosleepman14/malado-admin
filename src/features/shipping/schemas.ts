import { z } from 'zod';

const optionalPositiveIntString = z
  .string()
  .optional()
  .refine(
    (v) => !v?.trim() || (/^\d+$/.test(v.trim()) && Number(v.trim()) >= 1),
    'Entier supérieur ou égal à 1 requis',
  );

export const shippingZoneFormSchema = z.object({
  name: z.string().min(2, 'Nom requis (min 2 caractères)').max(100),
  description: z.string().max(300),
  scope: z.enum(['LOCAL_SENEGAL', 'INTERNATIONAL']),
  fee: z.coerce.number().int('Entier requis').min(0, 'Minimum 0 FCFA'),
  freeFrom: optionalPositiveIntString,
  delayLabel: z.string().min(2, 'Délai requis (ex: 24 h)').max(80),
  allowCod: z.boolean(),
  isActive: z.boolean(),
  position: z.coerce.number().int().min(0),
  countriesText: z.string().max(200),
});

export type ShippingZoneFormValues = z.infer<typeof shippingZoneFormSchema>;

export function parseCountryCodes(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,;]+/)
        .map((c) => c.trim().toUpperCase())
        .filter((c) => /^[A-Z]{2}$/.test(c)),
    ),
  );
}

import { z } from 'zod';
import type {
  AdminProduct,
  ProductGender,
  ProductImage,
  ProductPayload,
  ProductSpec,
  ProductType,
} from './types';

export const PRODUCT_TYPES: ProductType[] = [
  'MONTRE',
  'BRACELET_MONTRE',
  'SAC',
  'MAROQUINERIE',
  'LUNETTES',
  'CHAUSSURES',
  'BIJOU',
  'COFFRET',
  'CARTE',
  'CALENDRIER',
];

export const PRODUCT_GENDERS: ProductGender[] = ['MIXTE', 'ELLE', 'LUI'];

const optionalPositiveInt = z
  .string()
  .optional()
  .refine(
    (v) => !v?.trim() || (/^\d+$/.test(v.trim()) && Number(v.trim()) >= 0),
    'Entier positif ou nul requis',
  );

export const productFormSchema = z.object({
  nom: z.string().min(2, 'Nom requis').max(140),
  slug: z.string().max(160).optional(),
  sku: z.string().max(60).optional(),
  description: z.string().max(2000).optional(),
  type: z.enum([
    'MONTRE',
    'BRACELET_MONTRE',
    'SAC',
    'MAROQUINERIE',
    'LUNETTES',
    'CHAUSSURES',
    'BIJOU',
    'COFFRET',
    'CARTE',
    'CALENDRIER',
  ]),
  gender: z.enum(['ELLE', 'LUI', 'MIXTE']),
  prix: z.coerce.number().int().min(0, 'Prix requis (>= 0)'),
  regularPrice: optionalPositiveInt,
  coutAchat: optionalPositiveInt,
  estDisponible: z.boolean(),
  estCache: z.boolean(),
  categorieId: z.string().uuid('Choisissez une catégorie'),
  collectionId: z.string().optional(),
  is3dEnabled: z.boolean(),
  model3dUrl: z.string().optional(),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export function toProductFormDefaults(
  product: AdminProduct | null,
  defaultCategoryId = '',
): ProductFormValues {
  if (product) {
    return {
      nom: product.nom,
      slug: product.slug,
      sku: product.sku ?? '',
      description: product.description ?? '',
      type: product.type,
      gender: product.gender,
      prix: product.prix,
      regularPrice:
        product.regularPrice != null ? String(product.regularPrice) : '',
      coutAchat: product.coutAchat != null ? String(product.coutAchat) : '',
      estDisponible: product.estDisponible,
      estCache: product.estCache,
      categorieId: product.categorieId,
      collectionId: product.collectionId ?? '',
      is3dEnabled: product.is3dEnabled,
      model3dUrl: product.model3dUrl ?? '',
    };
  }

  return {
    nom: '',
    slug: '',
    sku: '',
    description: '',
    type: 'MONTRE',
    gender: 'MIXTE',
    prix: 55000,
    regularPrice: '',
    coutAchat: '',
    estDisponible: true,
    estCache: false,
    categorieId: defaultCategoryId,
    collectionId: '',
    is3dEnabled: false,
    model3dUrl: '',
  };
}

export function buildProductPayload(
  values: ProductFormValues,
  images: ProductImage[],
  specs: ProductSpec[],
): ProductPayload {
  const cleanImages = images
    .filter((img) => img.url.trim() !== '')
    .map((img, idx) => ({
      url: img.url.trim(),
      storageKey: img.storageKey ?? undefined,
      altText: img.altText ?? undefined,
      position: idx,
    }));

  const cleanSpecs = specs.filter(
    (s) => s.label.trim() !== '' && s.value.trim() !== '',
  );

  const parsedRegular = values.regularPrice?.trim()
    ? Number(values.regularPrice.trim())
    : undefined;
  const parsedCost = values.coutAchat?.trim()
    ? Number(values.coutAchat.trim())
    : null;

  return {
    nom: values.nom.trim(),
    slug: values.slug?.trim() || undefined,
    sku: values.sku?.trim() || undefined,
    description: values.description?.trim() || undefined,
    type: values.type,
    gender: values.gender,
    prix: values.prix,
    regularPrice: parsedRegular,
    coutAchat: parsedCost,
    estDisponible: values.estDisponible,
    estCache: values.estCache,
    categorieId: values.categorieId,
    collectionId: values.collectionId || undefined,
    images: cleanImages,
    specs: cleanSpecs,
    is3dEnabled: values.is3dEnabled,
    model3dUrl: values.model3dUrl?.trim() ? values.model3dUrl.trim() : null,
  };
}

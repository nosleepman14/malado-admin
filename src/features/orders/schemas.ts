import { z } from 'zod';
import type { PaymentMethod } from '@/features/settings/types';
import type { OrderChannel, OrderStatus, PaymentStatus } from './types';

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  NOUVELLE: ['CONFIRMEE', 'ANNULEE'],
  CONFIRMEE: ['LIVRAISON', 'ANNULEE'],
  LIVRAISON: ['LIVREE', 'ANNULEE'],
  LIVREE: [],
  ANNULEE: [],
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NOUVELLE: 'Nouvelle',
  CONFIRMEE: 'Confirmée',
  LIVRAISON: 'En livraison',
  LIVREE: 'Livrée',
  ANNULEE: 'Annulée',
};

export const ORDER_CHANNEL_LABELS: Record<OrderChannel, string> = {
  SITE: 'Site vitrine',
  WHATSAPP: 'WhatsApp',
  BOUTIQUE: 'Boutique Dakar',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
  YAS: 'Yas / Mixx',
  CARD: 'Carte bancaire',
  COD: 'À la livraison (COD)',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  PENDING: 'En attente',
  PAID: 'Payé',
  FAILED: 'Échoué',
  REFUNDED: 'Remboursé',
};

export const staffOrderFormSchema = z.object({
  customerName: z.string().min(2, 'Nom client requis').max(120),
  customerPhone: z.string().min(6, 'Téléphone requis').max(30),
  customerEmail: z
    .string()
    .optional()
    .refine(
      (v) => !v?.trim() || z.string().email().safeParse(v.trim()).success,
      'Adresse e-mail invalide',
    ),
  channel: z.enum(['WHATSAPP', 'BOUTIQUE', 'SITE']),
  deliveryMode: z.enum(['DELIVERY', 'PICKUP']),
  paymentMethod: z.enum(['COD', 'WAVE', 'ORANGE_MONEY', 'YAS', 'CARD']),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']),
  status: z.enum(['NOUVELLE', 'CONFIRMEE', 'LIVRAISON', 'LIVREE', 'ANNULEE']),
  country: z.string().length(2, 'Code ISO-2 requis (ex: SN, FR)'),
  regionId: z.string(),
  departmentId: z.string(),
  cityId: z.string(),
  shippingZoneId: z.string(),
  address: z.string().max(240),
  recipientName: z.string().max(120),
  recipientPhone: z.string().max(30),
  giftMessage: z.string().max(300),
  promoCode: z.string().max(50),
  notes: z.string().max(500),
});

export type StaffOrderFormValues = z.infer<typeof staffOrderFormSchema>;

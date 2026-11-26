import type { DeliveryMode } from '@/features/shipping/types';
import type {
  PaymentMethod,
  PaymentProviderType,
} from '@/features/settings/types';

export type OrderStatus =
  | 'NOUVELLE'
  | 'CONFIRMEE'
  | 'LIVRAISON'
  | 'LIVREE'
  | 'ANNULEE';

export type OrderChannel = 'SITE' | 'WHATSAPP' | 'BOUTIQUE';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface OrderProductLine {
  id: string;
  produitId: string;
  productName: string;
  quantite: number;
  unitPrice: number;
  unitCost: number | null;
  customization: Record<string, unknown> | null;
}

export interface OrderCoffretLine {
  id: string;
  coffretId: string;
  coffretName: string;
  quantite: number;
  unitPrice: number;
  unitCost: number | null;
}

export interface OrderCustomCoffretLine {
  id: string;
  tier: 'ESSENTIEL' | 'PREMIUM' | 'PRESTIGE';
  tierSupplement: number;
  discountPercent: number;
  itemsSnapshot: unknown;
  giftMessage: string | null;
  quantite: number;
  unitPrice: number;
  unitCost: number | null;
}

export interface OrderPaymentTransaction {
  id: string;
  provider: PaymentProviderType;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  externalRef: string | null;
  checkoutUrl: string | null;
  paidAt: string | null;
  createdAt: string;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  userId: string | null;
  status: OrderStatus;
  channel: OrderChannel;
  deliveryMode: DeliveryMode;
  shippingZoneId: string | null;
  shippingZoneName: string | null;
  shippingFee: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  regionName: string | null;
  departmentName: string | null;
  cityName: string | null;
  address: string | null;
  country: string;
  recipientName: string | null;
  recipientPhone: string | null;
  giftMessage: string | null;
  subtotalAmount: number;
  discountAmount: number;
  loyaltyDiscountAmount: number;
  loyaltyPointsRedeemed: number;
  loyaltyPointsEarned: number;
  loyaltyCreditedAt: string | null;
  totalAmount: number;
  promoCodeId: string | null;
  promoCodeSnapshot: string | null;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentProvider: PaymentProviderType;
  notes: string | null;
  createdById: string | null;
  confirmedAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  produits: OrderProductLine[];
  coffrets: OrderCoffretLine[];
  customCoffrets: OrderCustomCoffretLine[];
  payments: OrderPaymentTransaction[];
  whatsappUrl?: string;
}

export interface OrdersQueryParams {
  search?: string;
  status?: OrderStatus | '';
  paymentStatus?: PaymentStatus | '';
  channel?: OrderChannel | '';
  deliveryMode?: DeliveryMode | '';
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface PaginatedOrdersResponse {
  items: AdminOrder[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateStaffOrderPayload {
  products?: { produitId: string; quantite: number }[];
  coffrets?: { coffretId: string; quantite: number }[];
  channel: OrderChannel;
  deliveryMode: DeliveryMode;
  shippingZoneId?: string;
  regionId?: string;
  departmentId?: string;
  cityId?: string;
  country?: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  address?: string;
  recipientName?: string;
  recipientPhone?: string;
  giftMessage?: string;
  paymentMethod: PaymentMethod;
  paymentStatus?: PaymentStatus;
  status?: OrderStatus;
  promoCode?: string;
  notes?: string;
}

export interface UpdateOrderStatusPayload {
  status: OrderStatus;
  note?: string;
}

export interface UpdatePaymentStatusPayload {
  paymentStatus: PaymentStatus;
  note?: string;
}

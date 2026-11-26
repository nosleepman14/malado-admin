import type { OrderChannel, OrderStatus } from '@/features/orders/types';
import type { PaymentMethod } from '@/features/settings/types';
import type { DeliveryMode } from '@/features/shipping/types';

export interface AnalyticsQueryParams {
  from?: string;
  to?: string;
}

export interface MonthlyRevenuePoint {
  month: string;
  revenue: number;
  orders: number;
}

export interface TopProductPoint {
  produitId: string;
  name: string;
  quantity: number;
  revenue: number;
}

export interface PartnerCommissionPoint {
  code: string;
  partnerName: string;
  uses: number;
  attributedSales: number;
  estimatedCommission: number;
}

export interface AnalyticsMarginSummary {
  hasCostData: boolean;
  coveredLines: number;
  totalLines: number;
  revenueWithCost: number;
  totalCost: number;
  grossProfit: number | null;
  marginPercent: number | null;
}

export interface DashboardAnalyticsResponse {
  ordersCount: number;
  activeOrdersCount: number;
  totalRevenue: number;
  averageOrderValue: number;
  ordersByStatus: Record<OrderStatus, number>;
  revenueByChannel: Record<OrderChannel, number>;
  revenueByPaymentMethod: Record<PaymentMethod, number>;
  revenueByDeliveryMode: Record<DeliveryMode, number>;
  monthlySeries: MonthlyRevenuePoint[];
  topProducts: TopProductPoint[];
  partnerCommissions: PartnerCommissionPoint[];
  marginSummary: AnalyticsMarginSummary;
  unavailableProductsCount: number;
  pendingWaitlistCount: number;
}

import { apiClient } from '@/lib/api-client';
import type {
  AdminOrder,
  CreateStaffOrderPayload,
  OrderPaymentTransaction,
  OrdersQueryParams,
  PaginatedOrdersResponse,
  UpdateOrderStatusPayload,
  UpdatePaymentStatusPayload,
} from './types';

export const ordersApi = {
  listAdmin: (params: OrdersQueryParams) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') clean[k] = v;
    }
    return apiClient.get<PaginatedOrdersResponse>('/orders', { params: clean });
  },
  getOne: (id: string) => apiClient.get<AdminOrder>(`/orders/${id}`),
  createStaffOrder: (payload: CreateStaffOrderPayload) =>
    apiClient.post<AdminOrder, CreateStaffOrderPayload>(
      '/orders/staff',
      payload,
    ),
  updateStatus: (id: string, payload: UpdateOrderStatusPayload) =>
    apiClient.patch<AdminOrder, UpdateOrderStatusPayload>(
      `/orders/${id}/status`,
      payload,
    ),
  listPayments: (commandeId: string) =>
    apiClient.get<OrderPaymentTransaction[]>(`/payments/order/${commandeId}`),
  updatePaymentStatus: (
    commandeId: string,
    payload: UpdatePaymentStatusPayload,
  ) =>
    apiClient.patch<AdminOrder, UpdatePaymentStatusPayload>(
      `/payments/order/${commandeId}/status`,
      payload,
    ),
};

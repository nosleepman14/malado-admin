import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { ordersApi } from './api';
import type {
  CreateStaffOrderPayload,
  OrdersQueryParams,
  UpdateOrderStatusPayload,
  UpdatePaymentStatusPayload,
} from './types';

export function useOrdersQuery(params: OrdersQueryParams) {
  return useQuery({
    queryKey: queryKeys.orders.list(params as Record<string, unknown>),
    queryFn: () => ordersApi.listAdmin(params),
  });
}

export function useOrderDetailQuery(id: string | null) {
  return useQuery({
    queryKey: queryKeys.orders.one(id ?? ''),
    enabled: Boolean(id),
    queryFn: () => ordersApi.getOne(id!),
  });
}

export function useCreateStaffOrder() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffOrderPayload) =>
      ordersApi.createStaffOrder(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      qc.invalidateQueries({ queryKey: queryKeys.analytics.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(`Commande ${created.orderNumber} enregistrée`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateOrderStatusPayload;
    }) => ordersApi.updateStatus(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      qc.invalidateQueries({ queryKey: queryKeys.analytics.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(
        `Commande ${updated.orderNumber} passée en statut ${updated.status}`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateOrderPaymentStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      commandeId,
      payload,
    }: {
      commandeId: string;
      payload: UpdatePaymentStatusPayload;
    }) => ordersApi.updatePaymentStatus(commandeId, payload),
    onSuccess: (_updated, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.orders.all });
      qc.invalidateQueries({ queryKey: queryKeys.orders.one(vars.commandeId) });
      qc.invalidateQueries({ queryKey: queryKeys.analytics.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(`Statut paiement mis à jour : ${vars.payload.paymentStatus}`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

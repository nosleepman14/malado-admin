import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { shippingApi } from './api';
import type {
  QuoteShippingPayload,
  SenegalCity,
  SenegalDepartment,
  SenegalRegion,
  ShippingZonePayload,
} from './types';

export function useShippingZonesAdminQuery() {
  return useQuery({
    queryKey: queryKeys.shipping.zonesAdmin,
    queryFn: () => shippingApi.listZonesAdmin(),
  });
}

export function useLocationsTreeQuery() {
  return useQuery({
    queryKey: queryKeys.shipping.tree,
    queryFn: () => shippingApi.getTree(),
  });
}

export function useRegionsQuery(all = true) {
  return useQuery({
    queryKey: queryKeys.shipping.regions(all),
    queryFn: () => shippingApi.listRegions(all),
  });
}

export function useDepartmentsQuery(regionId: string | null, all = true) {
  return useQuery({
    queryKey: queryKeys.shipping.departments(regionId ?? '', all),
    enabled: Boolean(regionId),
    queryFn: () => shippingApi.listDepartments(regionId!, all),
  });
}

export function useCitiesQuery(departmentId: string | null, all = true) {
  return useQuery({
    queryKey: queryKeys.shipping.cities(departmentId ?? '', all),
    enabled: Boolean(departmentId),
    queryFn: () => shippingApi.listCities(departmentId!, all),
  });
}

export function useCreateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: ShippingZonePayload) =>
      shippingApi.createZone(payload),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(`Zone « ${created.name} » créée`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: Partial<ShippingZonePayload>;
    }) => shippingApi.updateZone(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(`Zone « ${updated.name} » mise à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useToggleShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      shippingApi.toggleZone(id, isActive),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success(
        `Zone « ${updated.name} » ${updated.isActive ? 'activée' : 'désactivée'}`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useDeleteShippingZone() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => shippingApi.deleteZone(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Zone de livraison supprimée');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useQuoteShipping() {
  return useMutation({
    mutationFn: (payload: QuoteShippingPayload) => shippingApi.quote(payload),
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useSeedSenegalLocations() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => shippingApi.seedSenegal(),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      toast.success(
        `Référentiel Sénégal synchronisé (${res.regions} régions, ${res.departments} départements)`,
      );
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useCreateLocationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (
      input:
        | { kind: 'region'; code: string; name: string; position?: number }
        | { kind: 'department'; code: string; name: string; regionId: string }
        | { kind: 'city'; name: string; departmentId: string },
    ) => {
      if (input.kind === 'region') {
        return shippingApi.createRegion(input);
      }
      if (input.kind === 'department') {
        return shippingApi.createDepartment(input);
      }
      return shippingApi.createCity(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Localité ajoutée');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useToggleLocationItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      kind,
      id,
      isActive,
    }: {
      kind: 'region' | 'department' | 'city';
      id: string;
      isActive: boolean;
    }): Promise<SenegalRegion | SenegalDepartment | SenegalCity> => {
      if (kind === 'region') return shippingApi.toggleRegion(id, isActive);
      if (kind === 'department') {
        return shippingApi.toggleDepartment(id, isActive);
      }
      return shippingApi.toggleCity(id, isActive);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.shipping.all });
      qc.invalidateQueries({ queryKey: queryKeys.auditLogs.all });
      toast.success('Statut de la localité mis à jour');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

import { apiClient } from '@/lib/api-client';
import type {
  QuoteShippingPayload,
  QuoteShippingResponse,
  SeedSenegalResponse,
  SenegalCity,
  SenegalDepartment,
  SenegalRegion,
  SenegalRegionTree,
  ShippingZone,
  ShippingZonePayload,
} from './types';

export const shippingApi = {
  listZonesAdmin: () => apiClient.get<ShippingZone[]>('/shipping/zones/admin'),
  createZone: (payload: ShippingZonePayload) =>
    apiClient.post<ShippingZone, ShippingZonePayload>(
      '/shipping/zones',
      payload,
    ),
  updateZone: (id: string, payload: Partial<ShippingZonePayload>) =>
    apiClient.patch<ShippingZone, Partial<ShippingZonePayload>>(
      `/shipping/zones/${id}`,
      payload,
    ),
  toggleZone: (id: string, isActive: boolean) =>
    apiClient.patch<ShippingZone, { isActive: boolean }>(
      `/shipping/zones/${id}/toggle`,
      { isActive },
    ),
  deleteZone: (id: string) =>
    apiClient.delete<{ deleted: true; id: string }>(`/shipping/zones/${id}`),
  quote: (payload: QuoteShippingPayload) =>
    apiClient.post<QuoteShippingResponse, QuoteShippingPayload>(
      '/shipping/quote',
      payload,
    ),

  getTree: () => apiClient.get<SenegalRegionTree[]>('/locations/tree'),
  listRegions: (all = true) =>
    apiClient.get<SenegalRegion[]>('/locations/regions', {
      params: { all: all ? 'true' : 'false' },
    }),
  listDepartments: (regionId: string, all = true) =>
    apiClient.get<SenegalDepartment[]>(
      `/locations/regions/${regionId}/departments`,
      { params: { all: all ? 'true' : 'false' } },
    ),
  listCities: (departmentId: string, all = true) =>
    apiClient.get<SenegalCity[]>(
      `/locations/departments/${departmentId}/cities`,
      { params: { all: all ? 'true' : 'false' } },
    ),
  seedSenegal: () =>
    apiClient.post<SeedSenegalResponse>('/locations/seed'),
  createRegion: (payload: { code: string; name: string; position?: number }) =>
    apiClient.post<SenegalRegion>('/locations/regions', payload),
  createDepartment: (payload: {
    code: string;
    name: string;
    regionId: string;
  }) => apiClient.post<SenegalDepartment>('/locations/departments', payload),
  createCity: (payload: { name: string; departmentId: string }) =>
    apiClient.post<SenegalCity>('/locations/cities', payload),
  toggleRegion: (id: string, isActive: boolean) =>
    apiClient.patch<SenegalRegion, { isActive: boolean }>(
      `/locations/regions/${id}/toggle`,
      { isActive },
    ),
  toggleDepartment: (id: string, isActive: boolean) =>
    apiClient.patch<SenegalDepartment, { isActive: boolean }>(
      `/locations/departments/${id}/toggle`,
      { isActive },
    ),
  toggleCity: (id: string, isActive: boolean) =>
    apiClient.patch<SenegalCity, { isActive: boolean }>(
      `/locations/cities/${id}/toggle`,
      { isActive },
    ),
};

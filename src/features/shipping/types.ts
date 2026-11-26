export type DeliveryMode = 'DELIVERY' | 'PICKUP';

export type ShippingZoneScope = 'LOCAL_SENEGAL' | 'INTERNATIONAL';

export interface SenegalCity {
  id: string;
  name: string;
  departmentId: string;
  isActive: boolean;
}

export interface SenegalDepartment {
  id: string;
  code: string;
  name: string;
  regionId: string;
  isActive: boolean;
  cities?: SenegalCity[];
}

export interface SenegalRegion {
  id: string;
  code: string;
  name: string;
  position: number;
  isActive: boolean;
  departments?: SenegalDepartment[];
}

export interface SenegalRegionTree extends SenegalRegion {
  departments: (SenegalDepartment & { cities: SenegalCity[] })[];
}

export interface ShippingZone {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  scope: ShippingZoneScope;
  fee: number;
  freeFrom: number | null;
  delayLabel: string;
  allowCod: boolean;
  isActive: boolean;
  position: number;
  countries: string[];
  regions: { id: string; code: string; name: string }[];
  departments: { id: string; code: string; name: string; regionId: string }[];
  cities: { id: string; name: string; departmentId: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface ShippingZonePayload {
  name: string;
  description?: string;
  scope: ShippingZoneScope;
  fee: number;
  freeFrom?: number | null;
  delayLabel: string;
  allowCod: boolean;
  isActive: boolean;
  position: number;
  countries?: string[];
  regionIds?: string[];
  departmentIds?: string[];
  cityIds?: string[];
}

export interface QuoteShippingPayload {
  deliveryMode: DeliveryMode;
  shippingZoneId?: string;
  regionId?: string;
  departmentId?: string;
  cityId?: string;
  country?: string;
  itemsSubtotal: number;
}

export interface QuoteShippingResponse {
  deliveryMode: DeliveryMode;
  shippingZoneId: string | null;
  shippingZoneName: string;
  fee: number;
  baseFee: number;
  freeFrom: number | null;
  isFreeShipping: boolean;
  delayLabel: string;
  allowCod: boolean;
  pickupAddress: string | null;
  resolvedLocation: {
    regionName: string | null;
    departmentName: string | null;
    cityName: string | null;
  } | null;
}

export interface SeedSenegalResponse {
  regions: number;
  departments: number;
  zonesCreated: number;
}

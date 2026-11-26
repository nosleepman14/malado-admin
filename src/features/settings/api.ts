import { apiClient } from '@/lib/api-client';
import type { StoreSettings, UpdateSettingsPayload } from './types';

export const settingsApi = {
  getAdmin: () => apiClient.get<StoreSettings>('/settings'),
  update: (payload: UpdateSettingsPayload) =>
    apiClient.patch<StoreSettings, UpdateSettingsPayload>('/settings', payload),
};

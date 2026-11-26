import { apiClient } from '@/lib/api-client';
import type { StaffUser } from '@/stores/useAuthStore';
import type {
  AdminUpdateUserPayload,
  PaginatedUsersResponse,
  UpdateMyProfilePayload,
  UsersQueryParams,
} from './types';

export const usersApi = {
  list: (params: UsersQueryParams = {}) => {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== '') clean[k] = v;
    }
    return apiClient.get<PaginatedUsersResponse>('/users', {
      params: clean,
    });
  },
  adminUpdate: (id: string, payload: AdminUpdateUserPayload) =>
    apiClient.patch<StaffUser, AdminUpdateUserPayload>(`/users/${id}`, payload),
  updateMe: (payload: UpdateMyProfilePayload) =>
    apiClient.patch<StaffUser, UpdateMyProfilePayload>('/users/me', payload),
};

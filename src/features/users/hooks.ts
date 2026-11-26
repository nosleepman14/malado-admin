import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { useAuthStore } from '@/stores/useAuthStore';
import { usersApi } from './api';
import type {
  AdminUpdateUserPayload,
  UpdateMyProfilePayload,
  UsersQueryParams,
} from './types';

export function useUsersQuery(
  paramsOrPage: UsersQueryParams | number = { page: 1, limit: 20 },
  limitArg = 20,
) {
  const params: UsersQueryParams =
    typeof paramsOrPage === 'number'
      ? { page: paramsOrPage, limit: limitArg }
      : paramsOrPage;
  return useQuery({
    queryKey: queryKeys.users.list(params as Record<string, unknown>),
    queryFn: () => usersApi.list(params),
  });
}

export function useAdminUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AdminUpdateUserPayload;
    }) => usersApi.adminUpdate(id, payload),
    onSuccess: (updated) => {
      qc.invalidateQueries({ queryKey: queryKeys.users.all });
      const label = updated.email || updated.phone || 'Compte';
      toast.success(`Compte « ${label} » mis à jour`);
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

export function useUpdateMyProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateMyProfilePayload) => usersApi.updateMe(payload),
    onSuccess: (updated) => {
      useAuthStore.getState().setUser(updated);
      qc.setQueryData(queryKeys.me, updated);
      qc.invalidateQueries({ queryKey: queryKeys.users.all });
      toast.success('Profil mis à jour');
    },
    onError: (err) => toast.error(extractApiError(err)),
  });
}

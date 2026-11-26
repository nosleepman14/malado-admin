import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ROUTES } from '@/config/routes';
import { extractApiError } from '@/lib/format';
import { queryKeys } from '@/lib/query-keys';
import { isStaffRole, useAuthStore } from '@/stores/useAuthStore';
import { authApi } from './api';
import type {
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
} from './types';

interface LocationWithFrom {
  from?: { pathname?: string; search?: string };
}

export function resolveRedirectTarget(state: unknown): string {
  const from = (state as LocationWithFrom | null)?.from;
  if (
    from?.pathname &&
    from.pathname.startsWith('/') &&
    !from.pathname.startsWith('//') &&
    from.pathname !== ROUTES.LOGIN
  ) {
    return `${from.pathname}${from.search ?? ''}`;
  }
  return ROUTES.DASHBOARD;
}

export function useMeQuery() {
  const accessToken = useAuthStore((s) => s.accessToken);
  const setUser = useAuthStore((s) => s.setUser);
  const clearSession = useAuthStore((s) => s.clearSession);
  const qc = useQueryClient();

  return useQuery({
    queryKey: queryKeys.me,
    enabled: Boolean(accessToken),
    queryFn: async () => {
      try {
        const user = await authApi.me();
        if (!isStaffRole(user.role)) {
          clearSession();
          qc.clear();
          throw new Error('Accès réservé à l’équipe MALADO');
        }
        setUser(user);
        return user;
      } catch (err) {
        const status = (err as { response?: { status?: number } })?.response
          ?.status;
        if (status === 401 || status === 403) {
          clearSession();
          qc.clear();
        }
        throw err;
      }
    },
  });
}

export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (payload: LoginPayload) => {
      const res = await authApi.login(payload);
      if (!isStaffRole(res.user.role)) {
        throw new Error(
          'Accès refusé : ce portail est réservé aux administrateurs et agents.',
        );
      }
      return res;
    },
    onSuccess: (res) => {
      setSession(res.user, res.tokens);
      qc.setQueryData(queryKeys.me, res.user);
      toast.success(
        `Dalal ak jàmm, ${res.user.profile?.firstName || res.user.email || 'équipe MALADO'}`,
      );
      navigate(resolveRedirectTarget(location.state), { replace: true });
    },
    onError: (err) => {
      toast.error(extractApiError(err, 'Identifiants invalides'));
    },
  });
}

export function useLogout() {
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const clearSession = useAuthStore((s) => s.clearSession);
  const qc = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async () => {
      try {
        await authApi.logout(refreshToken);
      } catch {
        // Ignore network error during logout so local session is always cleared.
      }
    },
    onSettled: () => {
      clearSession();
      qc.clear();
      toast.info('Session fermée');
      navigate(ROUTES.LOGIN, { replace: true });
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: (payload: ForgotPasswordPayload) =>
      authApi.forgotPassword(payload),
    onSuccess: (res) => {
      toast.success(res.message);
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (payload: ResetPasswordPayload) =>
      authApi.resetPassword(payload),
    onSuccess: (res) => {
      toast.success(res.message);
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (payload: ChangePasswordPayload) =>
      authApi.changePassword(payload),
    onSuccess: (res) => {
      toast.success(res.message);
    },
    onError: (err) => {
      toast.error(extractApiError(err));
    },
  });
}

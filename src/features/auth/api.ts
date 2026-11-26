import { apiClient } from '@/lib/api-client';
import type { StaffUser } from '@/stores/useAuthStore';
import type {
  AuthResponse,
  ChangePasswordPayload,
  ForgotPasswordPayload,
  LoginPayload,
  ResetPasswordPayload,
} from './types';

export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<AuthResponse, LoginPayload>('/auth/login', payload),
  me: () => apiClient.get<StaffUser>('/users/me'),
  logout: (refreshToken?: string | null) =>
    apiClient.post<{ message: string }>('/auth/logout', {
      refreshToken: refreshToken ?? undefined,
    }),
  forgotPassword: (payload: ForgotPasswordPayload) =>
    apiClient.post<{ message: string }, ForgotPasswordPayload>(
      '/auth/forgot-password',
      payload,
    ),
  resetPassword: (payload: ResetPasswordPayload) =>
    apiClient.post<{ message: string }, ResetPasswordPayload>(
      '/auth/reset-password',
      payload,
    ),
  changePassword: (payload: ChangePasswordPayload) =>
    apiClient.post<{ message: string }, ChangePasswordPayload>(
      '/auth/change-password',
      payload,
    ),
};

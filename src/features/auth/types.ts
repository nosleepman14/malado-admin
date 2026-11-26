import type { AuthTokens, StaffUser } from '@/stores/useAuthStore';

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface AuthResponse {
  user: StaffUser;
  tokens: AuthTokens;
}

export interface ForgotPasswordPayload {
  identifier: string;
  channel?: 'EMAIL' | 'SMS';
}

export interface ResetPasswordPayload {
  identifier: string;
  code: string;
  newPassword: string;
}

export interface ChangePasswordPayload {
  currentPassword?: string;
  newPassword: string;
}

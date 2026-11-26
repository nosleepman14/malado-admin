import { beforeEach, describe, expect, it } from 'vitest';
import {
  type AuthTokens,
  type StaffUser,
  isStaffRole,
  useAuthStore,
} from './useAuthStore';

const sampleUser: StaffUser = {
  id: 'u-1',
  email: 'amina@malado.sn',
  phone: '+221770001122',
  role: 'ADMIN',
  isActive: true,
  emailVerifiedAt: null,
  phoneVerifiedAt: null,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  profile: {
    id: 'p-1',
    firstName: 'Amina',
    lastName: 'Diop',
    birthDate: null,
    gender: 'FEMALE',
    address: null,
    city: 'Dakar',
    country: 'SN',
    avatarUrl: null,
    language: 'FR',
    marketingOptIn: false,
    loyaltyPoints: 0,
    loyaltyTier: 'GOLD',
  },
};

const sampleTokens: AuthTokens = {
  accessToken: 'jwt-access',
  refreshToken: 'jwt-refresh',
  expiresIn: '30d',
};

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('validates staff roles only for ADMIN and AGENT', () => {
    expect(isStaffRole('ADMIN')).toBe(true);
    expect(isStaffRole('AGENT')).toBe(true);
    expect(isStaffRole('CLIENT')).toBe(false);
    expect(isStaffRole(null)).toBe(false);
    expect(isStaffRole(undefined)).toBe(false);
  });

  it('stores session, updates user, and clears session', () => {
    useAuthStore.getState().setSession(sampleUser, sampleTokens);
    expect(useAuthStore.getState().user?.email).toBe('amina@malado.sn');
    expect(useAuthStore.getState().accessToken).toBe('jwt-access');
    expect(useAuthStore.getState().refreshToken).toBe('jwt-refresh');

    const promoted = { ...sampleUser, role: 'AGENT' as const };
    useAuthStore.getState().setUser(promoted);
    expect(useAuthStore.getState().user?.role).toBe('AGENT');
    expect(useAuthStore.getState().accessToken).toBe('jwt-access');

    useAuthStore.getState().clearSession();
    expect(useAuthStore.getState().user).toBeNull();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().refreshToken).toBeNull();
  });

  it('persists staff auth session in sessionStorage and purges legacy localStorage entry (F-10)', () => {
    window.localStorage.setItem('malado-admin-auth', '{"legacy":true}');
    useAuthStore.getState().setSession(sampleUser, sampleTokens);

    expect(window.sessionStorage.getItem('malado-admin-auth')).toContain(
      'jwt-access',
    );

    useAuthStore.getState().clearSession();
    expect(window.localStorage.getItem('malado-admin-auth')).toBeNull();
    expect(window.sessionStorage.getItem('malado-admin-auth')).toBeNull();
  });
});

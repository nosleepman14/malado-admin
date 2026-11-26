import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { type StaffUser, useAuthStore } from '@/stores/useAuthStore';
import { useAuth } from './useAuth';

function makeUser(role: StaffUser['role']): StaffUser {
  return {
    id: 'u-1',
    email: 'dev@malado.sn',
    phone: null,
    role,
    isActive: true,
    emailVerifiedAt: null,
    phoneVerifiedAt: null,
    lastLoginAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    profile: null,
  };
}

describe('useAuth facade hook', () => {
  afterEach(() => {
    act(() => {
      useAuthStore.getState().clearSession();
    });
  });

  it('reports unauthenticated state when store is empty', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin).toBe(false);
    expect(result.current.isAgent).toBe(false);
    expect(result.current.isStaff).toBe(false);
    expect(result.current.role).toBeNull();
  });

  it('rejects CLIENT as staff/authenticated even with token', () => {
    act(() => {
      useAuthStore.getState().setSession(makeUser('CLIENT'), {
        accessToken: 'tok',
        refreshToken: 'ref',
        expiresIn: '30d',
      });
    });

    const { result } = renderHook(() => useAuth());
    expect(result.current.isStaff).toBe(false);
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.role).toBe('CLIENT');
  });

  it('exposes accurate flags for AGENT and ADMIN', () => {
    act(() => {
      useAuthStore.getState().setSession(makeUser('AGENT'), {
        accessToken: 'tok-1',
        refreshToken: 'ref-1',
        expiresIn: '30d',
      });
    });

    const { result } = renderHook(() => useAuth());
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.isStaff).toBe(true);
    expect(result.current.isAgent).toBe(true);
    expect(result.current.isAdmin).toBe(false);

    act(() => {
      useAuthStore.getState().setUser(makeUser('ADMIN'));
    });

    expect(result.current.isAdmin).toBe(true);
    expect(result.current.isAgent).toBe(false);
  });
});

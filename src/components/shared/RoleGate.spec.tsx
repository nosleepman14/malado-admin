import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { type StaffUser, useAuthStore } from '@/stores/useAuthStore';
import { RoleGate } from './RoleGate';

function setMockRole(role: StaffUser['role'] | null) {
  if (!role) {
    useAuthStore.getState().clearSession();
    return;
  }
  useAuthStore.getState().setUser({
    id: 'user-1',
    email: 'staff@malado.sn',
    phone: null,
    role,
    isActive: true,
    emailVerifiedAt: null,
    phoneVerifiedAt: null,
    lastLoginAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    profile: null,
  });
}

describe('RoleGate', () => {
  afterEach(() => {
    cleanup();
    useAuthStore.getState().clearSession();
  });

  it('renders children when user role is allowed', () => {
    setMockRole('ADMIN');
    render(
      <RoleGate allow={['ADMIN']}>
        <span>Action sensible</span>
      </RoleGate>,
    );
    expect(screen.getByText('Action sensible')).toBeInTheDocument();
  });

  it('renders fallback or nothing when user role is not allowed', () => {
    setMockRole('AGENT');
    render(
      <RoleGate allow={['ADMIN']} fallback={<span>Accès restreint</span>}>
        <span>Action sensible</span>
      </RoleGate>,
    );
    expect(screen.queryByText('Action sensible')).not.toBeInTheDocument();
    expect(screen.getByText('Accès restreint')).toBeInTheDocument();
  });
});

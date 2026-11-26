import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { ROUTES } from '@/config/routes';
import { type StaffUser, useAuthStore } from '@/stores/useAuthStore';
import { ProtectedRoute } from './ProtectedRoute';

function makeUser(role: StaffUser['role']): StaffUser {
  return {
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
  };
}

function LoginSpy() {
  const location = useLocation();
  const fromPath =
    (location.state as { from?: { pathname?: string } } | null)?.from
      ?.pathname ?? '';
  return <div data-testid="login-page">Login:{fromPath}</div>;
}

function renderWithRouter(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path={ROUTES.LOGIN} element={<LoginSpy />} />
        <Route
          path={ROUTES.DASHBOARD}
          element={
            <ProtectedRoute>
              <div>Tableau de bord</div>
            </ProtectedRoute>
          }
        />
        <Route
          path={ROUTES.AUDIT_LOGS}
          element={
            <ProtectedRoute requireAdmin>
              <div>Journal audit</div>
            </ProtectedRoute>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    cleanup();
    useAuthStore.getState().clearSession();
  });

  it('redirects unauthenticated users to /login preserving state.from', () => {
    renderWithRouter(ROUTES.AUDIT_LOGS);
    expect(screen.getByTestId('login-page')).toHaveTextContent(
      `Login:${ROUTES.AUDIT_LOGS}`,
    );
  });

  it('blocks CLIENT role and redirects to /login', () => {
    useAuthStore.getState().setSession(makeUser('CLIENT'), {
      accessToken: 'token',
      refreshToken: 'refresh',
      expiresIn: '30d',
    });

    renderWithRouter(ROUTES.DASHBOARD);
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('allows AGENT on staff routes but redirects AGENT from admin-only routes to dashboard', () => {
    useAuthStore.getState().setSession(makeUser('AGENT'), {
      accessToken: 'token',
      refreshToken: 'refresh',
      expiresIn: '30d',
    });

    renderWithRouter(ROUTES.AUDIT_LOGS);
    expect(screen.queryByText('Journal audit')).not.toBeInTheDocument();
    expect(screen.getByText('Tableau de bord')).toBeInTheDocument();
  });

  it('allows ADMIN on requireAdmin routes', () => {
    useAuthStore.getState().setSession(makeUser('ADMIN'), {
      accessToken: 'token',
      refreshToken: 'refresh',
      expiresIn: '30d',
    });

    renderWithRouter(ROUTES.AUDIT_LOGS);
    expect(screen.getByText('Journal audit')).toBeInTheDocument();
  });
});

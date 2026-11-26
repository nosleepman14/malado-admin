import { isStaffRole, useAuthStore } from '@/stores/useAuthStore';

export function useAuth() {
  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);

  const role = user?.role ?? null;
  const isAdmin = role === 'ADMIN';
  const isAgent = role === 'AGENT';
  const isStaff = isStaffRole(role);
  const isAuthenticated = Boolean(accessToken && user && isStaff);

  return {
    user,
    role,
    isAdmin,
    isAgent,
    isStaff,
    isAuthenticated,
    accessToken,
  };
}

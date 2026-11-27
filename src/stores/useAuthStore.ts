import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';

const STORAGE_KEY = 'malado-admin-auth';

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
};

function getSessionStorage(): StateStorage {
  if (typeof window === 'undefined') {
    return noopStorage;
  }
  try {
    window.localStorage?.removeItem(STORAGE_KEY);
    return window.sessionStorage ?? noopStorage;
  } catch {
    return noopStorage;
  }
}

export type UserRole = 'ADMIN' | 'AGENT' | 'CLIENT';

export interface StaffProfile {
  id: string;
  firstName: string | null;
  lastName: string | null;
  birthDate: string | null;
  gender: 'MALE' | 'FEMALE' | null;
  address: string | null;
  city: string | null;
  country: string | null;
  avatarUrl: string | null;
  language: 'FR' | 'EN';
  marketingOptIn: boolean;
  loyaltyPoints: number;
  loyaltyTier: 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
}

export interface StaffUser {
  id: string;
  email: string | null;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  emailVerifiedAt: string | null;
  phoneVerifiedAt: string | null;
  lastLoginAt: string | null;
  createdAt: string;
  profile: StaffProfile | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export function isStaffRole(role?: UserRole | null): boolean {
  return role === 'ADMIN' || role === 'AGENT';
}

interface AuthState {
  user: StaffUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  setSession: (user: StaffUser, tokens: AuthTokens) => void;
  setUser: (user: StaffUser) => void;
  clearSession: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      setSession: (user, tokens) =>
        set({
          user,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        }),
      setUser: (user) => set({ user }),
      clearSession: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
        });
        if (typeof window !== 'undefined') {
          try {
            window.localStorage?.removeItem(STORAGE_KEY);
            window.sessionStorage?.removeItem(STORAGE_KEY);
          } catch {
            // ignore storage errors
          }
        }
      },
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(getSessionStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
      }),
    },
  ),
);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemePref = 'ebene' | 'ivoire' | 'auto';
export type ResolvedTheme = 'ebene' | 'ivoire';

export function resolveTheme(pref: ThemePref): ResolvedTheme {
  if (pref !== 'auto') return pref;
  if (typeof window === 'undefined') return 'ebene';
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'ebene'
    : 'ivoire';
}

export function applyThemeToDom(pref: ThemePref): ResolvedTheme {
  const resolved = resolveTheme(pref);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.classList.toggle('dark', resolved === 'ebene');
  }
  return resolved;
}

interface ThemeState {
  theme: ThemePref;
  setTheme: (theme: ThemePref) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'ebene',
      setTheme: (theme) => {
        applyThemeToDom(theme);
        set({ theme });
      },
    }),
    {
      name: 'malado-admin-theme',
      onRehydrateStorage: () => (state) => {
        if (state) applyThemeToDom(state.theme);
      },
    },
  ),
);

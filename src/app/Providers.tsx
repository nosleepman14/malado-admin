import { type ReactNode, useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { queryClient } from '@/lib/query-client';
import { rehydrateAdminSession } from '@/lib/api-client';
import { useAuthStore } from '@/stores/useAuthStore';
import { applyThemeToDom, useThemeStore } from '@/stores/useThemeStore';
import { AppErrorBoundary } from './AppErrorBoundary';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const theme = useThemeStore((s) => s.theme);

  useEffect(() => {
    applyThemeToDom(theme);
    if (theme !== 'auto') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => applyThemeToDom('auto');
    mq.addEventListener('change', listener);
    return () => mq.removeEventListener('change', listener);
  }, [theme]);

  useEffect(() => {
    void rehydrateAdminSession();
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== 'malado-admin-auth') return;
      if (!event.newValue) {
        useAuthStore.getState().clearSession();
        queryClient.clear();
        return;
      }
      void Promise.resolve(useAuthStore.persist.rehydrate()).then(() => {
        if (!useAuthStore.getState().accessToken) {
          queryClient.clear();
        }
      });
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <AppErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <BrowserRouter>{children}</BrowserRouter>
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    </AppErrorBoundary>
  );
}

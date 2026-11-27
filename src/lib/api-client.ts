import axios, {
  type AxiosError,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { toast } from 'sonner';
import { env } from './env';
import { type AuthTokens, type StaffUser, useAuthStore } from '@/stores/useAuthStore';

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export const http = axios.create({
  baseURL: env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

http.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(silent = false): Promise<string | null> {
  const { refreshToken, setSession, clearSession } = useAuthStore.getState();

  try {
    const res = await axios.post<{ user: StaffUser; tokens: AuthTokens }>(
      `${env.VITE_API_URL}/auth/refresh`,
      refreshToken ? { refreshToken } : {},
      {
        withCredentials: true,
        headers: { 'Content-Type': 'application/json' },
      },
    );
    setSession(res.data.user, res.data.tokens);
    return res.data.tokens.accessToken;
  } catch {
    clearSession();
    if (!silent) {
      toast.error('Session expirée. Veuillez vous reconnecter.');
    }
    return null;
  }
}

export async function rehydrateAdminSession(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (useAuthStore.getState().accessToken) return;
  await refreshAccessToken(true);
}

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryableRequestConfig | undefined;
    const isAuthRoute = original?.url?.includes('/auth/login') || original?.url?.includes('/auth/refresh');

    if (error.response?.status === 401 && original && !original._retry && !isAuthRoute) {
      original._retry = true;

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const nextToken = await refreshPromise;
      if (nextToken) {
        original.headers.Authorization = `Bearer ${nextToken}`;
        return http(original);
      }
    }

    return Promise.reject(error);
  },
);

export const apiClient = {
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const { data } = await http.get<T>(url, config);
    return data;
  },
  async post<T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const { data } = await http.post<T>(url, body, config);
    return data;
  },
  async patch<T, B = unknown>(
    url: string,
    body?: B,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    const { data } = await http.patch<T>(url, body, config);
    return data;
  },
  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const { data } = await http.delete<T>(url, config);
    return data;
  },
  async upload<T>(url: string, file: File): Promise<T> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await http.post<T>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },
};

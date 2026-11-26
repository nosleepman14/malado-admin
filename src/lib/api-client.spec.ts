import axios, { AxiosError, type AxiosResponse } from 'axios';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildProductPayload,
  toProductFormDefaults,
} from '@/features/products/schemas';
import { promoCodeFormSchema } from '@/features/promotions/schemas';
import { usersApi } from '@/features/users/api';
import { type StaffUser, useAuthStore } from '@/stores/useAuthStore';
import { http } from './api-client';

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    info: vi.fn(),
    success: vi.fn(),
  },
}));

const staffUser: StaffUser = {
  id: 'admin-1',
  email: 'admin@malado.sn',
  phone: null,
  role: 'ADMIN',
  isActive: true,
  emailVerifiedAt: null,
  phoneVerifiedAt: null,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  profile: null,
};

describe('apiClient interceptors', () => {
  const originalAdapter = http.defaults.adapter;

  beforeEach(() => {
    useAuthStore.getState().clearSession();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    http.defaults.adapter = originalAdapter;
    useAuthStore.getState().clearSession();
  });

  it('attaches Authorization Bearer header when accessToken is present', async () => {
    useAuthStore.getState().setSession(staffUser, {
      accessToken: 'token-abc',
      refreshToken: 'ref-abc',
      expiresIn: '30d',
    });

    let seenAuth: unknown;
    http.defaults.adapter = async (config): Promise<AxiosResponse> => {
      seenAuth = config.headers?.Authorization;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { ok: true },
      };
    };

    const res = await http.get('/products');
    expect(seenAuth).toBe('Bearer token-abc');
    expect(res.data).toEqual({ ok: true });
  });

  it('deduplicates concurrent 401 refresh calls (single-flight) and retries requests', async () => {
    useAuthStore.getState().setSession(staffUser, {
      accessToken: 'expired-token',
      refreshToken: 'valid-refresh',
      expiresIn: '30d',
    });

    const postSpy = vi.spyOn(axios, 'post').mockImplementation(async () => {
      await Promise.resolve();
      return {
        data: {
          user: staffUser,
          tokens: {
            accessToken: 'fresh-token',
            refreshToken: 'fresh-refresh',
            expiresIn: '30d',
          },
        },
      };
    });

    http.defaults.adapter = async (config): Promise<AxiosResponse> => {
      if (config.headers?.Authorization === 'Bearer expired-token') {
        throw new AxiosError(
          'Unauthorized',
          'ERR_BAD_RESPONSE',
          config,
          undefined,
          {
            status: 401,
            statusText: 'Unauthorized',
            headers: {},
            config,
            data: { message: 'Token expired' },
          },
        );
      }

      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { url: config.url, ok: true },
      };
    };

    const [res1, res2] = await Promise.all([
      http.get('/products'),
      http.get('/categories'),
    ]);

    expect(postSpy).toHaveBeenCalledTimes(1);
    expect(res1.data).toEqual({ url: '/products', ok: true });
    expect(res2.data).toEqual({ url: '/categories', ok: true });
    expect(useAuthStore.getState().accessToken).toBe('fresh-token');
    expect(useAuthStore.getState().refreshToken).toBe('fresh-refresh');
  });

  it('clears session when refresh fails', async () => {
    useAuthStore.getState().setSession(staffUser, {
      accessToken: 'expired-token',
      refreshToken: 'bad-refresh',
      expiresIn: '30d',
    });

    vi.spyOn(axios, 'post').mockRejectedValue(new Error('Refresh rejected'));

    http.defaults.adapter = async (config) => {
      throw new AxiosError(
        'Unauthorized',
        'ERR_BAD_RESPONSE',
        config,
        undefined,
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config,
          data: {},
        },
      );
    };

    await expect(http.get('/products')).rejects.toThrow();
    expect(useAuthStore.getState().accessToken).toBeNull();
    expect(useAuthStore.getState().user).toBeNull();
  });

  it('forwards clean server filter query params in usersApi.list (G-06)', async () => {
    let seenParams: Record<string, unknown> | undefined;
    http.defaults.adapter = async (config): Promise<AxiosResponse> => {
      seenParams = config.params as Record<string, unknown>;
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: {
          items: [],
          meta: {
            page: 2,
            limit: 20,
            total: 0,
            totalPages: 1,
            staffCount: 0,
            activeCount: 0,
          },
        },
      };
    };

    await usersApi.list({
      page: 2,
      limit: 20,
      search: 'dakar',
      role: 'ADMIN',
      isActive: true,
      loyaltyTier: '',
    });

    expect(seenParams).toEqual({
      page: 2,
      limit: 20,
      search: 'dakar',
      role: 'ADMIN',
      isActive: true,
    });
  });

  it('builds optional 3D model3dUrl payload (null when cleared) and validates promoCodeFormSchema (G-05, G-07)', () => {
    const defaults = toProductFormDefaults(null, '00000000-0000-0000-0000-000000000001');
    const payloadWithout3d = buildProductPayload(
      { ...defaults, nom: 'Montre Fusion', is3dEnabled: true, model3dUrl: '   ' },
      [],
      [],
    );
    expect(payloadWithout3d.model3dUrl).toBeNull();

    const payloadWith3d = buildProductPayload(
      {
        ...defaults,
        nom: 'Montre Fusion',
        is3dEnabled: true,
        model3dUrl: 'https://cdn.malado.fr/models-3d/fusion.glb',
      },
      [],
      [],
    );
    expect(payloadWith3d.model3dUrl).toBe(
      'https://cdn.malado.fr/models-3d/fusion.glb',
    );

    const parsedPromo = promoCodeFormSchema.safeParse({
      code: 'MALADO-VIP',
      description: 'Code partenaire',
      type: 'PERCENT',
      value: 15,
      minOrderAmount: '',
      maxDiscount: '',
      maxUses: '',
      maxUsesPerUser: '',
      startsAt: '2026-11-01',
      endsAt: '2026-12-01',
      partnerName: '',
      partnerCommissionPercent: '',
      isActive: true,
    });
    expect(parsedPromo.success).toBe(true);
  });
});

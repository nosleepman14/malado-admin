import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z
    .string()
    .url('VITE_API_URL doit être une URL valide')
    .default('http://localhost:3000/api/v1'),
  VITE_SITE_URL: z
    .string()
    .url('VITE_SITE_URL doit être une URL valide')
    .optional(),
});

const parsed = envSchema.safeParse({
  VITE_API_URL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1',
  VITE_SITE_URL: import.meta.env.VITE_SITE_URL || undefined,
});

export const env = parsed.success
  ? parsed.data
  : { VITE_API_URL: 'http://localhost:3000/api/v1', VITE_SITE_URL: undefined };

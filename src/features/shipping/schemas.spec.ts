import { describe, expect, it } from 'vitest';
import { parseCountryCodes, shippingZoneFormSchema } from './schemas';

describe('shippingZoneFormSchema & helpers', () => {
  it('validates a valid Sénégal shipping zone payload', () => {
    const res = shippingZoneFormSchema.safeParse({
      name: 'Dakar & Banlieue',
      description: 'Livraison express Dakar',
      scope: 'LOCAL_SENEGAL',
      fee: 2000,
      freeFrom: '50000',
      delayLabel: 'Livré en 24 h',
      allowCod: true,
      isActive: true,
      position: 1,
      countriesText: '',
    });
    expect(res.success).toBe(true);
  });

  it('rejects invalid freeFrom thresholds', () => {
    const res = shippingZoneFormSchema.safeParse({
      name: 'Thiès',
      description: '',
      scope: 'LOCAL_SENEGAL',
      fee: 3500,
      freeFrom: '0',
      delayLabel: '24 à 48 h',
      allowCod: true,
      isActive: true,
      position: 2,
      countriesText: '',
    });
    expect(res.success).toBe(false);
  });

  it('normalizes and deduplicates ISO-2 country codes', () => {
    expect(parseCountryCodes('fr, us; ca fr invalid 12')).toEqual([
      'FR',
      'US',
      'CA',
    ]);
  });
});

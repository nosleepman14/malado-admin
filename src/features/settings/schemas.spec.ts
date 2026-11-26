import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SETTINGS_FORM_VALUES,
  settingsFormSchema,
  settingsToFormValues,
} from './schemas';
import type { StoreSettings } from './types';

describe('settingsFormSchema', () => {
  it('accepts valid dynamic store settings', () => {
    const parsed = settingsFormSchema.safeParse(DEFAULT_SETTINGS_FORM_VALUES);
    expect(parsed.success).toBe(true);
  });

  it('rejects non-increasing loyalty thresholds (Silver >= Gold or Gold >= Platinum)', () => {
    const bad = settingsFormSchema.safeParse({
      ...DEFAULT_SETTINGS_FORM_VALUES,
      loyaltySilverMin: 600,
      loyaltyGoldMin: 500,
    });
    expect(bad.success).toBe(false);

    const badPlat = settingsFormSchema.safeParse({
      ...DEFAULT_SETTINGS_FORM_VALUES,
      loyaltyGoldMin: 2000,
      loyaltyPlatinumMin: 1500,
    });
    expect(badPlat.success).toBe(false);
  });

  it('rejects empty enabledPaymentMethods', () => {
    const res = settingsFormSchema.safeParse({
      ...DEFAULT_SETTINGS_FORM_VALUES,
      enabledPaymentMethods: [],
    });
    expect(res.success).toBe(false);
  });

  it('maps API StoreSettings cleanly into form values', () => {
    const sample: StoreSettings = {
      id: 'default',
      storeName: 'MALADO Dakar',
      tagline: 'Haute Horlogerie',
      whatsappPhone: '221770806555',
      supportEmail: 'contact@malado.fr',
      pickupEnabled: true,
      deliveryEnabled: true,
      pickupAddress: 'Amitié 2',
      pickupHours: '10h-19h',
      currency: 'XOF',
      loyaltyEnabled: true,
      loyaltyPointsPerAmount: 2,
      loyaltyAmountStep: 1000,
      loyaltyPointValueFcfa: 10,
      loyaltySilverMin: 100,
      loyaltyGoldMin: 500,
      loyaltyPlatinumMin: 1500,
      coffretEssentielSupplement: 0,
      coffretPremiumSupplement: 6000,
      coffretPrestigeSupplement: 15000,
      coffretTwoItemsDiscount: 10,
      coffretThreePlusDiscount: 15,
      enabledPaymentMethods: ['WAVE', 'COD'],
      paymentProviderRouting: { WAVE: 'WAVE_DIRECT', COD: 'COD' },
      defaultPaymentProvider: 'DEXPAY',
      reviewsEnabled: true,
      reviewsAutoApprove: true,
      waitlistAutoNotifyOnRestock: true,
      orderNotificationsEnabled: true,
      updatedById: null,
      createdAt: '2026-11-21T00:00:00.000Z',
      updatedAt: '2026-11-21T00:00:00.000Z',
    };

    const mapped = settingsToFormValues(sample);
    expect(mapped.routeWave).toBe('WAVE_DIRECT');
    expect(mapped.routeOrangeMoney).toBe('DEXPAY');
    expect(mapped.reviewsAutoApprove).toBe(true);
  });
});

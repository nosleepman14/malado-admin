import { describe, expect, it } from 'vitest';
import {
  extractApiError,
  formatFCFA,
  formatPercent,
  toDateInputValue,
} from './format';

describe('format utilities', () => {
  it('formats FCFA amounts and returns em-dash for nullish/non-finite', () => {
    expect(formatFCFA(null)).toBe('—');
    expect(formatFCFA(undefined)).toBe('—');
    expect(formatFCFA(Number.NaN)).toBe('—');
    expect(formatFCFA(55000)).toMatch(/55\s000\sFCFA/);
    expect(formatFCFA(12500.6)).toMatch(/12\s501\sFCFA/);
  });

  it('formats percentages in French decimal style', () => {
    expect(formatPercent(null)).toBe('—');
    expect(formatPercent(15)).toBe('15,0 %');
    expect(formatPercent(33.34)).toBe('33,3 %');
  });

  it('extracts API error messages from Axios-like errors and arrays', () => {
    expect(
      extractApiError({
        response: { data: { message: ['Champ requis', 'Prix invalide'] } },
      }),
    ).toBe('Champ requis · Prix invalide');

    expect(
      extractApiError({
        response: { data: { message: 'Accès refusé' } },
      }),
    ).toBe('Accès refusé');

    expect(extractApiError(new Error('Network down'))).toBe('Network down');
    expect(extractApiError(null, 'Erreur par défaut')).toBe(
      'Erreur par défaut',
    );
  });

  it('converts ISO timestamps to YYYY-MM-DD date input strings', () => {
    expect(toDateInputValue(null)).toBe('');
    expect(toDateInputValue('2026-11-20T18:30:00.000Z')).toBe('2026-11-20');
  });
});

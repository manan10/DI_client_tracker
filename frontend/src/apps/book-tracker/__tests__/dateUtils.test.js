import { describe, it, expect } from 'vitest';
import { getLocalTodayKey } from '../utils/dateUtils';

describe('getLocalTodayKey', () => {
  it('formats a Date as YYYY-MM-DD in local time', () => {
    const sample = new Date(2026, 0, 5, 23, 59, 0); // Jan 5, 2026 local
    expect(getLocalTodayKey(sample)).toBe('2026-01-05');
  });

  it('zero-pads single-digit months and days', () => {
    const sample = new Date(2026, 8, 9, 10, 0, 0); // Sep 9, 2026
    expect(getLocalTodayKey(sample)).toBe('2026-09-09');
  });
});

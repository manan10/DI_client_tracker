import { describe, it, expect } from 'vitest';
import { getWalletColor, WALLET_PALETTES } from '../components/Dashboard/walletUtils';

describe('getWalletColor', () => {
  it('returns palette by numeric index modulo palette length', () => {
    expect(getWalletColor('any', 0)).toBe(WALLET_PALETTES[0]);
    expect(getWalletColor('any', WALLET_PALETTES.length)).toBe(WALLET_PALETTES[0]);
  });

  it('returns deterministic palette for string identifier', () => {
    const first = getWalletColor('HDFC UPI');
    const second = getWalletColor('HDFC UPI');
    expect(first).toBe(second);
    expect(WALLET_PALETTES).toContain(first);
  });
});

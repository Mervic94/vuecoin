import { describe, expect, test } from 'bun:test';
import { walletValues } from '../src/lib/wallet-values';

describe('Wallet conversions from configured rates', () => {
  test('uses the current 10 XOF per VUC rate', () => {
    expect(walletValues(500, { vuc_to_xof: 10, vuc_to_usdt: 0.016 }).xof).toBe(5000);
  });
  test('uses the configured USDT rate without treating USDT as USD', () => {
    expect(walletValues(500, { vuc_to_xof: 10, vuc_to_usdt: 0.016 }).usdt).toBe(8);
  });
  test('does not invent a rate when unavailable', () => {
    expect(walletValues(500, null).xof).toBeNull();
  });
  test('refreshing the rate changes the valuation', () => {
    expect(walletValues(500, { vuc_to_xof: 5, vuc_to_usdt: null }).xof).toBe(2500);
  });
  test('empty balances do not generate a welcome bonus', () => {
    expect(walletValues(null, { vuc_to_xof: 10, vuc_to_usdt: 0.016 }).vuc).toBe(0);
  });
});
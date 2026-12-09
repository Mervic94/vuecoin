type Rates = { vuc_to_xof: number | null; vuc_to_usdt: number | null };

export function walletValues(balanceVuc: number | null, rates: Rates | null) {
  const vuc = balanceVuc ?? 0;
  const convert = (rate: number | null | undefined) =>
    typeof rate === 'number' && Number.isFinite(rate) && rate > 0 ? vuc * rate : null;
  return { vuc, xof: convert(rates?.vuc_to_xof), usdt: convert(rates?.vuc_to_usdt) };
}
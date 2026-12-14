/** 118400 -> "118,400". Deterministic, independent of device locale. */
export function formatNumber(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? '-' : '';
  return sign + Math.abs(rounded).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/** plural(1, 'day') -> "1 day", plural(3, 'day') -> "3 days" */
export function plural(count: number, noun: string): string {
  return `${formatNumber(count)} ${noun}${Math.abs(count) === 1 ? '' : 's'}`;
}

export function formatMoney(amount: number, currency: string): string {
  return `${formatNumber(amount)} ${currency}`;
}

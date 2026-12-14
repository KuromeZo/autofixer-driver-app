import type { CostHistory } from '../types';

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2026-08" -> "Aug" */
export function monthLabel(month: string): string {
  return MONTHS[Number(month.slice(5, 7)) - 1]?.slice(0, 3) ?? month;
}

/** "2026-08" -> "August 2026" */
export function monthLongLabel(month: string): string {
  const name = MONTHS[Number(month.slice(5, 7)) - 1];
  return name ? `${name} ${month.slice(0, 4)}` : month;
}

export interface CostSummary {
  total: number;
  average: number;
  max: number;
  /** Month with the highest spending, YYYY-MM, or null when there is no data. */
  maxMonth: string | null;
}

export function summarizeCosts({ months }: CostHistory): CostSummary {
  if (months.length === 0) return { total: 0, average: 0, max: 0, maxMonth: null };
  const total = months.reduce((sum, m) => sum + m.amount, 0);
  const top = months.reduce((best, m) => (m.amount > best.amount ? m : best));
  return { total, average: total / months.length, max: top.amount, maxMonth: top.month };
}

import type { CostHistory } from '../types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-08" -> "Aug" */
export function monthLabel(month: string): string {
  const index = Number(month.slice(5, 7)) - 1;
  return MONTHS[index] ?? month;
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

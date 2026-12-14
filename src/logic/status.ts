import type { CategoryId, ReminderItem, Status } from '../types';
import { formatNumber, plural } from './format';

/** When an item stops being "ok". Wear is overdue from `overdueWear`. */
export const THRESHOLDS = {
  soonDays: 30,
  soonKm: 1000,
  soonWear: 70,
  overdueWear: 90,
} as const;

export interface Assessment {
  status: Status;
  /** Higher = more urgent. 0 = just entered the "soon" window, 1 = due now. */
  urgency: number;
  reason: string;
}

export interface StatusContext {
  /** YYYY-MM-DD */
  today: string;
  mileageKm: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const STATUS_RANK: Record<Status, number> = { ok: 0, soon: 1, overdue: 2 };

/** Legal documents (insurance, inspection) go first within the same status. */
const CATEGORY_PRIORITY: Record<CategoryId, number> = { documents: 1, service: 0, parts: 0 };

/** Whole days from `from` to `to` (both YYYY-MM-DD, parsed as UTC). */
export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);
}

function assessDate(daysLeft: number): Assessment {
  const urgency = 1 - daysLeft / THRESHOLDS.soonDays;
  if (daysLeft < 0) return { status: 'overdue', urgency, reason: `Overdue by ${plural(-daysLeft, 'day')}` };
  if (daysLeft === 0) return { status: 'soon', urgency, reason: 'Due today' };
  const status = daysLeft <= THRESHOLDS.soonDays ? 'soon' : 'ok';
  return { status, urgency, reason: `Due in ${plural(daysLeft, 'day')}` };
}

function assessKm(kmLeft: number): Assessment {
  const urgency = 1 - kmLeft / THRESHOLDS.soonKm;
  if (kmLeft < 0) return { status: 'overdue', urgency, reason: `Overdue by ${formatNumber(-kmLeft)} km` };
  const status = kmLeft <= THRESHOLDS.soonKm ? 'soon' : 'ok';
  return { status, urgency, reason: `${formatNumber(kmLeft)} km left` };
}

function assessWear(wear: number): Assessment {
  const { soonWear, overdueWear } = THRESHOLDS;
  const urgency = (wear - soonWear) / (overdueWear - soonWear);
  if (wear >= overdueWear) return { status: 'overdue', urgency, reason: `${wear}% worn, replace now` };
  return { status: wear >= soonWear ? 'soon' : 'ok', urgency, reason: `${wear}% worn` };
}

type Ranked = Pick<Assessment, 'status' | 'urgency'>;

/** Positive if `a` is more urgent than `b`: status first, then urgency. */
function compareAssessments(a: Ranked, b: Ranked): number {
  return STATUS_RANK[a.status] - STATUS_RANK[b.status] || a.urgency - b.urgency;
}

/** Positive if reminder `a` is more urgent than `b`: status, then legal priority, then urgency. */
export function compareReminders(a: Ranked & { category: CategoryId }, b: Ranked & { category: CategoryId }): number {
  return (
    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
    CATEGORY_PRIORITY[a.category] - CATEGORY_PRIORITY[b.category] ||
    a.urgency - b.urgency
  );
}

/**
 * Status of one item. When an item is tracked in several ways
 * (e.g. oil: date and km), the most urgent one wins.
 */
export function assessItem(item: ReminderItem, ctx: StatusContext): Assessment {
  const checks: Assessment[] = [];
  if (item.dueDate !== undefined) checks.push(assessDate(daysBetween(ctx.today, item.dueDate)));
  if (item.dueKm !== undefined) checks.push(assessKm(item.dueKm - ctx.mileageKm));
  if (item.wearPercent !== undefined) checks.push(assessWear(item.wearPercent));

  if (checks.length === 0) return { status: 'ok', urgency: 0, reason: 'Not tracked' };
  return checks.reduce((worst, next) => (compareAssessments(next, worst) > 0 ? next : worst));
}

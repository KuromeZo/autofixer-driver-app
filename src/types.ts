export type CategoryId = 'documents' | 'service' | 'parts';

export type Status = 'overdue' | 'soon' | 'ok';

export interface Category {
  id: CategoryId;
  label: string;
}

export interface Vehicle {
  make: string;
  model: string;
  engine: string;
  year: number;
  mileageKm: number;
  /** Fixed "today" (YYYY-MM-DD) so due dates in the demo data stay meaningful. */
  today: string;
}

/**
 * Something the driver must keep track of. An item can be tracked by date,
 * by odometer reading, by wear, or by date and km together (whichever comes first).
 */
export interface ReminderItem {
  id: string;
  category: CategoryId;
  title: string;
  note?: string;
  /** YYYY-MM-DD */
  dueDate?: string;
  /** Odometer reading (km) at which the item is due. */
  dueKm?: number;
  /** 0–100, how worn the part is. */
  wearPercent?: number;
}

export interface Tip {
  id: string;
  title: string;
  text: string;
}

export interface MonthlyCost {
  /** YYYY-MM */
  month: string;
  amount: number;
}

export interface CostHistory {
  currency: string;
  months: MonthlyCost[];
}

/** User actions on top of the static data. Order of `snoozedIds` = order of snoozing. */
export interface RemindersState {
  doneIds: string[];
  snoozedIds: string[];
}

export type RemindersAction =
  | { type: 'done'; id: string }
  | { type: 'snooze'; id: string }
  | { type: 'reset' };

/** A reminder with everything the UI needs, computed from data + state. */
export interface ReminderView extends ReminderItem {
  status: Status;
  /** Higher = more urgent. Used to sort within the same status. */
  urgency: number;
  /** Short human-readable reason, e.g. "Due in 15 days" or "600 km left". */
  reason: string;
  snoozed: boolean;
}

export interface RingProgress {
  category: CategoryId;
  label: string;
  okCount: number;
  total: number;
  /** 0–1 */
  progress: number;
}

import type { ReminderItem, ReminderView, RemindersAction, RemindersState } from '../types';
import { assessItem, compareReminders, type StatusContext } from './status';

export const initialRemindersState: RemindersState = { doneIds: [], snoozedIds: [] };

export function remindersReducer(state: RemindersState, action: RemindersAction): RemindersState {
  switch (action.type) {
    case 'done':
      if (state.doneIds.includes(action.id)) return state;
      return {
        doneIds: [...state.doneIds, action.id],
        snoozedIds: state.snoozedIds.filter((id) => id !== action.id),
      };
    case 'snooze':
      if (state.doneIds.includes(action.id) || state.snoozedIds.includes(action.id)) return state;
      return { ...state, snoozedIds: [...state.snoozedIds, action.id] };
    case 'reset':
      return initialRemindersState;
  }
}

/** Data + user actions -> what the UI shows. Items marked done count as ok. */
export function buildReminderViews(items: ReminderItem[], state: RemindersState, ctx: StatusContext): ReminderView[] {
  return items.map((item) => {
    const assessment = state.doneIds.includes(item.id)
      ? { status: 'ok' as const, urgency: 0, reason: 'Done' }
      : assessItem(item, ctx);
    return { ...item, ...assessment, snoozed: state.snoozedIds.includes(item.id) };
  });
}

/**
 * Items that need attention: most urgent first (legal documents first within a status),
 * snoozed ones at the bottom in the order they were snoozed (latest last).
 */
export function attentionList(views: ReminderView[], state: RemindersState): ReminderView[] {
  const pending = views.filter((view) => view.status !== 'ok');
  const active = pending.filter((view) => !view.snoozed).sort((a, b) => compareReminders(b, a));
  const snoozed = pending
    .filter((view) => view.snoozed)
    .sort((a, b) => state.snoozedIds.indexOf(a.id) - state.snoozedIds.indexOf(b.id));
  return [...active, ...snoozed];
}

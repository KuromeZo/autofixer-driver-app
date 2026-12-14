import { useMemo, useReducer } from 'react';

import { categories, reminders, vehicle } from '@/data';
import { attentionList, buildReminderViews, initialRemindersState, remindersReducer } from '@/logic/reminders';
import { isAllSet, ringProgress } from '@/logic/rings';

const statusContext = { today: vehicle.today, mileageKm: vehicle.mileageKm };

/** Reminder state for the Home screen: what needs attention, ring progress and actions. */
export function useReminders() {
  const [state, dispatch] = useReducer(remindersReducer, initialRemindersState);

  const views = useMemo(() => buildReminderViews(reminders, state, statusContext), [state]);
  const items = useMemo(() => attentionList(views, state), [views, state]);
  const rings = useMemo(() => ringProgress(categories, views), [views]);

  const actions = useMemo(
    () => ({
      done: (id: string) => dispatch({ type: 'done', id }),
      snooze: (id: string) => dispatch({ type: 'snooze', id }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [],
  );

  return { items, rings, allSet: isAllSet(rings), ...actions };
}

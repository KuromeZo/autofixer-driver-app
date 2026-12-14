import type { Category, ReminderView, RingProgress } from '../types';

/** Share of items in each category that are ok (0–1). */
export function ringProgress(categories: Category[], views: ReminderView[]): RingProgress[] {
  return categories.map(({ id, label }) => {
    const items = views.filter((view) => view.category === id);
    const okCount = items.filter((view) => view.status === 'ok').length;
    return {
      category: id,
      label,
      okCount,
      total: items.length,
      progress: items.length === 0 ? 1 : okCount / items.length,
    };
  });
}

/** All rings closed. */
export function isAllSet(rings: RingProgress[]): boolean {
  return rings.every((ring) => ring.okCount === ring.total);
}

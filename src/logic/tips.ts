import type { Tip } from '../types';

/**
 * Random tip that is never the same as the previous one (when there is more than one tip).
 * `random` is injectable so the function stays pure and testable.
 */
export function pickTip(tips: Tip[], previousId: string | null, random: () => number = Math.random): Tip {
  if (tips.length === 0) throw new Error('pickTip: no tips');
  const pool = tips.length > 1 ? tips.filter((tip) => tip.id !== previousId) : tips;
  const index = Math.min(Math.floor(random() * pool.length), pool.length - 1);
  return pool[index];
}

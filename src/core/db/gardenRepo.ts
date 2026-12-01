// Dữ liệu của trang vườn trúc.
import type { Unit } from '../content/types';
import { plantsOf, type Plant } from '../garden/garden';
import { buildPath } from '../path/path';
import { dayOf } from '../srs/day';
import type { TrucHanDb } from './db';

export type Garden = { plants: Plant[]; totalXp: number };

export function loadGarden(db: TrucHanDb, units: readonly Unit[], now: Date): Promise<Garden> {
  return db.transaction('r', [db.daily, db.cards, db.lessonProgress], async () => {
    const logs = await db.daily.toArray();
    const progress = await db.lessonProgress.toArray();
    const cards = await db.cards.toArray();
    return {
      plants: plantsOf(buildPath(units, progress, cards), cards, dayOf(now)),
      totalXp: logs.reduce((sum, log) => sum + log.xp, 0),
    };
  });
}

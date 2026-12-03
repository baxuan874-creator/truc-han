// Dữ liệu của trang vườn trúc.
import type { Sentence } from '../content/types';
import { plantsOf, type Plant } from '../garden/garden';
import { learnedSentences, type SpokenUnit } from '../garden/truc';
import { dropsOn, type Drops } from '../garden/water';
import { buildPath } from '../path/path';
import { dayOf } from '../srs/day';
import type { TrucHanDb } from './db';

export type Garden = {
  plants: Plant[];
  totalXp: number;
  drops: Drops; // giọt nước đã tưới hôm nay
  sentences: Sentence[]; // câu đã học, để Trúc nói
};

export function loadGarden(db: TrucHanDb, units: readonly SpokenUnit[], now: Date): Promise<Garden> {
  const today = dayOf(now);
  return db.transaction('r', [db.daily, db.cards, db.attempts, db.lessonProgress], async () => {
    const logs = await db.daily.toArray();
    const progress = await db.lessonProgress.toArray();
    const cards = await db.cards.toArray();
    const attempts = await db.attempts.where('day').equals(today).toArray();
    const path = buildPath(units, progress, cards);
    return {
      plants: plantsOf(path, cards, today),
      totalXp: logs.reduce((sum, log) => sum + log.xp, 0),
      drops: dropsOn(units, attempts, today),
      sentences: learnedSentences(units, path),
    };
  });
}

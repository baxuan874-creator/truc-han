// Dữ liệu của trang vườn trúc.
import type { Sentence } from '../content/types';
import { plantsOf, type Plant } from '../garden/garden';
import { learnedSentences, type SpokenUnit } from '../garden/truc';
import { dropsOn, type Drops } from '../garden/water';
import { buildPath } from '../path/path';
import { streakOf } from '../daily/streak';
import { visitorsOn, type Visitor } from '../garden/visitors';
import { dayOf } from '../srs/day';
import type { DecorId } from '../shop/items';
import { leavesOf, placedDecor } from '../shop/wallet';
import type { TrucHanDb } from './db';

export type Garden = {
  plants: Plant[];
  totalXp: number;
  drops: Drops; // giọt nước đã tưới hôm nay
  sentences: Sentence[]; // câu đã học, để Trúc nói
  leaves: number; // lá trúc chưa tiêu
  decor: DecorId[]; // đồ đang đặt trong vườn
  visitors: Visitor[]; // thú ghé thăm hôm nay
};

export function loadGarden(db: TrucHanDb, units: readonly SpokenUnit[], now: Date): Promise<Garden> {
  const today = dayOf(now);
  const tables = [db.daily, db.cards, db.attempts, db.lessonProgress, db.items];
  return db.transaction('r', tables, async () => {
    const logs = await db.daily.toArray();
    const progress = await db.lessonProgress.toArray();
    const cards = await db.cards.toArray();
    const attempts = await db.attempts.where('day').equals(today).toArray();
    const owned = await db.items.toArray();
    const path = buildPath(units, progress, cards);
    const totalXp = logs.reduce((sum, log) => sum + log.xp, 0);
    return {
      plants: plantsOf(path, cards, today),
      totalXp,
      drops: dropsOn(units, attempts, today),
      sentences: learnedSentences(units, path),
      leaves: leavesOf(totalXp, owned),
      decor: placedDecor(owned),
      visitors: visitorsOn(streakOf(logs, today).days, today),
    };
  });
}

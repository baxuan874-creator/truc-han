// Đọc dữ liệu để tính huy hiệu, và nhớ huy hiệu nào đã báo cho người học.
import { badgesOf, badgeStats, parseSeen, type BadgeState } from '../badges/badges';
import type { Unit } from '../content/types';
import { buildPath } from '../path/path';
import { dayOf } from '../srs/day';
import type { TrucHanDb } from './db';

/** Riêng máy này (bảng meta), không vào sao lưu. */
export const SEEN_KEY = 'badgesSeen';

export type Badges = {
  list: BadgeState[];
  fresh: string[]; // mã huy hiệu vừa đạt, chưa báo lần nào
};

/** Tính huy hiệu và đánh dấu đã báo: mỗi huy hiệu chỉ là "mới" đúng một lần. */
export function claimBadges(db: TrucHanDb, units: readonly Unit[], now: Date): Promise<Badges> {
  const tables = [db.daily, db.cards, db.lessonProgress, db.meta];
  return db.transaction('rw', tables, async () => {
    const logs = await db.daily.toArray();
    const progress = await db.lessonProgress.toArray();
    const cards = await db.cards.toArray();
    const path = buildPath(units, progress, cards);
    const list = badgesOf(badgeStats({ logs, progress, path, cards, today: dayOf(now) }));
    const seen = parseSeen((await db.meta.get(SEEN_KEY))?.value);
    const fresh = list.filter((b) => b.earned && !seen.includes(b.id)).map((b) => b.id);
    if (fresh.length > 0) {
      await db.meta.put({ key: SEEN_KEY, value: JSON.stringify([...seen, ...fresh]) });
    }
    return { list, fresh };
  });
}

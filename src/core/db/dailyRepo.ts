// Đọc ghi bảng daily (XP, thời gian, nhiệm vụ từng ngày).
import { addCard, addRound, emptyDay, type DayLog, type Round } from '../daily/log';
import { UNITS, STORIES } from '../content/repo';
import { pickQuests } from '../daily/quests';
import { rewardOf, snapshotOf, type Reward, type Snapshot } from '../daily/snapshot';
import { countReadable } from '../story/readable';
import { dayOf, type Day } from '../srs/day';
import type { TrucHanDb } from './db';
import { loadSettings } from './settingsRepo';

/**
 * Dòng của một ngày; chưa có thì tạo và giao nhiệm vụ. Phải gọi trước khi đổi lịch thẻ,
 * vì nhiệm vụ ôn thẻ tùy vào số thẻ đến hạn đầu ngày.
 * Gọi trong giao dịch khác thì giao dịch đó phải gồm bảng daily và cards.
 */
export function ensureDay(db: TrucHanDb, today: Day): Promise<DayLog> {
  return db.transaction('rw', db.daily, db.cards, async () => {
    const old = await db.daily.get(today);
    if (old) return old;
    const due = await db.cards.filter((card) => card.due <= today).count();
    const cardIds = new Set((await db.cards.toCollection().primaryKeys()) as string[]);
    const readable = countReadable(UNITS, STORIES, cardIds);
    const log = emptyDay(today, pickQuests(today, due, readable));
    await db.daily.put(log);
    return log;
  });
}

/** Tình hình hôm nay: XP, chuỗi ngày, nhiệm vụ. */
export function loadSnapshot(db: TrucHanDb, now: Date): Promise<Snapshot> {
  const today = dayOf(now);
  return db.transaction('rw', db.daily, db.cards, db.settings, async () => {
    await ensureDay(db, today);
    const { dailyGoal } = await loadSettings(db);
    return snapshotOf(await db.daily.toArray(), today, dailyGoal);
  });
}

/**
 * Ghi một lượt vừa xong và trả phần thưởng. since: tình hình lúc bắt đầu lượt, dùng cho
 * lượt ôn vì XP của thẻ đã cộng dần trong lúc làm.
 * Gọi trong giao dịch khác thì giao dịch đó phải gồm daily, cards, settings.
 */
export function recordRound(
  db: TrucHanDb,
  round: Round,
  now: Date,
  since?: Snapshot,
): Promise<Reward> {
  return db.transaction('rw', db.daily, db.cards, db.settings, async () => {
    const before = await loadSnapshot(db, now);
    await db.daily.put(addRound(before.log, round));
    return rewardOf(since ?? before, await loadSnapshot(db, now));
  });
}

/** Tính một thẻ vừa trả lời lần đầu. Gọi trong giao dịch gồm bảng daily và cards. */
export function countCard(db: TrucHanDb, today: Day): Promise<void> {
  return db.transaction('rw', db.daily, db.cards, async () => {
    await db.daily.put(addCard(await ensureDay(db, today)));
  });
}

/** Tính một truyện vừa đọc xong và làm câu hỏi; không có XP. */
export function countStory(db: TrucHanDb, now: Date): Promise<void> {
  const today = dayOf(now);
  return db.transaction('rw', db.daily, db.cards, async () => {
    const log = await ensureDay(db, today);
    await db.daily.put({ ...log, stories: log.stories + 1 });
  });
}

/** Cộng số chữ vừa viết đạt ngoài bài học (thẻ viết, trang Viết chữ); không có XP. */
export function countWritten(db: TrucHanDb, count: number, now: Date): Promise<void> {
  const today = dayOf(now);
  return db.transaction('rw', db.daily, db.cards, async () => {
    const log = await ensureDay(db, today);
    await db.daily.put({ ...log, written: log.written + count });
  });
}

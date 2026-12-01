// Đọc ghi bảng lessonProgress và dữ liệu để vẽ đường lộ trình.
import type { Unit } from '../content/types';
import type { Round } from '../daily/log';
import type { Reward } from '../daily/snapshot';
import type { Mistake } from '../notebook/entry';
import { buildPath, type PathUnit } from '../path/path';
import { addOutcome, type Outcome } from '../path/progress';
import { dayOf, type Day } from '../srs/day';
import { recordRound } from './dailyRepo';
import type { TrucHanDb } from './db';
import { addMistakes } from './noteRepo';

/** Ghi thêm một lần làm xong. Gọi trong giao dịch khác thì phải gồm bảng lessonProgress. */
export function saveOutcome(db: TrucHanDb, outcome: Outcome, today: Day): Promise<void> {
  return db.transaction('rw', db.lessonProgress, async () => {
    const old = await db.lessonProgress.get(outcome.id);
    await db.lessonProgress.put(addOutcome(old, outcome, today));
  });
}

/** Làm xong bài kiểm tra unit: ghi kết quả, đưa câu sai vào sổ lỗi, cộng XP. */
export function recordTest(
  db: TrucHanDb,
  outcome: Outcome,
  mistakes: readonly Mistake[],
  round: Round,
  now: Date,
): Promise<Reward> {
  const today = dayOf(now);
  const tables = [db.lessonProgress, db.notebook, db.daily, db.cards, db.settings];
  return db.transaction('rw', tables, async () => {
    const old = await db.lessonProgress.get(outcome.id);
    await saveOutcome(db, outcome, today);
    await addMistakes(db, mistakes, today);
    const first = outcome.passed && !old?.passedDay;
    return recordRound(db, { ...round, passed: outcome.passed, first }, now);
  });
}

/** Làm xong bài ôn phần yếu: câu còn sai vào sổ lỗi, cộng XP. */
export function recordWeak(
  db: TrucHanDb,
  mistakes: readonly Mistake[],
  round: Round,
  now: Date,
): Promise<Reward> {
  const tables = [db.notebook, db.daily, db.cards, db.settings];
  return db.transaction('rw', tables, async () => {
    await addMistakes(db, mistakes, dayOf(now));
    return recordRound(db, round, now);
  });
}

export async function loadPath(db: TrucHanDb, units: readonly Unit[]): Promise<PathUnit[]> {
  const [progress, cards] = await Promise.all([
    db.lessonProgress.toArray(),
    db.cards.toArray(),
  ]);
  return buildPath(units, progress, cards);
}

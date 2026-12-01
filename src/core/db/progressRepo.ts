// Đọc ghi bảng lessonProgress và dữ liệu để vẽ đường lộ trình.
import type { Unit } from '../content/types';
import type { Mistake } from '../notebook/entry';
import { buildPath, type PathUnit } from '../path/path';
import { addOutcome, type Outcome } from '../path/progress';
import { dayOf, type Day } from '../srs/day';
import type { TrucHanDb } from './db';
import { addMistakes } from './noteRepo';

/** Ghi thêm một lần làm xong. Gọi trong giao dịch khác thì phải gồm bảng lessonProgress. */
export function saveOutcome(db: TrucHanDb, outcome: Outcome, today: Day): Promise<void> {
  return db.transaction('rw', db.lessonProgress, async () => {
    const old = await db.lessonProgress.get(outcome.id);
    await db.lessonProgress.put(addOutcome(old, outcome, today));
  });
}

/** Làm xong bài kiểm tra unit: ghi kết quả và đưa câu sai vào sổ lỗi. */
export function recordTest(
  db: TrucHanDb,
  outcome: Outcome,
  mistakes: readonly Mistake[],
  now: Date,
): Promise<void> {
  const today = dayOf(now);
  return db.transaction('rw', db.lessonProgress, db.notebook, async () => {
    await saveOutcome(db, outcome, today);
    await addMistakes(db, mistakes, today);
  });
}

export async function loadPath(db: TrucHanDb, units: readonly Unit[]): Promise<PathUnit[]> {
  const [progress, cards] = await Promise.all([
    db.lessonProgress.toArray(),
    db.cards.toArray(),
  ]);
  return buildPath(units, progress, cards);
}

// Đọc ghi sổ lỗi sai (bảng notebook).
import { addClear, addMiss, type Mistake, type NoteEntry } from '../notebook/entry';
import { dayOf, type Day } from '../srs/day';
import { countCard } from './dailyRepo';
import type { TrucHanDb } from './db';

export const loadNotes = (db: TrucHanDb): Promise<NoteEntry[]> => db.notebook.toArray();

/** Ghi các lỗi vào sổ. Gọi trong giao dịch khác thì giao dịch đó phải gồm bảng notebook. */
export function addMistakes(
  db: TrucHanDb,
  mistakes: readonly Mistake[],
  today: Day,
): Promise<void> {
  return db.transaction('rw', db.notebook, async () => {
    const old = await db.notebook.bulkGet(mistakes.map((m) => m.id));
    await db.notebook.bulkPut(mistakes.map((m, i) => addMiss(old[i], m, today)));
  });
}

/** Ghi kết quả lần trả lời đầu tiên trong lượt ôn từ lỗi; trả mục sau khi ghi. */
export function gradeNote(
  db: TrucHanDb,
  id: string,
  correct: boolean,
  now: Date,
): Promise<NoteEntry | null> {
  const today = dayOf(now);
  return db.transaction('rw', db.notebook, db.daily, db.cards, async () => {
    const entry = await db.notebook.get(id);
    if (!entry) return null;
    await countCard(db, today);
    const next = correct ? addClear(entry, today) : addMiss(entry, entry, today);
    await db.notebook.put(next);
    return next;
  });
}

// Tưới nước: mỗi lần ôn đúng một thẻ là một giọt cho cây của unit dạy từ đó.
// Đếm lại từ bảng attempts (chỉ lần trả lời đầu tiên) nên không lưu gì thêm. Hàm thuần.
import type { Unit } from '../content/types';
import type { Attempt } from '../srs/card';
import type { Day } from '../srs/day';

/** Mã unit → số giọt. */
export type Drops = Record<string, number>;

/** Vị trí (từ 0) của unit đầu tiên dạy từ này; -1 nếu không còn trong nội dung. */
export const unitIndexOf = (units: readonly Unit[], wordId: string): number =>
  units.findIndex((unit) => unit.lessons.some((lesson) => lesson.newWords.includes(wordId)));

export function dropsByUnit(units: readonly Unit[], wordIds: readonly string[]): Drops {
  const drops: Drops = {};
  for (const wordId of wordIds) {
    const unit = units[unitIndexOf(units, wordId)];
    if (unit) drops[unit.id] = (drops[unit.id] ?? 0) + 1;
  }
  return drops;
}

export function dropsOn(
  units: readonly Unit[],
  attempts: readonly Pick<Attempt, 'wordId' | 'day' | 'correct'>[],
  day: Day,
): Drops {
  const good = attempts.filter((a) => a.day === day && a.correct);
  return dropsByUnit(units, good.map((a) => a.wordId));
}

export const totalDrops = (drops: Drops): number =>
  Object.values(drops).reduce((sum, count) => sum + count, 0);

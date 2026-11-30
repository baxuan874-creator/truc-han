// Chọn thẻ cho lượt ôn hôm nay và đếm lịch sắp tới.
import { shuffle } from '../generator/random';
import { RULES } from '../generator/rules';
import type { StudyCard } from './card';
import { addDays, type Day } from './day';
import { SRS } from './rules';

export type Plan = {
  queue: StudyCard[]; // thẻ ôn trong lượt này, đúng thứ tự
  held: number; // thẻ đến hạn nhưng vượt giới hạn hôm nay
  muted: number; // thẻ nghe đến hạn đang bị tạm tắt
};

export const isDue = (card: StudyCard, today: Day): boolean => card.due <= today;

const byDue = (a: StudyCard, b: StudyCard) =>
  a.due.localeCompare(b.due) || a.id.localeCompare(b.id);

/** Tránh hai thẻ của cùng một từ đứng liền nhau, và quá nhiều thẻ cùng dạng liên tiếp. */
export function spaceCards(cards: readonly StudyCard[]): StudyCard[] {
  const left = [...cards];
  const result: StudyCard[] = [];
  while (left.length > 0) {
    const last = result.at(-1);
    const tail = result.slice(-RULES.sameTypeRun);
    const full = tail.length === RULES.sameTypeRun && tail.every((c) => c.kind === last?.kind);
    const sameKind = (c: StudyCard) => full && c.kind === last?.kind;
    const remaining = new Map<string, number>();
    for (const c of left) remaining.set(c.wordId, (remaining.get(c.wordId) ?? 0) + 1);
    // Điểm thấp được chọn trước: khác từ vừa hỏi, rồi khác dạng, rồi từ còn nhiều thẻ.
    const score = (c: StudyCard) =>
      (c.wordId === last?.wordId ? 2_000_000 : 0) +
      (sameKind(c) ? 1_000_000 : 0) -
      (remaining.get(c.wordId) ?? 0);
    const best = left.reduce((a, b) => (score(b) < score(a) ? b : a));
    result.push(...left.splice(left.indexOf(best), 1));
  }
  return result;
}

/** Quá giới hạn thì lấy thẻ hẹn lâu nhất trước. */
export function planReview(
  cards: readonly StudyCard[],
  today: Day,
  reviewedToday: number,
  listenOff: boolean,
): Plan {
  const due = cards.filter((c) => isDue(c, today));
  const open = due.filter((c) => !(listenOff && c.kind === 'listen')).sort(byDue);
  const picked = open.slice(0, Math.max(0, SRS.dailyLimit - reviewedToday));
  const byId = new Map(picked.map((c) => [c.id, c]));
  const mixed = shuffle([...byId.keys()], `on/${today}`).flatMap((id) => byId.get(id) ?? []);
  return {
    queue: spaceCards(mixed),
    held: open.length - picked.length,
    muted: due.length - open.length,
  };
}

/** Số thẻ hẹn vào từng ngày sắp tới (bỏ ngày không có thẻ). */
export function forecast(
  cards: readonly StudyCard[],
  today: Day,
  days: number = SRS.forecastDays,
): { day: Day; count: number }[] {
  return Array.from({ length: days }, (_, i) => addDays(today, i + 1))
    .map((day) => ({ day, count: cards.filter((c) => c.due === day).length }))
    .filter((item) => item.count > 0);
}

/** Từ có thẻ đọc đến hạn, hẹn lâu nhất đứng trước; dùng cho phần ôn nhanh đầu bài. */
export const dueWordIds = (cards: readonly StudyCard[], today: Day): string[] =>
  cards
    .filter((c) => c.kind === 'read' && isDue(c, today))
    .sort(byDue)
    .map((c) => c.wordId);

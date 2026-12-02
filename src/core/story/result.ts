// Kết quả lần đọc truyện gần nhất, lưu ở bảng meta dạng chữ "ngày|đúng|tổng".
import { isDay, type Day } from '../srs/day';

export type StoryResult = { day: Day; correct: number; total: number };

export const formatResult = (r: StoryResult): string => `${r.day}|${r.correct}|${r.total}`;

/** Chữ hỏng thì trả null (coi như chưa đọc). */
export function parseResult(value: string): StoryResult | null {
  const [day, correct, total] = value.split('|');
  const c = Number(correct);
  const t = Number(total);
  if (!isDay(day) || !Number.isInteger(c) || !Number.isInteger(t) || c < 0 || t < 0 || c > t) {
    return null;
  }
  return { day, correct: c, total: t };
}

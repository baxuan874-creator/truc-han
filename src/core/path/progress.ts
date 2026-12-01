// Kết quả bài học và kiểm tra unit (bảng lessonProgress). Hàm thuần.
import type { Mistake } from '../notebook/entry';
import { parseMistake } from '../notebook/parse';
import { isRecord } from '../settings/settings';
import { isDay, type Day } from '../srs/day';

export const PASS = {
  /** Phần trăm câu đúng ngay lần đầu tối thiểu để qua bài kiểm tra unit. */
  percent: 80,
} as const;

/** Một dòng của bảng lessonProgress: một bài học hoặc bài kiểm tra của một unit. */
export type Progress = {
  id: string; // mã bài, hoặc testId(mã unit)
  times: number; // số lần làm xong
  best: number; // % đúng ngay lần đầu cao nhất
  lastDay: Day;
  passedDay: Day | null; // bài học: ngày xong lần đầu; kiểm tra: ngày đạt lần đầu
  weak: Mistake[]; // kiểm tra: câu sai ở lần làm gần nhất
};

export const testId = (unitId: string): string => `test:${unitId}`;
export const weakId = (unitId: string): string => `weak:${unitId}`;

/** So bằng số nguyên để không bị làm tròn: 79,5% chưa phải 80%. */
export const isPass = (correct: number, total: number): boolean =>
  total > 0 && correct * 100 >= total * PASS.percent;

/** Số câu đúng cần có. */
export const needed = (total: number): number => Math.ceil((total * PASS.percent) / 100);

export type Outcome = {
  id: string;
  correct: number;
  total: number;
  passed: boolean;
  weak: Mistake[];
};

/** Ghi thêm một lần làm xong. Đã đạt thì lần sau làm kém hơn vẫn giữ là đạt. */
export function addOutcome(old: Progress | undefined, outcome: Outcome, today: Day): Progress {
  const { id, correct, total, passed, weak } = outcome;
  const percent = total === 0 ? 0 : Math.floor((correct * 100) / total);
  return {
    id,
    times: (old?.times ?? 0) + 1,
    best: Math.max(old?.best ?? 0, percent),
    lastDay: today,
    passedDay: old?.passedDay ?? (passed ? today : null),
    weak,
  };
}

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

/** Đọc một dòng từ file sao lưu; sai cấu trúc thì trả null. */
export function parseProgress(raw: unknown): Progress | null {
  if (!isRecord(raw)) return null;
  const { id, times, best, lastDay, passedDay, weak } = raw;
  if (typeof id !== 'string' || id === '' || !isCount(times) || !isCount(best)) return null;
  if (!isDay(lastDay) || !(passedDay === null || isDay(passedDay))) return null;
  if (!Array.isArray(weak)) return null;
  const mistakes = weak.map(parseMistake);
  if (mistakes.some((m) => m === null)) return null;
  return { id, times, best, lastDay, passedDay, weak: mistakes as Mistake[] };
}

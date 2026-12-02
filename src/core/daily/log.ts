// Sổ ghi từng ngày học (bảng daily). Hàm thuần: nhận dòng cũ, trả dòng mới.
// Chuỗi ngày không lưu sẵn mà tính lại từ các dòng này (streak.ts).
import { isRecord } from '../settings/settings';
import { isDay, type Day } from '../srs/day';
import { QUESTS, XP } from './rules';

const COUNTERS = [
  'xp',
  'ms', // thời gian làm bài
  'rounds', // số lượt đã làm xong
  'lessons', // số bài học đã xong (kể cả học lại)
  'cards', // thẻ và mục sổ lỗi đã trả lời lần đầu
  'correct', // câu đúng ngay lần đầu
  'bestRun', // chuỗi câu đúng liên tiếp dài nhất trong một lượt
  'perfect', // lượt đúng hết
  'practice', // lượt ở tab Luyện
  'listened', // câu nghe đúng
  'spoken', // câu nói đạt
  'written', // lần viết đạt một chữ
  'stories', // truyện đã đọc xong và làm câu hỏi
] as const;

type Counter = (typeof COUNTERS)[number];

export type DayLog = Record<Counter, number> & {
  day: Day;
  quests: string[]; // nhiệm vụ giao trong ngày
};

export function emptyDay(day: Day, quests: readonly string[] = []): DayLog {
  const zero = Object.fromEntries(COUNTERS.map((key) => [key, 0])) as Record<Counter, number>;
  return { ...zero, day, quests: [...quests] };
}

export type RoundKind = 'lesson' | 'test' | 'weak' | 'review' | 'notebook' | 'drill' | 'speak';

/** Một lượt vừa làm xong. */
export type Round = {
  kind: RoundKind;
  first?: boolean; // bài học: xong lần đầu; kiểm tra: đạt lần đầu
  passed?: boolean; // chỉ kiểm tra
  graded: number; // số câu được tính điểm
  correct: number; // đúng ngay lần đầu
  bestRun: number;
  ms: number;
  listened?: number;
  spoken?: number;
  written?: number;
};

/** Chuỗi true dài nhất. */
export function longestRun(results: readonly boolean[]): number {
  let best = 0;
  let run = 0;
  for (const good of results) {
    run = good ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

const isPerfect = (round: Round) => round.graded > 0 && round.correct === round.graded;

/** XP của một lượt. XP ôn thẻ cộng riêng theo từng thẻ (addCard). */
export function xpFor(round: Round): number {
  const bonus = isPerfect(round) ? XP.perfect : 0;
  switch (round.kind) {
    case 'lesson':
      return (round.first ? XP.lesson : XP.lessonAgain) + bonus;
    case 'test':
      return round.passed ? (round.first ? XP.test : XP.testAgain) + bonus : 0;
    case 'weak':
      return XP.weak;
    case 'drill':
    case 'speak':
      return XP.practice;
    case 'review':
    case 'notebook':
      return 0;
  }
}

export function addRound(log: DayLog, round: Round): DayLog {
  const practice = round.kind === 'drill' || round.kind === 'speak';
  return {
    ...log,
    xp: log.xp + xpFor(round),
    ms: log.ms + Math.max(0, Math.round(round.ms)),
    rounds: log.rounds + 1,
    lessons: log.lessons + (round.kind === 'lesson' ? 1 : 0),
    correct: log.correct + round.correct,
    bestRun: Math.max(log.bestRun, round.bestRun),
    perfect: log.perfect + (isPerfect(round) && round.graded >= QUESTS.perfectMin ? 1 : 0),
    practice: log.practice + (practice ? 1 : 0),
    listened: log.listened + (round.listened ?? 0),
    spoken: log.spoken + (round.spoken ?? 0),
    written: log.written + (round.written ?? 0),
  };
}

/** Một thẻ (hoặc mục sổ lỗi) vừa trả lời lần đầu; đủ mốc thì cộng XP. */
export function addCard(log: DayLog): DayLog {
  const cards = log.cards + 1;
  const bonus = cards % XP.cardsPerBonus === 0 ? XP.cardBonus : 0;
  return { ...log, cards, xp: log.xp + bonus };
}

/** Bộ đếm thêm sau; file sao lưu cũ không có thì tính là 0. */
const ADDED_LATER: readonly Counter[] = ['written', 'stories'];

/** Đọc một dòng từ file sao lưu; sai cấu trúc thì trả null. */
export function parseDayLog(raw: unknown): DayLog | null {
  if (!isRecord(raw) || !isDay(raw['day'])) return null;
  const quests = raw['quests'];
  if (!Array.isArray(quests) || !quests.every((q) => typeof q === 'string')) return null;
  const log = emptyDay(raw['day'], quests);
  for (const key of COUNTERS) {
    const value = raw[key] ?? (ADDED_LATER.includes(key) ? 0 : undefined);
    if (typeof value !== 'number' || !Number.isInteger(value) || value < 0) return null;
    log[key] = value;
  }
  return log;
}

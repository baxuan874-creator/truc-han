// Trúc làm gì trong vườn: đi dạo, đứng chơi, ăn trúc, ngủ; chạm thì phản ứng
// và nói một câu người học đã học. Hàm thuần; số ngẫu nhiên (roll, 0–1) đưa từ ngoài vào.
import type { Sentence, Unit, UnitFile } from '../content/types';
import type { PathUnit } from '../path/path';
import { VIEW } from './layout';
import type { DayTime } from './sky';

export type Activity = 'walk' | 'stand' | 'eat' | 'sleep';

export const ACTIVITY_NAMES: Record<Activity, string> = {
  walk: 'Đi dạo',
  stand: 'Đứng chơi',
  eat: 'Ăn trúc',
  sleep: 'Ngủ',
};

export const TRUC = {
  /** Bề ngang của Trúc trong cảnh (đơn vị vẽ). */
  size: 104,
  start: 128,
  margin: 8,
  /** Mỗi lần đi ít nhất chừng này, nếu chỗ đủ rộng. */
  minStep: 40,
  /** Mỗi việc kéo dài bao lâu (mili giây). */
  ms: { walk: 3200, stand: 2200, eat: 5000, sleep: 11000 },
  /** Đứng lại chừng này sau khi được chạm. */
  reactMs: 6000,
} as const;

/** Tỉ lệ chọn việc theo buổi; tối thì Trúc ngủ là chính. */
const WEIGHTS: Record<DayTime, readonly (readonly [Activity, number])[]> = {
  morning: [['walk', 50], ['stand', 25], ['eat', 25]],
  afternoon: [['walk', 40], ['stand', 20], ['eat', 25], ['sleep', 15]],
  evening: [['sleep', 70], ['walk', 15], ['stand', 10], ['eat', 5]],
};

export function nextActivity(time: DayTime, roll: number): Activity {
  const list = WEIGHTS[time];
  let left = roll * list.reduce((sum, [, weight]) => sum + weight, 0);
  for (const [activity, weight] of list) {
    left -= weight;
    if (left < 0) return activity;
  }
  return 'stand';
}

export const firstActivity = (time: DayTime): Activity => (time === 'evening' ? 'sleep' : 'stand');

/** Chỗ đi tới: luôn trong khung đang nhìn thấy (viewLeft là mép trái của khung). */
export function walkTarget(from: number, viewLeft: number, width: number, roll: number): number {
  const low = Math.max(0, Math.min(viewLeft + TRUC.margin, width - TRUC.size));
  const high = Math.max(low, Math.min(viewLeft + VIEW - TRUC.size - TRUC.margin, width - TRUC.size));
  const target = low + roll * (high - low);
  if (Math.abs(target - from) >= TRUC.minStep) return Math.round(target);
  // Gần quá thì đi về đầu xa hơn.
  return Math.round(from - low > high - from ? low : high);
}

export type Reaction = { move: 'jump' | 'wiggle' | 'spin'; say: string };

const REACTIONS: readonly Reaction[] = [
  { move: 'jump', say: 'Trúc nhảy cẫng lên!' },
  { move: 'wiggle', say: 'Hihi, nhột quá!' },
  { move: 'spin', say: 'Trúc xoay một vòng nè!' },
];

/** Lần chạm thứ count (từ 0). Đang ngủ thì tỉnh dậy trước. */
export function reactionAt(count: number, wasAsleep: boolean): Reaction {
  if (wasAsleep) return { move: 'wiggle', say: 'Oáp… Trúc dậy rồi đây!' };
  return REACTIONS[count % REACTIONS.length] as Reaction;
}

/** Unit có thể kèm câu (file nội dung) hoặc không. */
export type SpokenUnit = Unit & Partial<Pick<UnitFile, 'sentences'>>;

/** Câu của các bài đã học xong, theo thứ tự học, không lặp. */
export function learnedSentences(
  units: readonly SpokenUnit[],
  path: readonly PathUnit[],
): Sentence[] {
  const done = new Set(
    path.flatMap((u) => u.nodes).flatMap((n) => (n.kind === 'lesson' && n.status === 'done' ? n.id : [])),
  );
  const found = new Map<string, Sentence>();
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (!done.has(lesson.id)) continue;
      for (const id of lesson.sentences) {
        const sentence = unit.sentences?.find((s) => s.id === id);
        if (sentence) found.set(id, sentence);
      }
    }
  }
  return [...found.values()];
}

/** Câu cho lần chạm thứ count: đi hết lượt rồi mới lặp. offset để mỗi lần mở bắt đầu khác nhau. */
export const sentenceAt = (
  sentences: readonly Sentence[],
  count: number,
  offset: number,
): Sentence | null => sentences[(count + offset) % sentences.length] ?? null;

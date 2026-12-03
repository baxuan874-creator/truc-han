// Diễn biến truyện: tới chỗ lời thoại thì dừng cho người học chọn (E16). Hàm thuần.
import type { Story, StoryLine, WrongLine } from '../content/types';
import { shuffle } from '../generator/random';
import type { Score } from './quiz';

export type DialogueOption = WrongLine & { correct: boolean };

/** Các lời thoại để chọn, thứ tự cố định theo câu. Không phải chỗ chọn thì trả mảng rỗng. */
export function dialogueOptions(line: StoryLine): DialogueOption[] {
  if (!line.choice) return [];
  const { zh, tokens, pinyin, vi } = line;
  const all: DialogueOption[] = [
    { zh, tokens, pinyin, vi, correct: true },
    ...line.choice.wrong.map((wrong) => ({ ...wrong, correct: false })),
  ];
  return shuffle(
    all.map((_, index) => index),
    line.id,
  ).flatMap((index) => all[index] ?? []);
}

export type Progress = {
  shown: StoryLine[]; // các câu đã được đọc
  pending: StoryLine | null; // chỗ đang chờ chọn; null là đã hết truyện
  step: number; // chỗ chọn đang làm, tính từ 1
  steps: number; // tổng số chỗ chọn
};

/** results: đúng hay sai của từng chỗ chọn đã qua, theo thứ tự. */
export function progressOf(story: Pick<Story, 'lines'>, results: readonly boolean[]): Progress {
  const places = story.lines.flatMap((line, index) => (line.choice ? [index] : []));
  const at = places[results.length];
  return {
    shown: at === undefined ? [...story.lines] : story.lines.slice(0, at),
    pending: at === undefined ? null : (story.lines[at] ?? null),
    step: Math.min(results.length + 1, places.length),
    steps: places.length,
  };
}

export const dialogueScore = (results: readonly boolean[]): Score => ({
  correct: results.filter(Boolean).length,
  total: results.length,
});

export const addScores = (a: Score, b: Score): Score => ({
  correct: a.correct + b.correct,
  total: a.total + b.total,
});

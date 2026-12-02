// Câu hỏi hiểu bài của truyện (E17). Hàm thuần.
import type { StoryQuestion } from '../content/types';
import { shuffle } from '../generator/random';

/** Thứ tự hiện các đáp án (vị trí trong options); cố định theo truyện và câu hỏi. */
export const optionOrder = (storyId: string, question: StoryQuestion): number[] =>
  shuffle(
    question.options.map((_, index) => index),
    `${storyId}/${question.id}`,
  );

export type Score = { correct: number; total: number };

/** picks: vị trí đáp án đã chọn cho từng câu (null: chưa trả lời, tính là sai). */
export function scoreOf(
  questions: readonly StoryQuestion[],
  picks: readonly (number | null)[],
): Score {
  const correct = questions.filter((q, i) => picks[i] === q.answer).length;
  return { correct, total: questions.length };
}

// Trạng thái một lượt luyện âm. Câu sai quay về cuối (có giới hạn); không lưu giữa chừng.
import { MAX_RETRIES } from '../lesson/retry';
import type { Question } from './drills';

export type Run = {
  queue: number[]; // vị trí các câu còn lại, phần tử đầu là câu đang làm
  missed: number[]; // câu đã từng trả lời sai
  retries: Record<number, number>; // câu → số lần đã quay lại cuối lượt
  gaveUp: number[]; // câu vẫn sai sau khi hết lượt làm lại
  choice: string | null; // khác null khi đang hiện phản hồi
  step: number;
};

export const startRun = (count: number): Run => ({
  queue: Array.from({ length: count }, (_, i) => i),
  missed: [],
  retries: {},
  gaveUp: [],
  choice: null,
  step: 0,
});

export const currentQuestion = (run: Run, questions: readonly Question[]): Question | null =>
  questions[run.queue[0] ?? -1] ?? null;

export function choose(run: Run, questions: readonly Question[], label: string): Run {
  const question = currentQuestion(run, questions);
  if (!question || run.choice !== null) return run;
  if (!question.options.some((o) => o.label === label)) return run;
  const index = run.queue[0] ?? 0;
  const wrong = label !== question.answer && !run.missed.includes(index);
  return { ...run, choice: label, missed: wrong ? [...run.missed, index] : run.missed };
}

export function nextQuestion(run: Run, questions: readonly Question[]): Run {
  const question = currentQuestion(run, questions);
  if (!question || run.choice === null) return run;
  const [head = 0, ...rest] = run.queue;
  const wrong = run.choice !== question.answer;
  const used = run.retries[head] ?? 0;
  const retry = wrong && used < MAX_RETRIES;
  return {
    ...run,
    queue: retry ? [...rest, head] : rest,
    retries: retry ? { ...run.retries, [head]: used + 1 } : run.retries,
    gaveUp: wrong && !retry ? [...run.gaveUp, head] : run.gaveUp,
    choice: null,
    step: run.step + 1,
  };
}

/** Phần trăm câu đúng ngay lần đầu, tính khi đã làm xong. */
export const accuracyOf = (run: Run, count: number): number =>
  count === 0 ? 0 : Math.round(((count - run.missed.length) / count) * 100);

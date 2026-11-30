import type { LessonData } from '../content/repo';
import type { Exercise } from './exercise';
import type { Session } from './session';

/** Từ cũ đã hỏi trong bài (phần ôn nhanh) và có đúng ngay lần đầu không. */
export function reviewedWords(
  data: LessonData,
  exercises: readonly Exercise[],
  session: Session,
): { wordId: string; correct: boolean }[] {
  const fresh = new Set(data.words.map((w) => w.id));
  return exercises.flatMap((e) =>
    (e.type === 'E02' || e.type === 'E03') && !fresh.has(e.wordId)
      ? [{ wordId: e.wordId, correct: !session.missed.includes(e.id) }]
      : [],
  );
}

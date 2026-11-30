// Nội dung đóng gói sẵn trong app. Khi nhiều cấp thì đổi sang tải theo cấp.
import type { Lesson, Sentence, Unit, UnitFile, Word } from './types';

const wordFiles = import.meta.glob<Word[]>('../../../content/words/*.json', {
  eager: true,
  import: 'default',
});
const unitFiles = import.meta.glob<UnitFile>('../../../content/units/*.json', {
  eager: true,
  import: 'default',
});

const WORDS = new Map(
  Object.values(wordFiles)
    .flat()
    .map((word) => [word.id, word]),
);

export const ALL_WORDS: readonly Word[] = [...WORDS.values()];

/** Các unit theo thứ tự mã (hsk1-u01, hsk1-u02, …). */
export const UNITS: readonly UnitFile[] = Object.values(unitFiles).sort((a, b) =>
  a.id.localeCompare(b.id),
);

export type LessonData = {
  unit: Unit;
  lesson: Lesson;
  words: Word[]; // từ mới của bài, đúng thứ tự
  sentences: Sentence[]; // câu của bài
  known: Word[]; // mọi từ đã học tính đến hết bài này
};

const wordsOf = (ids: readonly string[]) => ids.flatMap((id) => WORDS.get(id) ?? []);

export function findLesson(lessonId: string): LessonData | null {
  const learned: string[] = [];
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      learned.push(...lesson.newWords);
      if (lesson.id !== lessonId) continue;
      return {
        unit,
        lesson,
        words: wordsOf(lesson.newWords),
        sentences: lesson.sentences.flatMap((id) => unit.sentences.find((s) => s.id === id) ?? []),
        known: wordsOf([...new Set(learned)]),
      };
    }
  }
  return null;
}

/** Bài đầu tiên dạy từ này hoặc có câu này; nội dung không còn thì trả null. */
export function findHome(id: string): LessonData | null {
  const lesson = UNITS.flatMap((u) => u.lessons).find(
    (l) => l.newWords.includes(id) || l.sentences.includes(id),
  );
  return lesson ? findLesson(lesson.id) : null;
}

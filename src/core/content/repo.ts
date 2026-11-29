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

/** Các unit theo thứ tự mã (hsk1-u01, hsk1-u02, …). */
export const UNITS: readonly UnitFile[] = Object.values(unitFiles).sort((a, b) =>
  a.id.localeCompare(b.id),
);

export type LessonData = {
  unit: Unit;
  lesson: Lesson;
  words: Word[]; // từ mới của bài, đúng thứ tự
  sentences: Sentence[]; // câu của bài
};

export function findLesson(lessonId: string): LessonData | null {
  for (const unit of UNITS) {
    const lesson = unit.lessons.find((item) => item.id === lessonId);
    if (!lesson) continue;
    return {
      unit,
      lesson,
      words: lesson.newWords.flatMap((id) => WORDS.get(id) ?? []),
      sentences: lesson.sentences.flatMap((id) => unit.sentences.find((s) => s.id === id) ?? []),
    };
  }
  return null;
}

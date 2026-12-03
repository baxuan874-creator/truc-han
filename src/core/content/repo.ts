// Nội dung đóng gói sẵn trong app. Khi nhiều cấp thì đổi sang tải theo cấp.
import type { GrammarPoint, Lesson, Sentence, Story, Unit, UnitFile, Word } from './types';

const wordFiles = import.meta.glob<Word[]>('../../../content/words/*.json', {
  eager: true,
  import: 'default',
});
const unitFiles = import.meta.glob<UnitFile>('../../../content/units/*.json', {
  eager: true,
  import: 'default',
});

const grammarFiles = import.meta.glob<GrammarPoint[]>('../../../content/grammar/*.json', {
  eager: true,
  import: 'default',
});

const storyFiles = import.meta.glob<Story>('../../../content/stories/*.json', {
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

const GRAMMAR = new Map(
  Object.values(grammarFiles)
    .flat()
    .map((point) => [point.id, point]),
);

/** Một điểm ngữ pháp kèm câu ví dụ và bài đầu tiên dạy nó. */
export type GrammarEntry = {
  point: GrammarPoint;
  unit: UnitFile;
  lessonId: string;
  examples: Sentence[];
};

/** Mọi điểm ngữ pháp đã gắn vào bài, theo thứ tự học. */
export const GRAMMAR_ENTRIES: readonly GrammarEntry[] = (() => {
  const found = new Map<string, GrammarEntry>();
  for (const unit of UNITS) {
    for (const lesson of unit.lessons) {
      for (const id of lesson.grammar) {
        const point = GRAMMAR.get(id);
        if (!point || found.has(id)) continue;
        const examples = point.examples.flatMap(
          (sid) => unit.sentences.find((s) => s.id === sid) ?? [],
        );
        found.set(id, { point, unit, lessonId: lesson.id, examples });
      }
    }
  }
  return [...found.values()];
})();

export const findGrammar = (id: string): GrammarEntry | null =>
  GRAMMAR_ENTRIES.find((entry) => entry.point.id === id) ?? null;

/** Truyện đọc theo thứ tự unit. */
export const STORIES: readonly Story[] = Object.values(storyFiles).sort((a, b) =>
  a.id.localeCompare(b.id),
);

export const findStory = (id: string): Story | null => STORIES.find((s) => s.id === id) ?? null;

/** Từ đã học tới hết unit này (dùng để tra nghĩa trong truyện). */
export function wordsKnownAt(unitId: string): Word[] {
  const last = UNITS.find((u) => u.id === unitId)?.lessons.at(-1);
  return (last && findLesson(last.id)?.known) || [];
}

export type LessonData = {
  unit: Unit;
  lesson: Lesson;
  words: Word[]; // từ mới của bài, đúng thứ tự
  sentences: Sentence[]; // câu của bài
  known: Word[]; // mọi từ đã học tính đến hết bài này
  grammar?: GrammarEntry[]; // điểm ngữ pháp của bài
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
        grammar: lesson.grammar.flatMap((id) => findGrammar(id) ?? []),
      };
    }
  }
  return null;
}

/**
 * Cả unit gộp thành một "bài" để sinh bài kiểm tra: mọi từ mới, mọi câu của các bài.
 * Unit không còn trong nội dung hoặc chưa có bài thì trả null.
 */
export function findUnit(unitId: string): LessonData | null {
  const unit = UNITS.find((u) => u.id === unitId);
  const last = unit?.lessons[unit.lessons.length - 1];
  const end = last && findLesson(last.id);
  if (!unit || !end) return null;
  const lessons = unit.lessons.flatMap((l) => findLesson(l.id) ?? []);
  const unique = <T extends { id: string }>(items: T[]): T[] => [
    ...new Map(items.map((item) => [item.id, item])).values(),
  ];
  const words = unique(lessons.flatMap((l) => l.words));
  const sentences = unique(lessons.flatMap((l) => l.sentences));
  const lesson = {
    id: unit.id,
    title: 'Kiểm tra',
    newWords: words.map((w) => w.id),
    grammar: [],
    sentences: sentences.map((s) => s.id),
  };
  return { unit, lesson, words, sentences, known: end.known };
}

/** Bài đầu tiên dạy từ này hoặc có câu này; nội dung không còn thì trả null. */
export function findHome(id: string): LessonData | null {
  const lesson = UNITS.flatMap((u) => u.lessons).find(
    (l) => l.newWords.includes(id) || l.sentences.includes(id),
  );
  return lesson ? findLesson(lesson.id) : null;
}

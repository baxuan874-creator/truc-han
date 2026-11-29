import { describe, expect, it } from 'vitest';
import { findLesson, UNITS } from '../content/repo';
import { buildDemoLesson } from './demoLesson';

const lessons = UNITS.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));

describe('bài giả', () => {
  it('có bài để học', () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  it.each(lessons)('%s: mỗi từ có thẻ rồi mới bị hỏi', (id) => {
    const data = findLesson(id);
    if (!data) throw new Error(`Không thấy bài ${id}`);
    expect(data.words.length).toBe(data.lesson.newWords.length);

    const exercises = buildDemoLesson(id, data.words);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    expect(exercises).toEqual(buildDemoLesson(id, data.words));
    for (const word of data.words) {
      const mine = exercises.filter((e) => e.wordId === word.id);
      expect(mine.map((e) => e.type)).toEqual(['E01', 'choice']);
    }
    for (const exercise of exercises) {
      if (exercise.type !== 'choice') continue;
      expect(exercise.options).toContain(exercise.wordId);
      expect(new Set(exercise.options).size).toBe(Math.min(4, data.words.length));
    }
  });
});

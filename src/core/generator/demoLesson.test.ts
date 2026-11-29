import { describe, expect, it } from 'vitest';
import { findLesson, UNITS } from '../content/repo';
import { buildDemoLesson } from './demoLesson';

const lessons = UNITS.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));

describe('bài giả', () => {
  it('có bài để học', () => {
    expect(lessons.length).toBeGreaterThan(0);
  });

  it.each(lessons)('%s: có thẻ rồi mới hỏi, đủ E02–E04', (id) => {
    const data = findLesson(id);
    if (!data) throw new Error(`Không thấy bài ${id}`);
    expect(data.words.length).toBe(data.lesson.newWords.length);

    const exercises = buildDemoLesson(id, data.words);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    expect(exercises).toEqual(buildDemoLesson(id, data.words));

    for (const word of data.words) {
      const mine = exercises.filter((e) => e.type !== 'E04' && e.wordId === word.id);
      expect(mine.map((e) => e.type).sort()).toEqual(['E01', 'E02', 'E03']);
      expect(mine[0]?.type).toBe('E01');
      expect(exercises.some((e) => e.type === 'E04' && e.wordIds.includes(word.id))).toBe(true);
    }

    const seen = new Set<string>();
    for (const exercise of exercises) {
      if (exercise.type === 'E01') {
        seen.add(exercise.wordId);
      } else if (exercise.type === 'E04') {
        const ids = [...exercise.wordIds].sort();
        expect(ids.length).toBe(Math.min(4, data.words.length));
        expect([...exercise.pinyinOrder].sort()).toEqual(ids);
        expect([...exercise.meaningOrder].sort()).toEqual(ids);
        expect(exercise.pinyinOrder).not.toEqual(exercise.wordIds);
        expect(exercise.meaningOrder).not.toEqual(exercise.wordIds);
        expect(ids.every((wordId) => seen.has(wordId))).toBe(true);
      } else {
        expect(seen.has(exercise.wordId)).toBe(true);
        expect(exercise.options).toContain(exercise.wordId);
        expect(new Set(exercise.options).size).toBe(Math.min(4, data.words.length));
      }
    }
  });

  it.each(lessons)('%s: không quá 2 bước cùng dạng liên tiếp', (id) => {
    const types = buildDemoLesson(id, findLesson(id)?.words ?? []).map((e) => e.type);
    for (let i = 2; i < types.length; i++) {
      expect(new Set(types.slice(i - 2, i + 1)).size).toBeGreaterThan(1);
    }
  });
});

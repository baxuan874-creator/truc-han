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

    const exercises = buildDemoLesson(data);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
    expect(exercises).toEqual(buildDemoLesson(data));

    for (const word of data.words) {
      const mine = exercises.filter(
        (e) => (e.type === 'E01' || e.type === 'E02' || e.type === 'E03') && e.wordId === word.id,
      );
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
      } else if (exercise.type === 'E02' || exercise.type === 'E03') {
        expect(seen.has(exercise.wordId)).toBe(true);
        expect(exercise.options).toContain(exercise.wordId);
        expect(new Set(exercise.options).size).toBe(Math.min(4, data.words.length));
      }
    }
  });

  it.each(lessons)('%s: có E05–E07, mỗi câu một lần, đáp án ghép được', (id) => {
    const data = findLesson(id);
    if (!data) throw new Error(`Không thấy bài ${id}`);
    const exercises = buildDemoLesson(data);
    const used: string[] = [];
    for (const type of ['E05', 'E06', 'E07']) {
      expect(exercises.filter((e) => e.type === type).length).toBe(2);
    }
    for (const exercise of exercises) {
      if (!('sentenceId' in exercise)) continue;
      used.push(exercise.sentenceId);
      const sentence = data.sentences.find((s) => s.id === exercise.sentenceId);
      if (!sentence) throw new Error(`Không thấy câu ${exercise.sentenceId}`);
      if (exercise.type === 'E07') {
        const byId = new Map(data.known.map((w) => [w.id, w.hanzi]));
        expect(byId.get(exercise.wordId)).toBe(sentence.tokens[exercise.blank]);
        expect(exercise.options).toContain(exercise.wordId);
        const shown = exercise.options.map((o) => byId.get(o));
        expect(new Set(shown).size).toBe(exercise.options.length);
        expect(shown.length).toBeGreaterThan(2);
      } else {
        const left = [...exercise.tiles];
        for (const tile of exercise.answer) {
          expect(left).toContain(tile);
          left.splice(left.indexOf(tile), 1);
        }
        expect(left.length).toBeGreaterThan(0); // có mảnh gây nhiễu
        expect(left.some((tile) => exercise.answer.includes(tile))).toBe(false);
        expect(exercise.tiles.slice(0, exercise.answer.length)).not.toEqual(exercise.answer);
      }
    }
    expect(new Set(used).size).toBe(used.length);
  });

  it.each(lessons)('%s: không quá 2 bước cùng dạng liên tiếp', (id) => {
    const data = findLesson(id);
    if (!data) throw new Error(`Không thấy bài ${id}`);
    const types = buildDemoLesson(data).map((e) => e.type);
    for (let i = 2; i < types.length; i++) {
      expect(new Set(types.slice(i - 2, i + 1)).size).toBeGreaterThan(1);
    }
  });
});

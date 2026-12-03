import { describe, expect, it } from 'vitest';
import { findLesson, GRAMMAR_ENTRIES, UNITS } from '../content/repo';
import { isGraded } from '../lesson/exercise';
import { arrange } from '../lesson/grade';
import { mistakesOf } from '../lesson/mistakes';
import { advance, startSession } from '../lesson/session';
import { buildRound } from '../notebook/round';
import { addMiss } from '../notebook/entry';
import { fixesFor } from './grammarExercises';
import { buildLesson } from './lessonBuilder';
import { RULES } from './rules';

const lessons = UNITS.flatMap((u) => u.lessons)
  .flatMap((l) => findLesson(l.id) ?? [])
  .filter((data) => (data.grammar ?? []).length > 0);

describe('ngữ pháp trong bài', () => {
  it('nội dung thật có bài dạy ngữ pháp', () => {
    expect(lessons.length).toBeGreaterThan(0);
    expect(GRAMMAR_ENTRIES.every((e) => e.examples.length >= 3)).toBe(true);
  });

  it('E18 có đủ mảnh để xếp câu đúng, kèm mảnh thừa của câu sai', () => {
    for (const { point, unit } of GRAMMAR_ENTRIES) {
      const made = fixesFor([{ point, unit, lessonId: '', examples: [] }], unit.sentences, [], 'x');
      expect(made.length).toBe(point.fixes.length);
      for (const e of made) {
        const fix = point.fixes.find((f) => f.right === e.sentenceId)!;
        const left = [...e.tiles];
        for (const token of e.answer) expect(left.splice(left.indexOf(token), 1)).toEqual([token]);
        for (const token of fix.wrong) expect(e.tiles).toContain(token);
        expect(e.tiles).not.toEqual(e.answer);
      }
    }
  });

  it.each(lessons.map((d) => [d.lesson.id, d] as const))('%s: thẻ rồi mới sửa câu', (_, data) => {
    const exercises = buildLesson(data);
    const card = exercises.findIndex((e) => e.type === 'NP');
    const fixes = exercises.filter((e) => e.type === 'E18');
    expect(card).toBeGreaterThanOrEqual(0);
    expect(fixes.length).toBeGreaterThanOrEqual(1);
    expect(fixes.length).toBeLessThanOrEqual(RULES.fixItems);
    expect(exercises.findIndex((e) => e.type === 'E18')).toBeGreaterThan(card);
    expect(isGraded(exercises[card]!)).toBe(false);
    const tiled = exercises.flatMap((e) => ('tiles' in e ? [e.sentenceId] : []));
    expect(new Set(tiled).size).toBe(tiled.length);
  });

  it('qua thẻ không cần trả lời; sai E18 thì vào sổ lỗi và hỏi lại đúng dạng', () => {
    const data = lessons[0]!;
    const all = buildLesson(data);
    const card = all.find((e) => e.type === 'NP')!;
    const fix = all.find((e) => e.type === 'E18')!;
    const exercises = [card, fix];
    let session = advance(startSession('x', exercises), exercises, 0);
    expect(session.queue).toEqual([fix.id]);
    session = arrange(session, exercises, [0]);
    expect(session.result?.correct).toBe(false);
    const mistakes = mistakesOf(exercises, session);
    expect(mistakes).toEqual([{ id: (fix as { sentenceId: string }).sentenceId, type: 'E18' }]);
    const round = buildRound(
      [addMiss(undefined, mistakes[0]!, '2026-12-01')],
      { words: data.known, home: () => data },
      '2026-12-03',
      false,
    );
    expect(round[0]?.exercise.type).toBe('E18');
  });
});

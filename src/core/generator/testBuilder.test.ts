import { describe, expect, it } from 'vitest';
import { isGraded, type Exercise } from '../lesson/exercise';
import type { Mistake } from '../notebook/entry';
import { buildTest } from './testBuilder';
import { testLesson } from './testData';
import { TEST_RULES } from './testRules';
import { buildWeakReview } from './weakBuilder';

const data = testLesson(12, 4);
const count = (list: Exercise[], type: Exercise['type']) =>
  list.filter((e) => e.type === type).length;

describe('bài kiểm tra unit', () => {
  const test = buildTest(data, 0);

  it('đủ số câu, câu nào cũng chấm điểm, không trùng mã', () => {
    expect(test).toHaveLength(TEST_RULES.questions);
    expect(test.every(isGraded)).toBe(true);
    expect(new Set(test.map((e) => e.id)).size).toBe(test.length);
  });

  it('trộn đủ các dạng', () => {
    expect(count(test, 'E04')).toBe(1);
    expect(count(test, 'E08')).toBe(TEST_RULES.listenWords);
    for (const type of ['E05', 'E06', 'E09'] as const) expect(count(test, type)).toBeGreaterThan(0);
    expect(count(test, 'E02') + count(test, 'E03')).toBeGreaterThan(0);
  });

  it('cùng lần làm ra cùng đề, lần sau ra đề khác', () => {
    expect(buildTest(data, 0)).toEqual(test);
    expect(buildTest(data, 1)).not.toEqual(test);
  });

  it('mọi từ của unit đều được hỏi', () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      const seen = new Set(
        buildTest(data, attempt).flatMap((e) => {
          if (e.type === 'E04') return e.wordIds;
          if ('tiles' in e) return e.wordIds;
          return 'wordId' in e ? [e.wordId] : [];
        }),
      );
      expect(data.words.filter((w) => !seen.has(w.id))).toEqual([]);
    }
  });

  it('unit ít từ thì đề ngắn hơn, không lặp vô hạn', () => {
    const small = buildTest(testLesson(3, 0), 0);
    expect(small.length).toBeGreaterThan(0);
    expect(small.length).toBeLessThanOrEqual(TEST_RULES.questions);
  });
});

describe('bài ôn phần yếu', () => {
  const [first, second] = data.words;
  const sentence = data.sentences[0];

  it('xem lại từ sai rồi hỏi hai kiểu, làm lại câu sai đúng dạng', () => {
    const weak: Mistake[] = [
      { id: first?.id ?? '', type: 'word' },
      { id: second?.id ?? '', type: 'word' },
      { id: sentence?.id ?? '', type: 'E09' },
    ];
    const ids = buildWeakReview(data, weak).map((e) => e.id);
    expect(ids.slice(0, 2)).toEqual([`E01:${first?.id}`, `E02:${first?.id}`]);
    expect(ids).toContain(`E03:${second?.id}`);
    expect(ids).toContain(`E09:${sentence?.id}`);
    expect(ids).toHaveLength(7);
  });

  it('sai nhiều vẫn giới hạn số câu; mục không còn trong nội dung thì bỏ', () => {
    const weak: Mistake[] = [
      ...data.words.map((w) => ({ id: w.id, type: 'word' as const })),
      ...data.sentences.map((s) => ({ id: s.id, type: 'E05' as const })),
    ];
    const graded = buildWeakReview(data, weak).filter(isGraded);
    expect(graded.length).toBeLessThanOrEqual(TEST_RULES.weakGraded);
    expect(buildWeakReview(data, [{ id: 'khong-co', type: 'word' }])).toEqual([]);
  });
});

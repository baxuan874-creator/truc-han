import { describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { buildPath } from '../path/path';
import { testId, type Progress } from '../path/progress';
import { newCard } from '../srs/card';
import { healthOf, nextScenery, plantsOf, stageOf, unlockedScenery } from './garden';

const data = testLesson(6, 0);
const units = [{ ...data.unit, lessons: [data.lesson] }];
const done = (id: string): Progress => ({
  id,
  times: 1,
  best: 100,
  lastDay: '2026-12-01',
  passedDay: '2026-12-01',
  weak: [],
});

describe('vườn trúc', () => {
  it('cây lớn theo số bài, đạt kiểm tra thì nở hoa', () => {
    expect([0, 1, 2, 3, 4, 5].map((n) => stageOf(n, 5, false))).toEqual([0, 1, 1, 2, 2, 3]);
    expect(stageOf(5, 5, true)).toBe(4);
    const progress = [done(data.lesson.id), done(testId(data.unit.id))];
    const plants = plantsOf(buildPath(units, progress, []), [], '2026-12-01');
    expect(plants[0]).toMatchObject({ number: 1, stage: 4, done: 1, lessons: 1 });
  });

  it('sức sống theo tỉ lệ thẻ quá hạn', () => {
    expect(healthOf(0, 0)).toBe('green');
    expect(healthOf(2, 10)).toBe('green');
    expect(healthOf(3, 10)).toBe('thirsty');
    expect(healthOf(5, 10)).toBe('thirsty');
    expect(healthOf(6, 10)).toBe('dry');
  });

  it('thẻ hẹn hôm nay chưa tính quá hạn; thẻ của unit khác không tính', () => {
    const word = data.lesson.newWords[0] ?? '';
    const cards = [newCard(word, 'read', '2026-11-30'), newCard('khac', 'read', '2026-11-01')];
    const path = buildPath(units, [done(data.lesson.id)], []);
    expect(plantsOf(path, cards, '2026-12-01')[0]).toMatchObject({ health: 'green', overdue: 0 });
    expect(plantsOf(path, cards, '2026-12-02')[0]).toMatchObject({ health: 'dry', overdue: 1 });
  });

  it('cảnh vật mở theo tổng XP', () => {
    expect(unlockedScenery(0)).toEqual([]);
    expect(unlockedScenery(150)).toEqual(['stone', 'lantern']);
    expect(nextScenery(150)?.id).toBe('pond');
    expect(nextScenery(5000)).toBeUndefined();
  });
});

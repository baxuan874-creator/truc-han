import { describe, expect, it } from 'vitest';
import { emptyDay } from '../daily/log';
import { testLesson } from '../generator/testData';
import { buildPath } from '../path/path';
import { testId, type Progress } from '../path/progress';
import { newCard } from '../srs/card';
import { addDays } from '../srs/day';
import { BADGES, badgesOf, badgeStats, parseSeen } from './badges';

const TODAY = '2026-12-20';
const { unit, lesson } = testLesson(6, 0);
const passed = (id: string, passedDay: string | null): Progress => ({
  id,
  times: 1,
  best: 90,
  lastDay: TODAY,
  passedDay,
  weak: [],
});

const stats = (over: Partial<Parameters<typeof badgeStats>[0]> = {}) => {
  const source = { logs: [], progress: [], cards: [], today: TODAY, ...over };
  const path = buildPath([{ ...unit, lessons: [lesson] }], source.progress, []);
  return badgeStats({ ...source, path });
};
const earned = (value: ReturnType<typeof stats>) =>
  badgesOf(value).flatMap((b) => (b.earned ? b.id : []));

describe('huy hiệu', () => {
  it('máy mới chưa có huy hiệu; mã không trùng', () => {
    expect(earned(stats())).toEqual([]);
    expect(new Set(BADGES.map((b) => b.id)).size).toBe(BADGES.length);
  });

  it('đếm bài xong và kiểm tra đạt, không tính lần trượt', () => {
    const progress = [passed(lesson.id, TODAY), passed(testId(unit.id), null)];
    expect(stats({ progress })).toMatchObject({ lessons: 1, tests: 0 });
    expect(earned(stats({ progress }))).toEqual(['lessons-1']);
    const done = [passed(lesson.id, TODAY), passed(testId(unit.id), TODAY)];
    expect(earned(stats({ progress: done }))).toEqual(['lessons-1', 'tests-1']);
  });

  it('chuỗi tính theo lần dài nhất, mất chuỗi vẫn giữ huy hiệu', () => {
    const logs = [10, 9, 8].map((ago) => ({ ...emptyDay(addDays(TODAY, -ago)), rounds: 1 }));
    expect(stats({ logs }).streak).toBe(3);
    expect(earned(stats({ logs }))).toContain('streak-3');
  });

  it('cộng XP và các bộ đếm qua nhiều ngày; mỗi từ đếm một lần', () => {
    const logs = [
      { ...emptyDay('2026-12-19'), xp: 60, cards: 70, perfect: 2 },
      { ...emptyDay(TODAY), xp: 45, cards: 30, perfect: 3 },
    ];
    const cards = ['a', 'b'].flatMap((id) => [
      newCard(id, 'read', TODAY),
      newCard(id, 'listen', TODAY),
    ]);
    const value = stats({ logs, cards });
    expect(value).toMatchObject({ xp: 105, cards: 100, perfect: 5, words: 2 });
    expect(earned(value)).toEqual(['xp-100', 'cards-100', 'perfect-5']);
  });

  it('tiến độ không vượt quá mốc', () => {
    const first = badgesOf({ ...stats(), xp: 9999 }).find((b) => b.id === 'xp-100');
    expect(first).toMatchObject({ value: 100, earned: true });
  });

  it('danh sách đã báo bị hỏng thì coi như trống', () => {
    expect(parseSeen(undefined)).toEqual([]);
    expect(parseSeen('hỏng')).toEqual([]);
    expect(parseSeen('{"a":1}')).toEqual([]);
    expect(parseSeen('["xp-100",3]')).toEqual(['xp-100']);
  });
});

import { describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { buildLesson } from '../generator/lessonBuilder';
import { startSession } from '../lesson/session';
import { isGraded } from '../lesson/exercise';
import { addDays, dayOf } from '../srs/day';
import { startReview } from '../srs/session';
import { addCard, addRound, emptyDay, longestRun, parseDayLog, xpFor, type Round } from './log';
import { pickQuests, QUEST_LIST, questsOf } from './quests';
import { reviewRound, sessionRound, speakRoundResult } from './rounds';
import { rewardOf, snapshotOf } from './snapshot';
import { lastWeek, streakOf } from './streak';

const START = '2026-12-01';
const studied = (offset: number) => ({ ...emptyDay(addDays(START, offset)), rounds: 1 });
const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => studied(from + i));
const on = (offset: number) => addDays(START, offset);

const lesson: Round = { kind: 'lesson', first: true, graded: 12, correct: 11, bestRun: 8, ms: 1000 };

describe('XP', () => {
  it('bài mới 10, đúng hết thêm 5, học lại 5', () => {
    expect(xpFor(lesson)).toBe(10);
    expect(xpFor({ ...lesson, correct: 12 })).toBe(15);
    expect(xpFor({ ...lesson, first: false })).toBe(5);
    expect(xpFor({ ...lesson, graded: 0, correct: 0 })).toBe(10);
  });

  it('kiểm tra: trượt không có XP', () => {
    const test: Round = { ...lesson, kind: 'test', passed: false };
    expect(xpFor(test)).toBe(0);
    expect(xpFor({ ...test, passed: true })).toBe(10);
    expect(xpFor({ ...test, passed: true, first: false, correct: 12 })).toBe(10);
  });

  it('cứ 10 thẻ được 5 XP', () => {
    let log = emptyDay(START);
    for (let i = 1; i <= 25; i++) {
      log = addCard(log);
      expect(log.xp).toBe(Math.floor(i / 10) * 5);
    }
    expect(addRound(log, { ...lesson, kind: 'review' }).xp).toBe(10);
  });

  it('chuỗi đúng liên tiếp dài nhất', () => {
    expect(longestRun([])).toBe(0);
    expect(longestRun([true, true, false, true, true, true, false])).toBe(3);
  });
});

describe('chuỗi ngày và lá chắn', () => {
  it('đếm ngày liên tục; hôm nay chưa học thì chưa mất', () => {
    expect(streakOf([], START)).toMatchObject({ days: 0, shields: 0, today: false });
    expect(streakOf(range(0, 2), on(2))).toMatchObject({ days: 3, today: true });
    expect(streakOf(range(0, 2), on(3))).toMatchObject({ days: 3, today: false });
    expect(streakOf(range(0, 2), on(4))).toMatchObject({ days: 0 });
  });

  it('ngày mở app mà không học thì không tính', () => {
    expect(streakOf([emptyDay(START)], START).days).toBe(0);
  });

  it('7 ngày được 1 lá chắn, nghỉ một ngày thì tự dùng', () => {
    expect(streakOf(range(0, 6), on(6))).toMatchObject({ days: 7, shields: 1 });
    expect(streakOf(range(0, 6), on(8))).toMatchObject({ days: 7, shields: 0, frozen: [on(7)] });
    const back = [...range(0, 6), studied(8)];
    expect(streakOf(back, on(8))).toMatchObject({ days: 8, shields: 0, frozen: [on(7)] });
  });

  it('nghỉ quá số lá chắn thì làm lại từ đầu, hết lá chắn', () => {
    expect(streakOf(range(0, 6), on(9))).toMatchObject({ days: 0, shields: 0, frozen: [] });
    const back = [...range(0, 6), studied(9)];
    expect(streakOf(back, on(9))).toMatchObject({ days: 1, shields: 0 });
  });

  it('giữ tối đa 2 lá chắn', () => {
    expect(streakOf(range(0, 27), on(27))).toMatchObject({ days: 28, shields: 2 });
    expect(streakOf(range(0, 27), on(30))).toMatchObject({ days: 28, shields: 0 });
  });

  it('đồng hồ chỉnh lùi: ngày phía sau tạm không tính', () => {
    expect(streakOf(range(0, 3), on(1))).toMatchObject({ days: 2, today: true });
  });

  it('đổi ngày theo giờ máy lúc nửa đêm', () => {
    const late = dayOf(new Date(2026, 11, 31, 23, 59));
    const early = dayOf(new Date(2027, 0, 1, 0, 1));
    const logs = [late, early].map((day) => ({ ...emptyDay(day), rounds: 1 }));
    expect(streakOf(logs, early)).toMatchObject({ days: 2, today: true });
  });

  it('bảy ngày gần nhất', () => {
    const week = lastWeek(range(0, 6), on(8));
    expect(week.map((d) => d.state)).toEqual([
      ...Array<string>(5).fill('studied'),
      'frozen',
      'open',
    ]);
  });
});

describe('nhiệm vụ ngày', () => {
  const days = Array.from({ length: 60 }, (_, i) => on(i));

  it('ba nhiệm vụ khác nhóm, cố định theo ngày, đổi giữa các ngày', () => {
    for (const day of days) {
      const picked = pickQuests(day, 20);
      expect(picked).toEqual(pickQuests(day, 20));
      const groups = picked.map((id) => QUEST_LIST.find((q) => q.id === id)?.group);
      expect(new Set(groups).size).toBe(3);
    }
    expect(new Set(days.map((day) => pickQuests(day, 20).join())).size).toBeGreaterThan(10);
  });

  it('không đủ thẻ đến hạn thì không giao nhiệm vụ ôn thẻ', () => {
    expect(days.some((day) => pickQuests(day, 9).includes('cards10'))).toBe(false);
    expect(days.some((day) => pickQuests(day, 10).includes('cards10'))).toBe(true);
  });

  it('chưa có truyện đọc được thì không giao nhiệm vụ đọc truyện', () => {
    expect(days.some((day) => pickQuests(day, 20).includes('story1'))).toBe(false);
    expect(days.some((day) => pickQuests(day, 20, 1).includes('story1'))).toBe(true);
  });

  it('đọc xong truyện tính vào nhiệm vụ; file sao lưu cũ thiếu bộ đếm thì là 0', () => {
    const log = { ...emptyDay(START, ['story1']), stories: 1 };
    expect(questsOf(log)).toMatchObject([{ id: 'story1', done: true }]);
    const { stories: _omit, ...old } = emptyDay(START);
    expect(parseDayLog(old)?.stories).toBe(0);
  });

  it('tiến độ không vượt mục tiêu, bỏ mã lạ', () => {
    const log = { ...emptyDay(START, ['lesson1', 'khong-co']), lessons: 3 };
    expect(questsOf(log)).toMatchObject([{ id: 'lesson1', value: 1, done: true }]);
  });
});

describe('phần thưởng', () => {
  it('báo đạt mục tiêu, thêm ngày chuỗi, xong nhiệm vụ đúng một lần', () => {
    const old = emptyDay(START, ['lesson1']);
    const once = addRound(old, { ...lesson, correct: 12 });
    const before = snapshotOf([old], START, 10);
    const middle = snapshotOf([once], START, 10);
    expect(rewardOf(before, middle)).toMatchObject({
      gained: 15,
      goalReached: true,
      streakUp: true,
      quests: ['Học xong 1 bài'],
    });
    const twice = snapshotOf([addRound(once, lesson)], START, 10);
    expect(rewardOf(middle, twice)).toMatchObject({
      gained: 10,
      goalReached: false,
      streakUp: false,
      quests: [],
    });
  });

  it('lượt kéo qua nửa đêm tính cho ngày mới', () => {
    const first = { ...emptyDay(START), rounds: 1, xp: 30 };
    const next = { ...emptyDay(on(1)), rounds: 1, xp: 5 };
    const reward = rewardOf(
      snapshotOf([first], START, 20),
      snapshotOf([first, next], on(1), 20),
    );
    expect(reward).toMatchObject({ gained: 5, streakUp: true, goalReached: false });
  });
});

describe('đổi lượt làm bài thành kết quả', () => {
  it('bài học làm đúng hết', () => {
    const exercises = buildLesson(testLesson(6, 0));
    const graded = exercises.filter(isGraded).length;
    const session = { ...startSession('l', exercises), queue: [] };
    expect(sessionRound('lesson', exercises, session)).toMatchObject({
      graded,
      correct: graded,
      bestRun: graded,
    });
  });

  it('lượt ôn không có thẻ nào thì không tính', () => {
    expect(reviewRound('review', startReview([]), new Set())).toBeNull();
    const session = { ...startReview(['a', 'b']), missed: ['a'] };
    expect(reviewRound('review', session, new Set(['a', 'b']))).toMatchObject({
      graded: 2,
      correct: 1,
      listened: 1,
    });
  });

  it('lượt nói phải làm ít nhất một nửa', () => {
    expect(speakRoundResult([null, null], 0)).toBeNull();
    expect(speakRoundResult([true, null, null, null], 0)).toBeNull();
    expect(speakRoundResult([true, false, null, null], 0)).toMatchObject({ spoken: 1 });
  });
});

describe('đọc sổ ngày', () => {
  it('đúng cấu trúc thì nhận, sai thì bỏ', () => {
    const log = addRound(emptyDay(START, ['lesson1']), lesson);
    expect(parseDayLog(JSON.parse(JSON.stringify(log)))).toEqual(log);
    expect(parseDayLog({ ...log, xp: -1 })).toBeNull();
    expect(parseDayLog({ ...log, day: '2026-13-01' })).toBeNull();
    expect(parseDayLog({ ...log, quests: [1] })).toBeNull();
    expect(parseDayLog({})).toBeNull();
  });
});

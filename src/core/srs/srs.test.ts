import { describe, expect, it } from 'vitest';
import { testWord } from '../generator/testData';
import { cardId, newCard, startingKinds, type CardKind, type StudyCard } from './card';
import { addDays, dayLabel, dayOf, daysBetween, isDay } from './day';
import { reviewExercise } from './exercise';
import { parseAttempt, parseCard } from './parse';
import { dueWordIds, forecast, planReview, spaceCards } from './queue';
import { SRS } from './rules';
import { reviewCard } from './scheduler';

const today = '2026-11-30';
const card = (word: string, kind: CardKind = 'read', due = today): StudyCard => ({
  ...newCard(word, kind, today),
  due,
});

describe('ngày học', () => {
  it('lấy ngày theo giờ máy, kể cả sát nửa đêm', () => {
    expect(dayOf(new Date(2026, 10, 30, 0, 1))).toBe(today);
    expect(dayOf(new Date(2026, 10, 30, 23, 59))).toBe(today);
  });

  it('cộng ngày qua tháng, qua năm', () => {
    expect(addDays(today, 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(daysBetween(today, '2026-12-07')).toBe(7);
  });

  it('nhận ra ngày sai và đặt tên ngày', () => {
    expect(isDay(today)).toBe(true);
    for (const bad of ['2026-02-30', '2026-13-01', '30/11/2026', 5]) expect(isDay(bad)).toBe(false);
    expect(dayLabel(today, today)).toBe('Hôm nay');
    expect(dayLabel('2026-12-01', today)).toBe('Ngày mai');
    expect(dayLabel('2026-12-03', today)).toBe('Thứ Năm 03/12');
    expect(dayLabel('2027-01-02', today)).toBe('Thứ Bảy 02/01/2027');
  });
});

describe('thẻ', () => {
  it('thẻ mới hẹn ngày hôm sau', () => {
    expect(newCard('w', 'read', today)).toMatchObject({ id: 'w#read', due: '2026-12-01' });
  });

  it('trợ từ không có thẻ nghe', () => {
    expect(startingKinds(testWord(0))).toEqual(['read', 'listen']);
    expect(startingKinds(testWord(1, 'trợ từ'))).toEqual(['read']);
  });

  it('thẻ đọc hỏi E02, thẻ nghe hỏi E08, thẻ nhớ – nói thì lật', () => {
    const words = [0, 1, 2, 3, 4].map((i) => testWord(i));
    const [word] = words;
    if (!word) throw new Error('thiếu từ');
    const ask = (kind: CardKind) =>
      reviewExercise(card(word.id, kind), word, [words], today)?.type ?? null;
    expect([ask('read'), ask('listen'), ask('recall')]).toEqual(['E02', 'E08', null]);
  });
});

describe('lịch FSRS', () => {
  const first = card('w');

  it('luôn hẹn ít nhất ngày hôm sau, nhớ thì xa hơn quên', () => {
    const good = reviewCard(first, true, today);
    const again = reviewCard(first, false, today);
    expect(again.due > today).toBe(true);
    expect(good.due > again.due).toBe(true);
    expect(good.lastReview).toBe(today);
    expect(good.scheduledDays).toBe(daysBetween(today, good.due));
  });

  it('nhớ liên tiếp thì khoảng cách dài dần; quên thì ngắn lại', () => {
    let current = first;
    const gaps: number[] = [];
    let day = today;
    for (let i = 0; i < 4; i++) {
      current = reviewCard(current, true, day);
      gaps.push(daysBetween(day, current.due));
      day = current.due;
    }
    gaps.slice(1).forEach((gap, i) => expect(gap).toBeGreaterThan(gaps[i] ?? 0));
    const lapsed = reviewCard(current, false, day);
    expect(lapsed.lapses).toBe(current.lapses + 1);
    expect(daysBetween(day, lapsed.due)).toBeLessThan(gaps.at(-1) ?? 0);
  });

  it('máy bị chỉnh lùi ngày không làm lỗi', () => {
    const done = reviewCard(first, true, today);
    const back = reviewCard(done, true, '2026-11-01');
    expect(back.lastReview).toBe(today);
    expect(back.due > today).toBe(true);
  });
});

describe('chọn thẻ ôn', () => {
  it('chỉ lấy thẻ đến hạn, thẻ nghe bị tắt thì để lại', () => {
    const cards = [
      card('a'),
      card('b', 'read', '2026-11-20'),
      card('c', 'read', '2026-12-01'),
      card('d', 'listen'),
    ];
    const plan = planReview(cards, today, 0, true);
    expect(plan.queue.map((c) => c.wordId).sort()).toEqual(['a', 'b']);
    expect(plan).toMatchObject({ held: 0, muted: 1 });
    expect(planReview(cards, '2026-12-01', 0, false).queue).toHaveLength(4);
  });

  it('giữ giới hạn mỗi ngày, ưu tiên thẻ hẹn lâu nhất', () => {
    const cards = Array.from({ length: SRS.dailyLimit + 5 }, (_, i) =>
      card(`w${i}`, 'read', i < 5 ? '2026-11-01' : today),
    );
    const plan = planReview(cards, today, 10, false);
    expect(plan.queue).toHaveLength(SRS.dailyLimit - 10);
    expect(plan.held).toBe(15);
    expect(plan.queue.filter((c) => c.due === '2026-11-01')).toHaveLength(5);
    expect(planReview(cards, today, SRS.dailyLimit + 1, false).queue).toHaveLength(0);
  });

  it('không để hai thẻ của một từ đứng liền nhau', () => {
    const cards = ['a', 'b', 'c'].flatMap((w) => [card(w, 'read'), card(w, 'listen')]);
    const mixed = spaceCards(cards);
    expect(mixed).toHaveLength(cards.length);
    mixed.slice(1).forEach((c, i) => expect(c.wordId).not.toBe(mixed[i]?.wordId));
  });

  it('đếm lịch sắp tới và từ đọc đến hạn', () => {
    const cards = [
      card('a', 'read', '2026-12-01'),
      card('b', 'listen', '2026-12-01'),
      card('c', 'read', '2026-12-20'),
      card('d', 'read', today),
      card('e', 'read', '2026-11-02'),
      card('f', 'listen', today),
    ];
    expect(forecast(cards, today)).toEqual([{ day: '2026-12-01', count: 2 }]);
    expect(dueWordIds(cards, today)).toEqual(['e', 'd']);
  });
});

describe('đọc thẻ từ file', () => {
  it('đọc đúng thẻ tốt, từ chối thẻ hỏng', () => {
    const good = card('w');
    expect(parseCard(good)).toEqual(good);
    expect(parseCard({ ...good, id: cardId('khac', 'read') })).toBeNull();
    expect(parseCard({ ...good, due: 'mai' })).toBeNull();
    expect(parseCard({ ...good, stability: -1 })).toBeNull();
    expect(parseAttempt({ id: 1 })).toBeNull();
  });
});

describe('thẻ nhớ và thẻ viết (T22)', () => {
  const w = testWord(0);
  const card = (kind: 'recall' | 'write', reps: number) => ({ ...newCard(w.id, kind, '2026-12-01'), reps });

  it('thẻ nhớ xen kẽ lật thẻ và gõ pinyin; từ trùng nghĩa thì chỉ lật', () => {
    expect(reviewExercise(card('recall', 0), w, [[w]], '2026-12-02')).toBeNull();
    expect(reviewExercise(card('recall', 1), w, [[w]], '2026-12-02')?.type).toBe('E15');
    const twin = { ...testWord(1), vi: w.vi };
    expect(reviewExercise(card('recall', 1), w, [[w, twin]], '2026-12-02')).toBeNull();
  });

  it('thẻ viết hỏi từng chữ của từ', () => {
    expect(reviewExercise(card('write', 0), w, [[w]], '2026-12-02')).toMatchObject({
      type: 'E14',
      chars: [w.hanzi],
    });
  });
});

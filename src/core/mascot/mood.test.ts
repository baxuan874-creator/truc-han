import { describe, expect, it } from 'vitest';
import { emptyDay } from '../daily/log';
import { snapshotOf } from '../daily/snapshot';
import { resultLine, testLine, todayLine } from './mood';

describe('linh vật', () => {
  it('vẻ mặt theo kết quả lượt', () => {
    expect(resultLine(10, 10).mood).toBe('vui');
    expect(resultLine(8, 10).mood).toBe('vui');
    expect(resultLine(7, 10).mood).toBe('co-vu');
    expect(resultLine(4, 10).mood).toBe('buon');
    expect(resultLine(0, 0).mood).toBe('co-vu');
  });

  it('bài kiểm tra: đạt thì mừng, trượt thì cổ vũ hoặc buồn', () => {
    expect(testLine(true, 8, 10).mood).toBe('vui');
    expect(testLine(false, 7, 10).mood).toBe('co-vu');
    expect(testLine(false, 2, 10).mood).toBe('buon');
    expect(testLine(false, 0, 0).mood).toBe('co-vu');
  });

  it('lời chào theo tình hình hôm nay', () => {
    const today = '2026-12-01';
    expect(todayLine(snapshotOf([], today, 20)).mood).toBe('chao');
    const some = { ...emptyDay(today), rounds: 1, xp: 5 };
    expect(todayLine(snapshotOf([some], today, 20)).text).toContain('15 XP');
    expect(todayLine(snapshotOf([{ ...some, xp: 20 }], today, 20)).mood).toBe('vui');
  });
});

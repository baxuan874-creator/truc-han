import { describe, expect, it } from 'vitest';
import { metVisitors, nextVisitor, VISIT, VISITORS, visitorsOn } from './visitors';

const ids = (list: { id: string }[]) => list.map((v) => v.id);

describe('thú ghé thăm', () => {
  it('mốc chuỗi tăng dần', () => {
    const days = VISITORS.map((v) => v.days);
    expect(days).toEqual([...days].sort((a, b) => a - b));
    expect(new Set(days).size).toBe(days.length);
  });

  it('chưa đủ chuỗi thì vườn vắng', () => {
    expect(visitorsOn(1, '2026-12-04')).toEqual([]);
    expect(ids(visitorsOn(3, '2026-12-04'))).toEqual(['sparrow', 'butterfly']);
    expect(nextVisitor(3)?.id).toBe('rabbit');
    expect(nextVisitor(50)).toBeUndefined();
  });

  it('đông khách thì tối đa ba con, luôn có con mới nhất, không trùng', () => {
    for (let d = 1; d <= 28; d++) {
      const list = ids(visitorsOn(14, `2026-12-${String(d).padStart(2, '0')}`));
      expect(list).toHaveLength(VISIT.max);
      expect(list).toContain('cat');
      expect(new Set(list).size).toBe(VISIT.max);
    }
  });

  it('qua các ngày con nào cũng được ghé', () => {
    const seen = new Set<string>();
    for (let d = 1; d <= 20; d++) {
      for (const v of visitorsOn(50, `2026-12-${String(d).padStart(2, '0')}`)) seen.add(v.id);
    }
    expect(seen.size).toBe(VISITORS.length);
  });

  it('sổ sưu tầm tính theo chuỗi dài nhất', () => {
    expect(metVisitors(7)).toHaveLength(4);
  });
});

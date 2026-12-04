import { describe, expect, it } from 'vitest';
import { DECOR, itemOf, WEAR } from './items';
import { leavesOf, outfitOf, parseOwned, placedDecor, purchase, switchItem, type Owned } from './wallet';

const day = '2026-12-04';
const apply = (owned: Owned[], rows: Owned[]): Owned[] => [
  ...owned.filter((old) => !rows.some((row) => row.id === old.id)),
  ...rows,
];
const buy = (owned: Owned[], id: string, xp = 1000) => {
  const rows = purchase(owned, id, xp, day);
  if (!rows) throw new Error(`không đổi được ${id}`);
  return apply(owned, rows);
};

describe('danh mục', () => {
  it('mã không trùng, giá dương', () => {
    const all = [...DECOR, ...WEAR];
    expect(new Set(all.map((i) => i.id)).size).toBe(all.length);
    expect(all.every((i) => i.price > 0 && itemOf(i.id) !== undefined)).toBe(true);
  });
});

describe('lá trúc', () => {
  it('đổi đồ trừ lá và không bao giờ âm', () => {
    const owned = buy([], 'd-flowers', 100);
    expect(leavesOf(100, owned)).toBe(80);
    expect(leavesOf(0, owned)).toBe(0);
  });

  it('vừa đủ thì đổi được; thiếu, đã có, mã lạ thì không', () => {
    expect(purchase([], 'd-flowers', 20, day)).toEqual([{ id: 'd-flowers', on: true, price: 20, day }]);
    expect(purchase([], 'd-flowers', 19, day)).toBeNull();
    expect(purchase(buy([], 'd-flowers'), 'd-flowers', 1000, day)).toBeNull();
    expect(purchase([], 'x', 1000, day)).toBeNull();
  });

  it('trang trí đặt cùng lúc được, cất thì mất khỏi vườn', () => {
    let owned = buy(buy([], 'd-flowers'), 'd-kite');
    expect(placedDecor(owned)).toEqual(['d-flowers', 'd-kite']);
    owned = apply(owned, switchItem(owned, 'd-flowers', false));
    expect(placedDecor(owned)).toEqual(['d-kite']);
  });

  it('mỗi chỗ trên người chỉ mặc một món', () => {
    let owned = buy(buy(buy([], 'w-bow'), 'w-glasses'), 'w-nonla');
    expect(outfitOf(owned)).toEqual({ head: 'w-nonla', face: 'w-glasses' });
    owned = apply(owned, switchItem(owned, 'w-bow', true));
    expect(outfitOf(owned)).toEqual({ head: 'w-bow', face: 'w-glasses' });
    expect(owned.filter((row) => row.on)).toHaveLength(2);
  });

  it('món chưa có thì không mặc được', () => {
    expect(switchItem([], 'w-bow', true)).toEqual([]);
  });

  it('đọc dòng sao lưu', () => {
    const row = { id: 'd-kite', on: false, price: 80, day };
    expect(parseOwned(row)).toEqual(row);
    for (const bad of [null, { ...row, id: '' }, { ...row, on: 1 }, { ...row, price: -1 }, { ...row, day: 'x' }]) {
      expect(parseOwned(bad)).toBeNull();
    }
  });
});

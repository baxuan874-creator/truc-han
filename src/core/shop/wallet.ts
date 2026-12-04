// Lá trúc: mỗi XP đã kiếm là một lá, đổi đồ thì trừ lá, XP giữ nguyên.
// Số lá không lưu sẵn mà tính lại: tổng XP trừ giá các món đã đổi. Hàm thuần.
import { isRecord } from '../settings/settings';
import { isDay, type Day } from '../srs/day';
import { DECOR, itemOf, WEAR, type DecorId, type Outfit } from './items';

/** Một món đã đổi (bảng items). */
export type Owned = {
  id: string;
  on: boolean; // trang trí: đang đặt trong vườn; đồ mặc: Trúc đang mặc
  price: number; // số lá đã trả, đổi giá sau này không làm lệch
  day: Day;
};

export const leavesOf = (totalXp: number, owned: readonly Owned[]): number =>
  Math.max(0, totalXp - owned.reduce((sum, row) => sum + row.price, 0));

/** Các món cùng chỗ mặc phải cởi ra khi mặc món id. Trang trí không đụng nhau. */
function clash(owned: readonly Owned[], id: string): Owned[] {
  const slot = itemOf(id)?.slot;
  if (!slot) return [];
  return owned
    .filter((row) => row.id !== id && row.on && itemOf(row.id)?.slot === slot)
    .map((row) => ({ ...row, on: false }));
}

/** Đổi một món; trả các dòng cần ghi. Không có món, đã có hoặc thiếu lá thì trả null. */
export function purchase(
  owned: readonly Owned[],
  id: string,
  totalXp: number,
  day: Day,
): Owned[] | null {
  const item = itemOf(id);
  if (!item || owned.some((row) => row.id === id)) return null;
  if (leavesOf(totalXp, owned) < item.price) return null;
  return [{ id, on: true, price: item.price, day }, ...clash(owned, id)];
}

/** Đặt ra / cất, mặc / cởi một món đã có; trả các dòng cần ghi. */
export function switchItem(owned: readonly Owned[], id: string, on: boolean): Owned[] {
  const row = owned.find((item) => item.id === id);
  if (!row) return [];
  return [{ ...row, on }, ...(on ? clash(owned, id) : [])];
}

const isOn = (owned: readonly Owned[], id: string) => owned.some((row) => row.id === id && row.on);

export const placedDecor = (owned: readonly Owned[]): DecorId[] =>
  DECOR.filter((item) => isOn(owned, item.id)).map((item) => item.id);

export function outfitOf(owned: readonly Owned[]): Outfit {
  const outfit: Outfit = {};
  for (const item of WEAR) if (isOn(owned, item.id)) outfit[item.slot] = item.id;
  return outfit;
}

/** Đọc một dòng từ file sao lưu; sai cấu trúc thì trả null. Mã lạ vẫn giữ. */
export function parseOwned(raw: unknown): Owned | null {
  if (!isRecord(raw)) return null;
  const { id, on, price, day } = raw;
  if (typeof id !== 'string' || id === '' || typeof on !== 'boolean') return null;
  if (typeof price !== 'number' || !Number.isInteger(price) || price < 0 || !isDay(day)) return null;
  return { id, on, price, day };
}

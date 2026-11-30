// Ngày học tính theo giờ máy, ghi dạng "2026-11-30". Lịch ôn chỉ tính theo ngày,
// nên thẻ hẹn ngày nào thì cả ngày đó đều ôn được.

export type Day = string;

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const two = (n: number) => String(n).padStart(2, '0');

/** Ngày theo giờ máy của một thời điểm. */
export const dayOf = (now: Date): Day =>
  `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;

/** 12 giờ trưa UTC của ngày đó: mốc chung để tính khoảng cách ngày, không lệch múi giờ. */
export const dayToDate = (day: Day): Date => new Date(`${day}T12:00:00Z`);

export const dateToDay = (date: Date): Day => date.toISOString().slice(0, 10);

export function isDay(value: unknown): value is Day {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = dayToDate(value);
  return !Number.isNaN(date.getTime()) && dateToDay(date) === value;
}

export const addDays = (day: Day, count: number): Day =>
  dateToDay(new Date(dayToDate(day).getTime() + count * DAY_MS));

export const daysBetween = (from: Day, to: Day): number =>
  Math.round((dayToDate(to).getTime() - dayToDate(from).getTime()) / DAY_MS);

/** "Hôm nay", "Ngày mai" hoặc "Thứ Năm 03/12" (khác năm thì thêm năm). */
export function dayLabel(day: Day, today: Day): string {
  const ahead = daysBetween(today, day);
  if (ahead === 0) return 'Hôm nay';
  if (ahead === 1) return 'Ngày mai';
  const [year = '', month = '', date = ''] = day.split('-');
  const tail = today.startsWith(year) ? '' : `/${year}`;
  return `${WEEKDAYS[dayToDate(day).getUTCDay()]} ${date}/${month}${tail}`;
}

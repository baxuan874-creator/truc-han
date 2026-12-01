// Chuỗi ngày và lá chắn. Tính lại từ đầu theo các ngày đã học, nên khôi phục sao lưu
// hay đổi giờ máy đều không làm chuỗi bị lệch.
import { addDays, daysBetween, type Day } from '../srs/day';
import type { DayLog } from './log';
import { STREAK } from './rules';

export type Streak = {
  days: number; // số ngày đã học trong chuỗi đang giữ
  shields: number;
  frozen: Day[]; // ngày nghỉ được lá chắn giữ hộ (mọi chuỗi)
  today: boolean; // hôm nay đã học
  best: number; // chuỗi dài nhất từng đạt
};

/** Học xong một lượt hoặc kiếm được XP thì tính là ngày có học. */
export const isStudied = (log: DayLog): boolean => log.rounds > 0 || log.xp > 0;

export function streakOf(logs: readonly DayLog[], today: Day): Streak {
  // Ngày sau hôm nay (đồng hồ vừa bị chỉnh lùi) tạm bỏ qua.
  const studied = logs
    .filter((log) => isStudied(log) && log.day <= today)
    .map((log) => log.day)
    .sort();
  let days = 0;
  let best = 0;
  let shields = 0;
  let last: Day | null = null;
  const frozen: Day[] = [];

  /** Dùng lá chắn cho các ngày nghỉ sau lần học cuối; không đủ thì mất chuỗi. */
  const rest = (from: Day, missed: number) => {
    if (missed <= 0) return;
    if (missed > shields) {
      days = 0;
      shields = 0;
      return;
    }
    shields -= missed;
    for (let i = 1; i <= missed; i++) frozen.push(addDays(from, i));
  };

  for (const day of studied) {
    if (last) rest(last, daysBetween(last, day) - 1);
    days += 1;
    best = Math.max(best, days);
    if (days % STREAK.daysPerShield === 0) shields = Math.min(STREAK.maxShields, shields + 1);
    last = day;
  }
  // Hôm nay chưa hết nên chưa tính là ngày nghỉ.
  if (last && last < today) rest(last, daysBetween(last, today) - 1);

  return { days, shields, frozen, today: last === today, best };
}

export type WeekDay = { day: Day; state: 'studied' | 'frozen' | 'missed' | 'open' };

/** Bảy ngày gần nhất, ngày cũ đứng trước. 'open': hôm nay chưa học. */
export function lastWeek(logs: readonly DayLog[], today: Day): WeekDay[] {
  const studied = new Set(logs.filter(isStudied).map((log) => log.day));
  const frozen = new Set(streakOf(logs, today).frozen);
  return Array.from({ length: 7 }, (_, i) => {
    const day = addDays(today, i - 6);
    if (studied.has(day)) return { day, state: 'studied' as const };
    if (frozen.has(day)) return { day, state: 'frozen' as const };
    return { day, state: day === today ? ('open' as const) : ('missed' as const) };
  });
}

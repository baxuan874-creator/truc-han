// Trời của vườn: buổi và mùa theo giờ máy, thời tiết đổi theo ngày. Hàm thuần.
import { dayOf } from '../srs/day';

export type DayTime = 'morning' | 'afternoon' | 'evening';
export type Season = 'spring' | 'summer' | 'autumn' | 'winter';
export type Weather = 'clear' | 'rain' | 'snow' | 'petals' | 'leaves' | 'fireflies';
export type Sky = { time: DayTime; season: Season; weather: Weather };

export const TIME_NAMES: Record<DayTime, string> = {
  morning: 'Sáng',
  afternoon: 'Chiều',
  evening: 'Tối',
};
export const SEASON_NAMES: Record<Season, string> = {
  spring: 'Xuân',
  summer: 'Hạ',
  autumn: 'Thu',
  winter: 'Đông',
};
export const WEATHER_NAMES: Record<Weather, string> = {
  clear: 'Quang đãng',
  rain: 'Mưa',
  snow: 'Tuyết',
  petals: 'Hoa rơi',
  leaves: 'Lá rơi',
  fireflies: 'Đom đóm',
};

/** Sáng 5–11 giờ, chiều 11–18 giờ, còn lại là tối. */
export function timeOf(now: Date): DayTime {
  const hour = now.getHours();
  if (hour >= 5 && hour < 11) return 'morning';
  return hour >= 11 && hour < 18 ? 'afternoon' : 'evening';
}

/** Xuân tháng 2–4, hạ 5–7, thu 8–10, đông 11–1. */
export function seasonOf(now: Date): Season {
  const month = now.getMonth() + 1;
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  return month >= 8 && month <= 10 ? 'autumn' : 'winter';
}

/** Lặp lại một loại nghĩa là loại đó hay gặp hơn. */
const POOLS: Record<Season, readonly Weather[]> = {
  spring: ['clear', 'petals', 'petals', 'rain'],
  summer: ['clear', 'clear', 'rain'],
  autumn: ['clear', 'leaves', 'leaves', 'rain'],
  winter: ['clear', 'clear', 'snow'],
};

/** Cả ngày một kiểu trời. Tối quang đãng (trừ mùa đông) thì có đom đóm. */
export function weatherOf(now: Date): Weather {
  const season = seasonOf(now);
  const pool = POOLS[season];
  let hash = 0;
  for (const char of dayOf(now)) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  const weather = pool[hash % pool.length] ?? 'clear';
  return weather === 'clear' && season !== 'winter' && timeOf(now) === 'evening'
    ? 'fireflies'
    : weather;
}

export const skyOf = (now: Date): Sky => ({
  time: timeOf(now),
  season: seasonOf(now),
  weather: weatherOf(now),
});

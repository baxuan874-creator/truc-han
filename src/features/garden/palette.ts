// Màu cảnh theo buổi và mùa. Màu cố định, hợp cả nền sáng và tối.
import type { DayTime, Season } from '../../core/garden/sky';

/** Trời: [trên, dưới]. */
export const SKIES: Record<DayTime, [string, string]> = {
  morning: ['#A9DCF2', '#FFE9D2'],
  afternoon: ['#7FC3EC', '#FFE0B0'],
  evening: ['#0F1838', '#3F4C80'],
};

export const LAND: Record<Season, { far: string; near: string; bit: string }> = {
  spring: { far: '#9AD38A', near: '#74BC6C', bit: '#FF9DB5' },
  summer: { far: '#6FBF62', near: '#4C9F49', bit: '#FFD84D' },
  autumn: { far: '#D9BC62', near: '#BC9645', bit: '#D5632B' },
  winter: { far: '#E3ECEC', near: '#C6D6D6', bit: '#FFFFFF' },
};

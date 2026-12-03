// Các khu của vườn, mở dần theo cấp HSK. Một khu mở khi đã trồng ít nhất một cây
// của cấp thuộc khu đó (lộ trình đi tuần tự nên nghĩa là đã học tới cấp đó).
import type { Level } from '../content/types';
import type { Plant } from './garden';

export const AREAS = [
  { id: 'forest', name: 'Rừng trúc', hsk: 'HSK1', levels: [1] },
  { id: 'lotus', name: 'Hồ sen', hsk: 'HSK2', levels: [2] },
  { id: 'town', name: 'Phố cổ', hsk: 'HSK3', levels: [3] },
  { id: 'mountain', name: 'Núi mây', hsk: 'HSK4', levels: [4, 5, 6] },
] as const satisfies readonly { id: string; name: string; hsk: string; levels: readonly Level[] }[];

export type AreaId = (typeof AREAS)[number]['id'];

export const plantsIn = (id: AreaId, plants: readonly Plant[]): Plant[] => {
  const levels: readonly Level[] = AREAS.find((area) => area.id === id)?.levels ?? [];
  return plants.filter((plant) => levels.includes(plant.level));
};

/** Khu đầu luôn mở. */
export const isOpen = (id: AreaId, plants: readonly Plant[]): boolean =>
  id === 'forest' || plantsIn(id, plants).some((plant) => plant.stage > 0);

/** Khu xa nhất đã mở: nơi đang học. */
export const latestArea = (plants: readonly Plant[]): AreaId =>
  [...AREAS].reverse().find((area) => isOpen(area.id, plants))?.id ?? 'forest';

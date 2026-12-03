// Vườn trúc (docs/01): mỗi unit một cây. Học thì cây lớn, ôn đều thì cây xanh.
// Tính lại từ lộ trình và thẻ ôn nên không lưu gì thêm. Hàm thuần.
import type { Level } from '../content/types';
import type { PathUnit } from '../path/path';
import type { StudyCard } from '../srs/card';
import type { Day } from '../srs/day';

export const GARDEN = {
  /** Tỉ lệ thẻ quá hạn: không quá 1/greenShare thì xanh tốt. */
  greenShare: 5,
  /** Không quá 1/thirstyShare thì hơi khát; nhiều hơn nữa thì lá úa. */
  thirstyShare: 2,
} as const;

/** 0 đất trống, 1 mầm, 2 cây non, 3 cây lớn, 4 nở hoa (đạt kiểm tra unit). */
export type Stage = 0 | 1 | 2 | 3 | 4;
export type Health = 'green' | 'thirsty' | 'dry';

export type Plant = {
  unitId: string;
  number: number; // thứ tự unit trên lộ trình
  title: string;
  level: Level; // cấp HSK, quyết định cây ở khu nào
  stage: Stage;
  health: Health; // cây chưa trồng luôn là 'green'
  overdue: number; // thẻ quá hạn của unit
  done: number; // bài đã học
  lessons: number;
};

export function stageOf(done: number, lessons: number, passed: boolean): Stage {
  if (passed) return 4;
  if (done === 0) return 0;
  if (done >= lessons) return 3;
  return done * 2 >= lessons ? 2 : 1;
}

/** Thẻ hẹn hôm nay chưa tính là quá hạn. */
export function healthOf(overdue: number, total: number): Health {
  if (overdue * GARDEN.greenShare <= total) return 'green';
  return overdue * GARDEN.thirstyShare <= total ? 'thirsty' : 'dry';
}

export function plantsOf(
  path: readonly PathUnit[],
  cards: readonly Pick<StudyCard, 'wordId' | 'due'>[],
  today: Day,
): Plant[] {
  return path.map(({ unit, nodes }, index) => {
    const words = new Set(unit.lessons.flatMap((lesson) => lesson.newWords));
    const own = cards.filter((card) => words.has(card.wordId));
    const overdue = own.filter((card) => card.due < today).length;
    const lessons = nodes.filter((node) => node.kind === 'lesson');
    const done = lessons.filter((node) => node.status === 'done').length;
    const passed = nodes.some((node) => node.kind === 'test' && node.status === 'done');
    const stage = stageOf(done, lessons.length, passed);
    return {
      unitId: unit.id,
      number: index + 1,
      title: unit.title,
      level: unit.level,
      stage,
      health: stage === 0 ? 'green' : healthOf(overdue, own.length),
      overdue,
      done,
      lessons: lessons.length,
    };
  });
}

/** Cảnh vật cho Trúc, mở theo tổng XP. */
export const SCENERY = [
  { id: 'stone', name: 'Hòn đá', xp: 50 },
  { id: 'lantern', name: 'Đèn lồng', xp: 150 },
  { id: 'pond', name: 'Ao sen', xp: 300 },
  { id: 'bridge', name: 'Cầu gỗ', xp: 600 },
  { id: 'pavilion', name: 'Đình nhỏ', xp: 1000 },
  { id: 'moon', name: 'Trăng tròn', xp: 2000 },
] as const;

export type SceneryId = (typeof SCENERY)[number]['id'];

export const unlockedScenery = (xp: number): SceneryId[] =>
  SCENERY.filter((item) => xp >= item.xp).map((item) => item.id);

export const nextScenery = (xp: number) => SCENERY.find((item) => xp < item.xp);

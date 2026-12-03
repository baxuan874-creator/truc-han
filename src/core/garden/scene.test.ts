import { describe, expect, it } from 'vitest';
import { isOpen, latestArea, plantsIn } from './areas';
import type { Plant } from './garden';
import { sceneWidth, spotOf, VIEW } from './layout';
import { seasonOf, timeOf, weatherOf } from './sky';

const at = (month: number, day: number, hour = 12) => new Date(2026, month - 1, day, hour);
const plant = (level: Plant['level'], stage: Plant['stage']): Plant => ({
  unitId: `u${level}-${stage}`,
  number: 1,
  title: 't',
  level,
  stage,
  health: 'green',
  overdue: 0,
  done: 0,
  lessons: 1,
});

describe('trời trong vườn', () => {
  it('buổi theo giờ máy', () => {
    expect([4, 5, 10, 11, 17, 18, 23].map((h) => timeOf(at(1, 1, h)))).toEqual([
      'evening',
      'morning',
      'morning',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
    ]);
  });

  it('mùa theo tháng', () => {
    expect([1, 2, 4, 5, 7, 8, 10, 11, 12].map((m) => seasonOf(at(m, 15)))).toEqual([
      'winter',
      'spring',
      'spring',
      'summer',
      'summer',
      'autumn',
      'autumn',
      'winter',
      'winter',
    ]);
  });

  it('thời tiết giữ nguyên trong ngày, đúng mùa', () => {
    for (let day = 1; day <= 28; day++) {
      expect(weatherOf(at(12, day, 8))).toBe(weatherOf(at(12, day, 22)));
      expect(['clear', 'snow']).toContain(weatherOf(at(12, day)));
      expect(['clear', 'petals', 'rain']).toContain(weatherOf(at(3, day)));
      expect(weatherOf(at(6, day, 21))).not.toBe('clear');
    }
  });
});

describe('khu và chỗ cắm cây', () => {
  it('khu mở khi đã trồng cây của cấp đó', () => {
    const plants = [plant(1, 4), plant(2, 1), plant(3, 0)];
    expect(isOpen('forest', [])).toBe(true);
    expect(isOpen('lotus', plants)).toBe(true);
    expect(isOpen('town', plants)).toBe(false);
    expect(latestArea(plants)).toBe('lotus');
    expect(latestArea([])).toBe('forest');
    expect(plantsIn('mountain', [plant(4, 1), plant(6, 1), plant(1, 1)])).toHaveLength(2);
  });

  it('cảnh rộng ra đủ chỗ cho mọi cây', () => {
    expect(sceneWidth(0)).toBe(VIEW);
    expect(sceneWidth(4)).toBe(VIEW);
    for (const count of [5, 10, 36]) {
      expect(sceneWidth(count)).toBeGreaterThanOrEqual(spotOf(count - 1)[0] + 56);
    }
  });
});

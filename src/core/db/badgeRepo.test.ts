// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { startSession } from '../lesson/session';
import { claimBadges } from './badgeRepo';
import { createDb, type TrucHanDb } from './db';
import { loadGarden } from './gardenRepo';
import { lessonPlan } from './plans';

const data = testLesson(6, 0);
const units = [{ ...data.unit, lessons: [data.lesson] }];
const monday = new Date(2026, 10, 30, 21, 0);
const friday = new Date(2026, 11, 4, 8, 0);

let db: TrucHanDb;
let count = 0;
beforeEach(() => {
  count += 1;
  db = createDb(`test-badges-${count}`);
});
afterEach(async () => {
  await db.delete();
});

async function learn(now: Date) {
  const plan = lessonPlan(data);
  const { exercises } = await plan.open(db, now);
  await plan.finish(db, exercises, { ...startSession(plan.id, exercises), queue: [] }, now);
}

describe('huy hiệu và vườn trúc trên máy', () => {
  it('huy hiệu chỉ báo mới một lần', async () => {
    expect((await claimBadges(db, units, monday)).fresh).toEqual([]);
    await learn(monday);
    expect((await claimBadges(db, units, monday)).fresh).toContain('lessons-1');
    const again = await claimBadges(db, units, monday);
    expect(again.fresh).toEqual([]);
    expect(again.list.find((b) => b.id === 'lessons-1')?.earned).toBe(true);
  });

  it('học xong bài thì cây mọc, bỏ ôn nhiều ngày thì lá úa', async () => {
    expect((await loadGarden(db, units, monday)).plants[0]).toMatchObject({ stage: 0 });
    await learn(monday);
    const fresh = await loadGarden(db, units, monday);
    expect(fresh.plants[0]).toMatchObject({ stage: 3, health: 'green' });
    expect(fresh.totalXp).toBeGreaterThan(0);
    expect((await loadGarden(db, units, friday)).plants[0]).toMatchObject({ health: 'dry' });
  });
});

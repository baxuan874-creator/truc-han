// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup, restoreBackup } from '../backup/backup';
import { emptyDay } from '../daily/log';
import { createDb, type TrucHanDb } from './db';
import { buyItem, loadWallet, setItem } from './itemRepo';

const now = new Date(2026, 11, 4, 9, 0);

let db: TrucHanDb;
let count = 0;
beforeEach(async () => {
  count += 1;
  db = createDb(`test-item-${count}`);
  await db.daily.put({ ...emptyDay('2026-12-04'), xp: 100 });
});
afterEach(async () => {
  await db.delete();
});

describe('đồ đã đổi trên máy', () => {
  it('đổi, cất, và không đổi được khi thiếu lá', async () => {
    expect((await buyItem(db, 'd-kite', now)).leaves).toBe(20);
    expect((await buyItem(db, 'd-tea', now)).owned).toHaveLength(1);
    expect((await setItem(db, 'd-kite', false)).owned[0]).toMatchObject({ on: false, price: 80 });
  });

  it('hai lần chạm liền nhau không trừ lá hai lần', async () => {
    await Promise.all([buyItem(db, 'd-flowers', now), buyItem(db, 'd-flowers', now)]);
    expect((await loadWallet(db)).leaves).toBe(80);
  });

  it('sao lưu giữ đồ; file loại 9 không làm mất đồ đang có', async () => {
    await buyItem(db, 'd-flowers', now);
    const rows = await db.items.toArray();
    const backup = await createBackup(db, now);
    await db.items.clear();
    const result = parseBackup(JSON.stringify(backup));
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await db.items.toArray()).toEqual(rows);

    const { items: _, ...tables } = backup.tables;
    const old = parseBackup(JSON.stringify({ ...backup, format: 9, tables }));
    if (!old.ok) throw new Error(old.error);
    await restoreBackup(db, old.backup);
    expect(await db.items.toArray()).toEqual(rows);
    expect(parseBackup(JSON.stringify({ ...backup, tables })).ok).toBe(false);
  });

  it('máy đang ở bản 7 mở bản mới vẫn còn XP', async () => {
    const name = 'test-nang-cap-8';
    const old = new Dexie(name);
    old.version(1).stores({ settings: 'id', meta: 'key' });
    old.version(2).stores({ cards: 'id', attempts: '++id, day' });
    old.version(3).stores({ notebook: 'id' });
    old.version(4).stores({ lessonProgress: 'id' });
    old.version(5).stores({ daily: 'day' });
    old.version(7).stores({});
    await old.table('daily').put({ ...emptyDay('2026-12-01'), xp: 30 });
    old.close();
    const upgraded = createDb(name);
    expect(await loadWallet(upgraded)).toEqual({ owned: [], leaves: 30 });
    await upgraded.delete();
  });
});

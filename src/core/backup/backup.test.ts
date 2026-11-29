// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createDb, type TrucHanDb } from '../db/db';
import { loadLastBackup, loadSettings, saveLastBackup, saveSettings } from '../db/settingsRepo';
import { DEFAULT_SETTINGS, type Settings } from '../settings/settings';
import { createBackup, parseBackup, restoreBackup } from './backup';
import { backupFileName, backupStatus } from './reminder';

const CHANGED: Settings = {
  theme: 'dark',
  dailyGoal: 50,
  pinyinMode: 'tap',
  toneColors: false,
  voiceSource: 'machine',
};
const now = new Date(2026, 10, 29, 9, 5);

let db: TrucHanDb;
let count = 0;

beforeEach(() => {
  count += 1;
  db = createDb(`test-${count}`);
});
afterEach(async () => {
  await db.delete();
});

describe('cài đặt', () => {
  it('máy mới dùng mặc định', async () => {
    expect(await loadSettings(db)).toEqual(DEFAULT_SETTINGS);
  });

  it('lưu hai thay đổi liên tiếp không mất cái nào', async () => {
    await Promise.all([saveSettings(db, { theme: 'dark' }), saveSettings(db, { dailyGoal: 30 })]);
    expect(await loadSettings(db)).toMatchObject({ theme: 'dark', dailyGoal: 30 });
  });
});

describe('sao lưu', () => {
  it('xuất rồi nhập lại đúng, giữ ngày sao lưu của máy', async () => {
    await saveSettings(db, CHANGED);
    const text = JSON.stringify(await createBackup(db, now));
    await saveSettings(db, DEFAULT_SETTINGS);
    await saveLastBackup(db, now);

    const result = parseBackup(text);
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);

    expect(await loadSettings(db)).toEqual(CHANGED);
    expect(await loadLastBackup(db)).toBe(now.toISOString());
  });

  it('nhập được file loại 1, cài đặt mới lấy mặc định', () => {
    const old = {
      app: 'truc-han',
      format: 1,
      createdAt: now.toISOString(),
      tables: { settings: [{ id: 'main', theme: 'dark', dailyGoal: 30 }] },
    };
    const result = parseBackup(JSON.stringify(old));
    if (!result.ok) throw new Error(result.error);
    expect(result.backup.tables.settings[0]).toMatchObject({ theme: 'dark', voiceSource: 'human' });
  });

  it('từ chối file sai', async () => {
    const good = await createBackup(db, now);
    const bad = [
      'không phải json',
      '{}',
      JSON.stringify({ ...good, app: 'khac' }),
      JSON.stringify({ ...good, format: 99 }),
      JSON.stringify({ ...good, createdAt: 'x' }),
      JSON.stringify({ ...good, tables: {} }),
      JSON.stringify({ ...good, tables: { settings: [] } }),
    ];
    for (const text of bad) expect(parseBackup(text).ok).toBe(false);
  });
});

describe('nhắc sao lưu', () => {
  it('nhắc khi chưa sao lưu hoặc đã đủ 7 ngày', () => {
    expect(backupStatus(null, now).due).toBe(true);
    expect(backupStatus(new Date(2026, 10, 23, 23, 0).toISOString(), now).due).toBe(false);
    expect(backupStatus(new Date(2026, 10, 22, 23, 0).toISOString(), now).due).toBe(true);
  });

  it('đặt tên file theo ngày giờ máy', () => {
    expect(backupFileName(now)).toBe('truc-han-sao-luu-2026-11-29-0905.json');
  });
});

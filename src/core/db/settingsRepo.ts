import { parseSettings, type Settings } from '../settings/settings';
import type { TrucHanDb } from './db';

const LAST_BACKUP = 'lastBackupAt';

export async function loadSettings(db: TrucHanDb): Promise<Settings> {
  return parseSettings(await db.settings.get('main'));
}

/** Đọc và ghi trong cùng một giao dịch để bấm nhanh không đè mất nhau. */
export function saveSettings(db: TrucHanDb, patch: Partial<Settings>): Promise<Settings> {
  return db.transaction('rw', db.settings, async () => {
    const next: Settings = { ...(await loadSettings(db)), ...patch };
    await db.settings.put({ id: 'main', ...next });
    return next;
  });
}

export async function loadLastBackup(db: TrucHanDb): Promise<string | null> {
  const row = await db.meta.get(LAST_BACKUP);
  return row?.value ?? null;
}

export async function saveLastBackup(db: TrucHanDb, when: Date): Promise<void> {
  await db.meta.put({ key: LAST_BACKUP, value: when.toISOString() });
}

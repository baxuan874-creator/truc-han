// Trạng thái máy chấm. Để trong bảng meta (riêng máy này, không sao lưu).
import { parseAsr, type AsrPref } from '../audio/asrState';
import type { TrucHanDb } from './db';

const KEY = 'asr';

export async function loadAsr(db: TrucHanDb): Promise<AsrPref> {
  return parseAsr((await db.meta.get(KEY))?.value);
}

export async function saveAsr(db: TrucHanDb, pref: AsrPref): Promise<void> {
  await db.meta.put({ key: KEY, value: JSON.stringify(pref) });
}

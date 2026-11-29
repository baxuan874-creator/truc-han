// Lúc hết tạm tắt câu nghe. Để trong bảng meta (riêng máy này, không sao lưu).
import type { TrucHanDb } from './db';

const KEY = 'listenPausedUntil';

export async function loadListenPause(db: TrucHanDb): Promise<number> {
  const until = Number((await db.meta.get(KEY))?.value);
  return Number.isFinite(until) ? until : 0;
}

export async function saveListenPause(db: TrucHanDb, until: number): Promise<void> {
  await db.meta.put({ key: KEY, value: String(until) });
}

// Lúc hết tạm tắt câu nghe, câu nói. Để trong bảng meta (riêng máy này, không sao lưu).
import type { TrucHanDb } from './db';

export type PauseKind = 'listen' | 'speak';

const KEYS: Record<PauseKind, string> = {
  listen: 'listenPausedUntil',
  speak: 'speakPausedUntil',
};

export async function loadPause(db: TrucHanDb, kind: PauseKind): Promise<number> {
  const until = Number((await db.meta.get(KEYS[kind]))?.value);
  return Number.isFinite(until) ? until : 0;
}

export async function savePause(db: TrucHanDb, kind: PauseKind, until: number): Promise<void> {
  await db.meta.put({ key: KEYS[kind], value: String(until) });
}

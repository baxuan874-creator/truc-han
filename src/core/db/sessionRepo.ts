// Bản lưu giữa chừng của bài đang làm. Để trong bảng meta (riêng máy này, không sao lưu).
import type { Exercise } from '../lesson/exercise';
import type { Session } from '../lesson/session';
import { parseSession } from '../lesson/sessionParse';
import type { TrucHanDb } from './db';

const keyOf = (lessonId: string) => `session:${lessonId}`;

export async function loadSession(
  db: TrucHanDb,
  lessonId: string,
  exercises: readonly Exercise[],
): Promise<Session | null> {
  const row = await db.meta.get(keyOf(lessonId));
  return row ? parseSession(row.value, lessonId, exercises) : null;
}

export async function saveSession(db: TrucHanDb, session: Session): Promise<void> {
  await db.meta.put({ key: keyOf(session.lessonId), value: JSON.stringify(session) });
}

export async function clearSession(db: TrucHanDb, lessonId: string): Promise<void> {
  await db.meta.delete(keyOf(lessonId));
}

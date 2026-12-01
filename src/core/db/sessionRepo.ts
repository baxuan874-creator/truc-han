// Bản lưu giữa chừng của bài đang làm. Để trong bảng meta (riêng máy này, không sao lưu).
import type { Exercise } from '../lesson/exercise';
import type { Session } from '../lesson/session';
import { parseSession } from '../lesson/sessionParse';
import type { TrucHanDb } from './db';

const keyOf = (lessonId: string) => `session:${lessonId}`;
/** Các từ đến hạn lúc mở bài: cần để dựng lại đúng danh sách câu khi học tiếp. */
const reviewKeyOf = (lessonId: string) => `review:${lessonId}`;

export async function loadSession(
  db: TrucHanDb,
  lessonId: string,
  exercises: readonly Exercise[],
): Promise<Session | null> {
  const row = await db.meta.get(keyOf(lessonId));
  return row ? parseSession(row.value, lessonId, exercises) : null;
}

const parseIds = (text: string | undefined): string[] => {
  try {
    const raw: unknown = JSON.parse(text ?? '[]');
    return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
};

/** null: bài không có bản lưu. Bản lưu của app cũ không ghi từ ôn thì trả danh sách rỗng. */
export async function loadReview(db: TrucHanDb, lessonId: string): Promise<string[] | null> {
  const [session, review] = await db.meta.bulkGet([keyOf(lessonId), reviewKeyOf(lessonId)]);
  return session ? parseIds(review?.value) : null;
}

/** Trong các mã đưa vào, mã nào đang có bản lưu. */
export async function startedIds(db: TrucHanDb, ids: readonly string[]): Promise<Set<string>> {
  const rows = await db.meta.bulkGet(ids.map(keyOf));
  return new Set(ids.filter((_, i) => rows[i]));
}

export async function saveSession(
  db: TrucHanDb,
  session: Session,
  review: readonly string[] = [],
): Promise<void> {
  await db.meta.bulkPut([
    { key: keyOf(session.lessonId), value: JSON.stringify(session) },
    { key: reviewKeyOf(session.lessonId), value: JSON.stringify(review) },
  ]);
}

export async function clearSession(db: TrucHanDb, lessonId: string): Promise<void> {
  await db.meta.bulkDelete([keyOf(lessonId), reviewKeyOf(lessonId)]);
}

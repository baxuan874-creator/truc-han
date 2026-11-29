// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import type { Exercise } from '../lesson/exercise';
import { advance, startSession } from '../lesson/session';
import { createDb } from './db';
import { clearSession, loadSession, saveSession } from './sessionRepo';

const exercises: Exercise[] = [
  { id: 'a', type: 'E01', wordId: 'w1' },
  { id: 'b', type: 'E01', wordId: 'w2' },
];

describe('lưu bài đang làm', () => {
  it('lưu, đọc lại đúng rồi xóa được', async () => {
    const db = createDb('test-session');
    const session = advance(startSession('l1', exercises), exercises, 3000);
    await saveSession(db, session);
    expect(await loadSession(db, 'l1', exercises)).toEqual(session);
    expect(await loadSession(db, 'l2', exercises)).toBeNull();
    await clearSession(db, 'l1');
    expect(await loadSession(db, 'l1', exercises)).toBeNull();
    await db.delete();
  });
});

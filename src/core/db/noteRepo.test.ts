// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup, restoreBackup } from '../backup/backup';
import { testWord } from '../generator/testData';
import { gradeCard, recordLesson } from './cardRepo';
import { createDb, type TrucHanDb } from './db';
import { addMistakes, gradeNote, loadNotes } from './noteRepo';

const words = [testWord(0)];
const id = testWord(0).id;
const monday = new Date(2026, 10, 30, 21, 0);
const tuesday = new Date(2026, 11, 1, 6, 0);

let db: TrucHanDb;
let count = 0;
beforeEach(() => {
  count += 1;
  db = createDb(`test-notes-${count}`);
});
afterEach(async () => {
  await db.delete();
});

describe('sổ lỗi sai', () => {
  it('học xong bài thì ghi lỗi; ghi lại cùng ngày không cộng đôi', async () => {
    const mistakes = [{ id, type: 'word' as const }];
    await recordLesson(db, words, [], monday, mistakes);
    await recordLesson(db, words, [], monday, mistakes);
    expect(await loadNotes(db)).toMatchObject([{ id, misses: 1, clears: 0 }]);
  });

  it('quên thẻ ở tab Ôn thì vào sổ, nhớ thì không', async () => {
    await recordLesson(db, words, [], monday);
    await gradeCard(db, `${id}#listen`, true, tuesday, 'review');
    expect(await db.notebook.count()).toBe(0);
    await gradeCard(db, `${id}#read`, false, tuesday, 'review');
    expect(await loadNotes(db)).toMatchObject([{ id, type: 'word', lastMiss: '2026-12-01' }]);
  });

  it('chấm lượt ôn từ lỗi', async () => {
    await addMistakes(db, [{ id, type: 'word' }], '2026-11-30');
    expect(await gradeNote(db, id, true, monday)).toMatchObject({ clears: 1 });
    expect(await gradeNote(db, id, false, tuesday)).toMatchObject({ clears: 0, misses: 2 });
    expect(await gradeNote(db, 'khong-co', true, tuesday)).toBeNull();
  });

  it('sao lưu giữ sổ; file loại 3 không làm mất sổ đang có', async () => {
    await addMistakes(db, [{ id, type: 'word' }], '2026-11-30');
    const notes = await loadNotes(db);
    const backup = await createBackup(db, monday);
    await db.notebook.clear();
    const result = parseBackup(JSON.stringify(backup));
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await loadNotes(db)).toEqual(notes);

    const { notebook: _, ...tables } = backup.tables;
    const old = parseBackup(JSON.stringify({ ...backup, format: 3, tables }));
    if (!old.ok) throw new Error(old.error);
    await restoreBackup(db, old.backup);
    expect(await loadNotes(db)).toEqual(notes);
    expect(parseBackup(JSON.stringify({ ...backup, tables })).ok).toBe(false);
  });

  it('máy đang ở bản 2 mở bản mới vẫn còn thẻ', async () => {
    const name = 'test-nang-cap-3';
    const old = new Dexie(name);
    old.version(1).stores({ settings: 'id', meta: 'key' });
    old.version(2).stores({ cards: 'id', attempts: '++id, day' });
    await old.table('cards').put({ id: 'c' });
    old.close();
    const upgraded = createDb(name);
    expect(await upgraded.cards.count()).toBe(1);
    expect(await upgraded.notebook.count()).toBe(0);
    await upgraded.delete();
  });
});

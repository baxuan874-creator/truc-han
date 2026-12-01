// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup, restoreBackup } from '../backup/backup';
import { testLesson } from '../generator/testData';
import { answer } from '../lesson/grade';
import { advance, currentExercise, startSession } from '../lesson/session';
import { testId } from '../path/progress';
import { createDb, type TrucHanDb } from './db';
import { lessonPlan, testPlan, weakPlan } from './plans';
import { loadPath } from './progressRepo';
import { saveSession, startedIds } from './sessionRepo';

const data = testLesson(6, 0);
const units = [data.unit];
const monday = new Date(2026, 10, 30, 21, 0);

let db: TrucHanDb;
let count = 0;
beforeEach(() => {
  count += 1;
  db = createDb(`test-progress-${count}`);
});
afterEach(async () => {
  await db.delete();
});

const statuses = async () => (await loadPath(db, units))[0]?.nodes.map((n) => n.status);

/** Mở bài kiểm tra, trả lời sai một câu chọn đáp án, rồi nộp bài như thể câu nào cũng sai. */
async function failTest() {
  const plan = testPlan(data);
  const { exercises } = await plan.open(db, monday);
  const choice = exercises.find((e) => e.type === 'E02' || e.type === 'E03');
  if (!choice || !('options' in choice)) throw new Error('cần câu chọn đáp án');
  const start = { ...startSession(plan.id, exercises), queue: [choice.id] };
  const wrong = choice.options.find((id) => id !== choice.wordId) ?? '';
  const after = advance(answer(start, exercises, wrong), exercises, 1000, plan.maxRetries);
  // Bài kiểm tra không cho làm lại.
  expect(after.queue).toEqual([]);
  expect(currentExercise(after, exercises)).toBeNull();
  const all = { ...after, missed: exercises.map((e) => e.id) };
  await plan.finish(db, exercises, all, monday);
  return exercises;
}

describe('lộ trình trên máy', () => {
  it('học xong bài thì mở bài kiểm tra', async () => {
    expect(await statuses()).toEqual(['current', 'locked']);
    const plan = lessonPlan(data);
    const { exercises } = await plan.open(db, monday);
    const done = { ...startSession(plan.id, exercises), queue: [] };
    await plan.finish(db, exercises, done, monday);
    expect(await statuses()).toEqual(['done', 'current']);
    expect(await db.lessonProgress.get(data.lesson.id)).toMatchObject({ times: 1, best: 100 });
  });

  it('trượt kiểm tra: ghi phần yếu, vào sổ lỗi, đề lần sau khác', async () => {
    const first = await failTest();
    const row = await db.lessonProgress.get(testId(data.unit.id));
    expect(row).toMatchObject({ times: 1, passedDay: null });
    expect(row?.weak.length).toBeGreaterThan(0);
    expect(await db.notebook.count()).toBeGreaterThan(0);
    expect((await testPlan(data).open(db, monday)).exercises).not.toEqual(first);
    expect((await weakPlan(data).open(db, monday)).exercises.length).toBeGreaterThan(0);
  });

  it('đạt kiểm tra thì chặng được đánh dấu xong', async () => {
    const plan = testPlan(data);
    const { exercises } = await plan.open(db, monday);
    await plan.finish(db, exercises, { ...startSession(plan.id, exercises), queue: [] }, monday);
    expect((await statuses())?.[1]).toBe('done');
  });

  it('biết chặng nào đang có bản lưu', async () => {
    await saveSession(db, startSession('a', [{ id: 'x', type: 'E01', wordId: 'w' }]));
    expect(await startedIds(db, ['a', 'b'])).toEqual(new Set(['a']));
  });

  it('sao lưu giữ kết quả; file loại 4 không làm mất kết quả đang có', async () => {
    await failTest();
    const rows = await db.lessonProgress.toArray();
    const backup = await createBackup(db, monday);
    await db.lessonProgress.clear();
    const result = parseBackup(JSON.stringify(backup));
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await db.lessonProgress.toArray()).toEqual(rows);

    const { lessonProgress: _, ...tables } = backup.tables;
    const old = parseBackup(JSON.stringify({ ...backup, format: 4, tables }));
    if (!old.ok) throw new Error(old.error);
    await restoreBackup(db, old.backup);
    expect(await db.lessonProgress.toArray()).toEqual(rows);
    expect(parseBackup(JSON.stringify({ ...backup, tables })).ok).toBe(false);
  });

  it('máy đang ở bản 3 mở bản mới vẫn còn sổ lỗi', async () => {
    const name = 'test-nang-cap-4';
    const old = new Dexie(name);
    old.version(1).stores({ settings: 'id', meta: 'key' });
    old.version(2).stores({ cards: 'id', attempts: '++id, day' });
    old.version(3).stores({ notebook: 'id' });
    await old.table('notebook').put({ id: 'n' });
    old.close();
    const upgraded = createDb(name);
    expect(await upgraded.notebook.count()).toBe(1);
    expect(await upgraded.lessonProgress.count()).toBe(0);
    await upgraded.delete();
  });
});

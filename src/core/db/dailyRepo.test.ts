// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup, restoreBackup } from '../backup/backup';
import { testLesson, testWord } from '../generator/testData';
import { startSession } from '../lesson/session';
import { testId } from '../path/progress';
import { gradeCard, recordLesson } from './cardRepo';
import { loadSnapshot, recordRound } from './dailyRepo';
import { createDb, type TrucHanDb } from './db';
import { addMistakes, gradeNote } from './noteRepo';
import { lessonPlan, testPlan } from './plans';

const data = testLesson(6, 0);
const monday = new Date(2026, 10, 30, 21, 0);
const tuesday = new Date(2026, 11, 1, 0, 5);
const words = Array.from({ length: 12 }, (_, i) => testWord(i));

let db: TrucHanDb;
let count = 0;
beforeEach(() => {
  count += 1;
  db = createDb(`test-daily-${count}`);
});
afterEach(async () => {
  await db.delete();
});

async function finish(plan: ReturnType<typeof lessonPlan>, now: Date) {
  const { exercises } = await plan.open(db, now);
  const done = { ...startSession(plan.id, exercises), queue: [] };
  return (await plan.finish(db, exercises, done, now)).reward;
}

describe('XP trên máy', () => {
  it('bài mới 15 XP khi đúng hết, học lại 10, qua ngày tính lại', async () => {
    expect(await finish(lessonPlan(data), monday)).toMatchObject({ gained: 15, streakUp: true });
    expect(await finish(lessonPlan(data), monday)).toMatchObject({
      gained: 10,
      goalReached: true,
      streakUp: false,
    });
    const next = await loadSnapshot(db, tuesday);
    expect(next).toMatchObject({ today: '2026-12-01', totalXp: 25 });
    expect(next.log.xp).toBe(0);
    expect(next.streak).toMatchObject({ days: 1, today: false });
  });

  it('bài học từ trước (đã có đủ thẻ) tính là học lại', async () => {
    await recordLesson(db, data.words, [], monday);
    expect(await finish(lessonPlan(data), monday)).toMatchObject({ gained: 10 });
  });

  it('kiểm tra đạt lần đầu và lần sau', async () => {
    expect(await finish(testPlan(data), monday)).toMatchObject({ gained: 15 });
    expect(await finish(testPlan(data), monday)).toMatchObject({ gained: 10 });
    expect(await db.lessonProgress.get(testId(data.unit.id))).toMatchObject({ times: 2 });
  });

  it('ôn thẻ và sổ lỗi: đủ 10 lần trả lời đầu thì cộng 5', async () => {
    await recordLesson(db, words, [], monday);
    const start = await loadSnapshot(db, tuesday);
    for (const word of words.slice(0, 9)) {
      await gradeCard(db, `${word.id}#read`, true, tuesday, 'review');
    }
    // Chấm lại thẻ đã chấm thì không tính.
    await gradeCard(db, `${testWord(0).id}#read`, true, tuesday, 'review');
    expect((await loadSnapshot(db, tuesday)).log).toMatchObject({ cards: 9, xp: 0 });
    await addMistakes(db, [{ id: testWord(0).id, type: 'word' }], '2026-12-01');
    await gradeNote(db, testWord(0).id, true, tuesday);
    const round = { kind: 'notebook' as const, graded: 1, correct: 1, bestRun: 1, ms: 0 };
    expect(await recordRound(db, round, tuesday, start)).toMatchObject({
      gained: 5,
      streakUp: true,
    });
  });

  it('nhiệm vụ giao theo số thẻ đến hạn đầu ngày và giữ nguyên cả ngày', async () => {
    await recordLesson(db, words, [], monday);
    const first = (await loadSnapshot(db, tuesday)).log.quests;
    await db.cards.clear();
    expect((await loadSnapshot(db, tuesday)).log.quests).toEqual(first);
    expect(first).toHaveLength(3);
  });
});

describe('sao lưu XP', () => {
  it('xuất rồi nhập lại đúng; file loại 5 không làm mất XP đang có', async () => {
    await finish(lessonPlan(data), monday);
    const rows = await db.daily.toArray();
    const backup = await createBackup(db, monday);
    await db.daily.clear();
    const result = parseBackup(JSON.stringify(backup));
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await db.daily.toArray()).toEqual(rows);

    const old = { ...backup, format: 5, tables: { ...backup.tables, daily: undefined } };
    const parsed = parseBackup(JSON.stringify(old));
    if (!parsed.ok) throw new Error(parsed.error);
    await restoreBackup(db, parsed.backup);
    expect(await db.daily.toArray()).toEqual(rows);
  });

  it('nâng cơ sở dữ liệu bản 4 lên 5 giữ nguyên dữ liệu', async () => {
    const name = `test-daily-old-${count}`;
    const old = new Dexie(name);
    old.version(1).stores({ settings: 'id', meta: 'key' });
    old.version(2).stores({ cards: 'id', attempts: '++id, day' });
    old.version(3).stores({ notebook: 'id' });
    old.version(4).stores({ lessonProgress: 'id' });
    await old.table('meta').put({ key: 'k', value: 'v' });
    old.close();
    const upgraded = createDb(name);
    expect(await upgraded.meta.get('k')).toEqual({ key: 'k', value: 'v' });
    expect(await upgraded.daily.count()).toBe(0);
    await upgraded.delete();
  });
});

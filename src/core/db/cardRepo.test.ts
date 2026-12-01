// Phải nạp IndexedDB giả trước các file dùng Dexie.
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createBackup, parseBackup, restoreBackup } from '../backup/backup';
import { testWord } from '../generator/testData';
import { addDays } from '../srs/day';
import { planReview } from '../srs/queue';
import { countReviewed, gradeCard, loadCards, recordLesson } from './cardRepo';
import { createDb, type TrucHanDb } from './db';
import { loadSettings } from './settingsRepo';

const words = [testWord(0), testWord(1, 'trợ từ')];
const monday = new Date(2026, 10, 30, 21, 0);
const tuesday = new Date(2026, 11, 1, 6, 0);
const readId = `${testWord(0).id}#read`;

let db: TrucHanDb;
let count = 0;
beforeEach(() => {
  count += 1;
  db = createDb(`test-cards-${count}`);
});
afterEach(async () => {
  await db.delete();
});

describe('thẻ ôn', () => {
  it('học xong bài: tạo thẻ một lần, đến hạn đúng ngày hôm sau', async () => {
    expect(await recordLesson(db, words, [], monday)).toMatchObject({ added: 3 });
    expect(await recordLesson(db, words, [], monday)).toMatchObject({ added: 0 });
    const cards = await loadCards(db);
    expect(planReview(cards, '2026-11-30', 0, false).queue).toHaveLength(0);
    expect(planReview(cards, '2026-12-01', 0, false).queue).toHaveLength(3);
  });

  it('chấm một lần trong ngày, ghi lịch sử', async () => {
    await recordLesson(db, words, [], monday);
    expect(await gradeCard(db, readId, true, monday, 'review')).toBeNull();
    const next = await gradeCard(db, readId, true, tuesday, 'review');
    expect(next && next.due > '2026-12-01').toBe(true);
    expect(await gradeCard(db, readId, false, tuesday, 'review')).toBeNull();
    expect(await countReviewed(db, tuesday)).toBe(1);
    expect(await db.attempts.count()).toBe(1);
  });

  it('ôn đầu bài cũng đổi lịch nhưng không tính vào giới hạn tab Ôn', async () => {
    await recordLesson(db, words, [], monday);
    await recordLesson(db, [], [{ wordId: testWord(0).id, correct: false }], tuesday);
    expect(await db.cards.get(readId)).toMatchObject({
      lastReview: '2026-12-01',
      due: '2026-12-02',
    });
    expect(await countReviewed(db, tuesday)).toBe(0);
  });

  it('thẻ đọc vững thì mở thẻ nhớ – nói, hẹn ngày hôm sau', async () => {
    await recordLesson(db, words, [], monday);
    const recall = `${testWord(0).id}#recall`;
    let now = tuesday;
    for (let i = 0; i < 5 && !(await db.cards.get(recall)); i++) {
      const next = await gradeCard(db, readId, true, now, 'review');
      if (!next) throw new Error('thẻ chưa đến hạn');
      const opened = await db.cards.get(recall);
      if (opened) expect(opened.due).toBe(addDays(next.lastReview ?? '', 1));
      now = new Date(`${next.due}T08:00:00`);
    }
    expect(await db.cards.get(recall)).toBeDefined();
  });
});

describe('sao lưu thẻ', () => {
  it('xuất rồi nhập lại đúng thẻ và lịch sử', async () => {
    await recordLesson(db, words, [], monday);
    await gradeCard(db, readId, true, tuesday, 'review');
    const cards = await loadCards(db);
    const text = JSON.stringify(await createBackup(db, tuesday));
    await db.cards.clear();
    await db.attempts.clear();
    const result = parseBackup(text);
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await loadCards(db)).toEqual(cards);
    expect(await db.attempts.count()).toBe(1);
  });

  it('khôi phục file cũ không có thẻ thì giữ thẻ đang có', async () => {
    await recordLesson(db, words, [], monday);
    const old = {
      app: 'truc-han',
      format: 2,
      createdAt: monday.toISOString(),
      tables: { settings: [{ id: 'main', theme: 'dark' }] },
    };
    const result = parseBackup(JSON.stringify(old));
    if (!result.ok) throw new Error(result.error);
    await restoreBackup(db, result.backup);
    expect(await db.cards.count()).toBe(3);
    expect(await loadSettings(db)).toMatchObject({ theme: 'dark' });
  });

  it('file loại 3 có thẻ hỏng thì từ chối', async () => {
    const good = await createBackup(db, monday);
    const bad = { ...good, tables: { ...good.tables, cards: [{ id: 'x' }] } };
    expect(parseBackup(JSON.stringify(bad)).ok).toBe(false);
  });
});

describe('nâng cấp dữ liệu', () => {
  it('máy đang ở bản 1 mở bản mới vẫn còn cài đặt và bài đang dở', async () => {
    const name = 'test-nang-cap';
    const old = new Dexie(name);
    old.version(1).stores({ settings: 'id', meta: 'key' });
    await old.table('settings').put({ id: 'main', theme: 'dark' });
    await old.table('meta').put({ key: 'session:l1', value: '{}' });
    old.close();
    const upgraded = createDb(name);
    expect(await loadSettings(upgraded)).toMatchObject({ theme: 'dark' });
    expect(await upgraded.meta.count()).toBe(1);
    expect(await upgraded.cards.count()).toBe(0);
    await upgraded.delete();
  });
});

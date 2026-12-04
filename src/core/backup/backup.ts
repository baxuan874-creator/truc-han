import { parseDayLog, type DayLog } from '../daily/log';
import type { SettingsRow, TrucHanDb } from '../db/db';
import { loadSettings } from '../db/settingsRepo';
import type { NoteEntry } from '../notebook/entry';
import { parseNote } from '../notebook/parse';
import { parseProgress, type Progress } from '../path/progress';
import { isRecord, parseSettings } from '../settings/settings';
import { parseOwned, type Owned } from '../shop/wallet';
import type { Attempt, StudyCard } from '../srs/card';
import { parseAttempt, parseCard } from '../srs/parse';

/**
 * Tăng số này khi đổi cấu trúc file, và viết bước chuyển file cũ sang mới.
 * 2: thêm cài đặt voiceSource (T11, đã bỏ ở T24-a; file cũ còn mục này thì parseSettings bỏ qua).
 * 3: thêm cards và attempts; file cũ hơn không có thì khi khôi phục giữ thẻ đang có trên máy.
 * 4: thêm notebook (sổ lỗi sai); file cũ hơn không có thì giữ sổ đang có trên máy.
 * 5: thêm lessonProgress (bài đã xong, kiểm tra unit); file cũ hơn thì giữ kết quả trên máy.
 * 6: thêm daily (XP, chuỗi ngày); file cũ hơn thì giữ XP và chuỗi đang có trên máy.
 * 7: thêm thẻ viết trong cards và bộ đếm written trong daily (file cũ thiếu thì là 0).
 * 8: thêm bộ đếm stories (truyện đã đọc) trong daily (file cũ thiếu thì là 0).
 * 9: sổ lỗi và câu sai có thêm loại E18 (sửa câu sai); file cũ đọc nguyên như trước.
 * 10: thêm items (đồ đổi bằng lá trúc); file cũ hơn thì giữ đồ đang có trên máy.
 */
export const BACKUP_FORMAT = 10;

export type Backup = {
  app: 'truc-han';
  format: number;
  createdAt: string;
  tables: {
    settings: SettingsRow[];
    cards?: StudyCard[];
    attempts?: Attempt[];
    notebook?: NoteEntry[];
    lessonProgress?: Progress[];
    daily?: DayLog[];
    items?: Owned[];
  };
};

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

export function createBackup(db: TrucHanDb, now: Date): Promise<Backup> {
  // Đọc trong một giao dịch để thẻ, lịch sử, sổ lỗi, lộ trình, XP và đồ khớp nhau.
  const tables = [db.settings, db.cards, db.attempts, db.notebook, db.lessonProgress, db.daily, db.items];
  return db.transaction('r', tables, async () => {
    const settings = await loadSettings(db);
    return {
      app: 'truc-han' as const,
      format: BACKUP_FORMAT,
      createdAt: now.toISOString(),
      tables: {
        settings: [{ id: 'main' as const, ...settings }],
        cards: await db.cards.toArray(),
        attempts: await db.attempts.toArray(),
        notebook: await db.notebook.toArray(),
        lessonProgress: await db.lessonProgress.toArray(),
        daily: await db.daily.toArray(),
        items: await db.items.toArray(),
      },
    };
  });
}

const fail = (error: string): ParseResult => ({ ok: false, error });
const BROKEN = 'File sao lưu bị hỏng hoặc thiếu dữ liệu.';

/** Đọc cả danh sách; chỉ cần một dòng sai là coi như hỏng (trả null). */
function parseRows<T>(value: unknown, parse: (row: unknown) => T | null): T[] | null {
  if (!Array.isArray(value)) return null;
  const rows = value.map(parse);
  return rows.every((row) => row !== null) ? (rows as T[]) : null;
}

/** Kiểm tra toàn bộ file trước khi đụng tới dữ liệu đang có. */
export function parseBackup(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return fail('Không đọc được file. Hãy chọn đúng file .json đã sao lưu.');
  }
  if (!isRecord(raw) || raw['app'] !== 'truc-han') {
    return fail('Đây không phải file sao lưu của Trúc Hán.');
  }
  const format = raw['format'];
  if (typeof format !== 'number' || !Number.isInteger(format) || format < 1) {
    return fail(BROKEN);
  }
  if (format > BACKUP_FORMAT) {
    return fail('File này do bản app mới hơn tạo ra. Hãy cập nhật app rồi thử lại.');
  }
  const createdAt = raw['createdAt'];
  const tables = raw['tables'];
  if (typeof createdAt !== 'string' || Number.isNaN(Date.parse(createdAt))) return fail(BROKEN);
  if (!isRecord(tables) || !Array.isArray(tables['settings'])) return fail(BROKEN);

  const rows: unknown[] = tables['settings'];
  const main = rows.find((row) => isRecord(row) && row['id'] === 'main');
  if (!main) return fail(BROKEN);

  const result: Backup = {
    app: 'truc-han',
    format,
    createdAt,
    tables: { settings: [{ id: 'main', ...parseSettings(main) }] },
  };
  if (format >= 3) {
    const cards = parseRows(tables['cards'], parseCard);
    const attempts = parseRows(tables['attempts'], parseAttempt);
    if (!cards || !attempts) return fail(BROKEN);
    result.tables.cards = cards;
    result.tables.attempts = attempts;
  }
  if (format >= 4) {
    const notebook = parseRows(tables['notebook'], parseNote);
    if (!notebook) return fail(BROKEN);
    result.tables.notebook = notebook;
  }
  if (format >= 5) {
    const progress = parseRows(tables['lessonProgress'], parseProgress);
    if (!progress) return fail(BROKEN);
    result.tables.lessonProgress = progress;
  }
  if (format >= 6) {
    const daily = parseRows(tables['daily'], parseDayLog);
    if (!daily) return fail(BROKEN);
    result.tables.daily = daily;
  }
  if (format >= 10) {
    const items = parseRows(tables['items'], parseOwned);
    if (!items) return fail(BROKEN);
    result.tables.items = items;
  }
  return { ok: true, backup: result };
}

/** Thay dữ liệu đang có bằng dữ liệu trong file; lỗi giữa chừng thì giữ nguyên bản cũ. */
export async function restoreBackup(db: TrucHanDb, backup: Backup): Promise<void> {
  const { settings, cards, attempts, notebook, lessonProgress, daily, items } = backup.tables;
  const tables = [db.settings, db.cards, db.attempts, db.notebook, db.lessonProgress, db.daily, db.items];
  await db.transaction('rw', tables, async () => {
    await db.settings.clear();
    await db.settings.bulkPut(settings);
    if (cards && attempts) {
      await db.cards.clear();
      await db.cards.bulkPut(cards);
      await db.attempts.clear();
      await db.attempts.bulkPut(attempts);
    }
    if (notebook) {
      await db.notebook.clear();
      await db.notebook.bulkPut(notebook);
    }
    if (lessonProgress) {
      await db.lessonProgress.clear();
      await db.lessonProgress.bulkPut(lessonProgress);
    }
    if (daily) {
      await db.daily.clear();
      await db.daily.bulkPut(daily);
    }
    if (items) {
      await db.items.clear();
      await db.items.bulkPut(items);
    }
  });
}

import type { SettingsRow, TrucHanDb } from '../db/db';
import { loadSettings } from '../db/settingsRepo';
import { isRecord, parseSettings } from '../settings/settings';

/**
 * Tăng số này khi đổi cấu trúc file, và viết bước chuyển file cũ sang mới.
 * 2: thêm cài đặt voiceSource; file loại 1 thiếu mục này thì parseSettings điền mặc định.
 */
export const BACKUP_FORMAT = 2;

export type Backup = {
  app: 'truc-han';
  format: number;
  createdAt: string;
  tables: { settings: SettingsRow[] };
};

export type ParseResult = { ok: true; backup: Backup } | { ok: false; error: string };

export async function createBackup(db: TrucHanDb, now: Date): Promise<Backup> {
  const settings = await loadSettings(db);
  return {
    app: 'truc-han',
    format: BACKUP_FORMAT,
    createdAt: now.toISOString(),
    tables: { settings: [{ id: 'main', ...settings }] },
  };
}

const fail = (error: string): ParseResult => ({ ok: false, error });
const BROKEN = 'File sao lưu bị hỏng hoặc thiếu dữ liệu.';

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

  return {
    ok: true,
    backup: {
      app: 'truc-han',
      format,
      createdAt,
      tables: { settings: [{ id: 'main', ...parseSettings(main) }] },
    },
  };
}

/** Thay dữ liệu đang có bằng dữ liệu trong file; lỗi giữa chừng thì giữ nguyên bản cũ. */
export async function restoreBackup(db: TrucHanDb, backup: Backup): Promise<void> {
  await db.transaction('rw', db.settings, async () => {
    await db.settings.clear();
    await db.settings.bulkPut(backup.tables.settings);
  });
}

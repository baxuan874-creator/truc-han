import Dexie, { type Table } from 'dexie';
import type { DayLog } from '../daily/log';
import type { NoteEntry } from '../notebook/entry';
import type { Progress } from '../path/progress';
import type { Settings } from '../settings/settings';
import type { Owned } from '../shop/wallet';
import type { Attempt, StudyCard } from '../srs/card';

export type SettingsRow = Settings & { id: 'main' };
/** Thông tin riêng của máy này, không đưa vào file sao lưu. */
export type MetaRow = { key: string; value: string };

export type TrucHanDb = Dexie & {
  settings: Table<SettingsRow, string>;
  meta: Table<MetaRow, string>;
  cards: Table<StudyCard, string>;
  attempts: Table<Attempt, number>;
  notebook: Table<NoteEntry, string>;
  lessonProgress: Table<Progress, string>;
  daily: Table<DayLog, string>;
  items: Table<Owned, string>;
};

export function createDb(name: string): TrucHanDb {
  const database = new Dexie(name) as TrucHanDb;
  // KHÔNG sửa phiên bản đã phát hành. Thêm bảng hoặc đổi dữ liệu thì viết
  // database.version(2)... (kèm .upgrade() nếu cần) ở dưới.
  database.version(1).stores({
    settings: 'id',
    meta: 'key',
  });
  // 2 (T16): thẻ ôn và các lần trả lời. Chỉ thêm bảng, dữ liệu cũ giữ nguyên.
  database.version(2).stores({
    cards: 'id',
    attempts: '++id, day',
  });
  // 3 (T17): sổ lỗi sai. Chỉ thêm bảng.
  database.version(3).stores({
    notebook: 'id',
  });
  // 4 (T18): bài đã học xong và kết quả kiểm tra unit. Chỉ thêm bảng. Bài xong
  // trước bản này được nhận ra qua thẻ ôn (core/path/path.ts) nên không cần chuyển.
  database.version(4).stores({
    lessonProgress: 'id',
  });
  // 5 (T19): XP, thời gian, nhiệm vụ từng ngày. Chỉ thêm bảng.
  database.version(5).stores({
    daily: 'day',
  });
  // 6 (T22): đếm chữ viết đạt trong ngày; ngày đã có được điền 0. Không đổi bảng.
  // Thẻ viết dùng chung bảng cards.
  database
    .version(6)
    .stores({})
    .upgrade((tx) =>
      tx
        .table<DayLog>('daily')
        .toCollection()
        .modify((row) => {
          row.written ??= 0;
        }),
    );
  // 7 (T23): đếm truyện đã đọc trong ngày; ngày đã có được điền 0. Không đổi bảng.
  // Truyện đã đọc không lưu riêng, chỉ có bộ đếm này.
  database
    .version(7)
    .stores({})
    .upgrade((tx) =>
      tx
        .table<DayLog>('daily')
        .toCollection()
        .modify((row) => {
          row.stories ??= 0;
        }),
    );
  // 8 (T24-e3): đồ đã đổi bằng lá trúc. Chỉ thêm bảng.
  database.version(8).stores({
    items: 'id',
  });
  return database;
}

export const db = createDb('truc-han');

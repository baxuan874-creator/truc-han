import Dexie, { type Table } from 'dexie';
import type { Settings } from '../settings/settings';

export type SettingsRow = Settings & { id: 'main' };
/** Thông tin riêng của máy này, không đưa vào file sao lưu. */
export type MetaRow = { key: string; value: string };

export type TrucHanDb = Dexie & {
  settings: Table<SettingsRow, string>;
  meta: Table<MetaRow, string>;
};

export function createDb(name: string): TrucHanDb {
  const database = new Dexie(name) as TrucHanDb;
  // KHÔNG sửa phiên bản đã phát hành. Thêm bảng hoặc đổi dữ liệu thì viết
  // database.version(2)... (kèm .upgrade() nếu cần) ở dưới.
  database.version(1).stores({
    settings: 'id',
    meta: 'key',
  });
  return database;
}

export const db = createDb('truc-han');

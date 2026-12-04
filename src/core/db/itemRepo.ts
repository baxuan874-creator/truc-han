// Đọc ghi bảng items (đồ đã đổi bằng lá trúc).
import { dayOf } from '../srs/day';
import { leavesOf, purchase, switchItem, type Owned } from '../shop/wallet';
import type { TrucHanDb } from './db';

export type Wallet = { owned: Owned[]; leaves: number };

export function loadWallet(db: TrucHanDb): Promise<Wallet> {
  return db.transaction('r', db.items, db.daily, async () => {
    const owned = await db.items.toArray();
    const totalXp = (await db.daily.toArray()).reduce((sum, log) => sum + log.xp, 0);
    return { owned, leaves: leavesOf(totalXp, owned) };
  });
}

/** Đổi một món rồi trả ví mới; thiếu lá hoặc đã có thì không đổi gì. */
export function buyItem(db: TrucHanDb, id: string, now: Date): Promise<Wallet> {
  return db.transaction('rw', db.items, db.daily, async () => {
    const owned = await db.items.toArray();
    const totalXp = (await db.daily.toArray()).reduce((sum, log) => sum + log.xp, 0);
    const rows = purchase(owned, id, totalXp, dayOf(now));
    if (rows) await db.items.bulkPut(rows);
    return loadWallet(db);
  });
}

export function setItem(db: TrucHanDb, id: string, on: boolean): Promise<Wallet> {
  return db.transaction('rw', db.items, db.daily, async () => {
    await db.items.bulkPut(switchItem(await db.items.toArray(), id, on));
    return loadWallet(db);
  });
}

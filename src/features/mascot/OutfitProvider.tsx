import { liveQuery } from 'dexie';
import { useEffect, useState, type ReactNode } from 'react';
import { db } from '../../core/db/db';
import type { Outfit } from '../../core/shop/items';
import { outfitOf } from '../../core/shop/wallet';
import { OutfitContext } from './outfitContext';

/** Theo dõi bảng items: đổi đồ hay khôi phục sao lưu thì Trúc đổi ngay. */
export function OutfitProvider({ children }: { children: ReactNode }) {
  const [outfit, setOutfit] = useState<Outfit>({});

  useEffect(() => {
    const watch = liveQuery(() => db.items.toArray()).subscribe({
      next: (rows) => setOutfit(outfitOf(rows)),
      // Không đọc được thì Trúc mặc như cũ.
      error: () => {},
    });
    return () => watch.unsubscribe();
  }, []);

  return <OutfitContext value={outfit}>{children}</OutfitContext>;
}

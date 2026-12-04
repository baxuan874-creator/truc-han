import { useEffect, useRef, useState } from 'react';
import { db } from '../../core/db/db';
import { buyItem, loadWallet, setItem, type Wallet } from '../../core/db/itemRepo';

/** Ví lá trúc và hai việc: đổi món, đặt ra / cất. */
export function useShop() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [failed, setFailed] = useState(false);
  const busy = useRef(false);

  const run = (task: () => Promise<Wallet>) => {
    if (busy.current) return;
    busy.current = true;
    task()
      .then((next) => {
        setWallet(next);
        setFailed(false);
      })
      .catch(() => setFailed(true))
      .finally(() => {
        busy.current = false;
      });
  };

  useEffect(() => {
    let active = true;
    loadWallet(db)
      .then((next) => active && setWallet(next))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  return {
    wallet,
    failed,
    buy: (id: string) => run(() => buyItem(db, id, new Date())),
    set: (id: string, on: boolean) => run(() => setItem(db, id, on)),
  };
}

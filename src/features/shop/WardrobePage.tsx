import { useEffect, useState } from 'react';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { itemOf, SLOT_NAMES, WEAR, type Outfit, type Slot, type WearId } from '../../core/shop/items';
import { outfitOf } from '../../core/shop/wallet';
import { Mascot } from '../mascot/Mascot';
import { ItemCard } from './ItemCard';
import styles from './shop.module.css';
import { Leaves, ShopNav } from './ShopNav';
import { useShop } from './useShop';

/** Tủ đồ của Trúc (`#/tu-do`): mặc thử, đổi bằng lá, mặc và cởi. */
export function WardrobePage() {
  const { wallet, failed, buy, set } = useShop();
  const [trying, setTrying] = useState<Outfit>({});

  useEffect(() => {
    document.title = 'Tủ đồ · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  if (!wallet) {
    return failed ? <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p> : <p role="status">Đang mở tủ đồ…</p>;
  }
  const worn = outfitOf(wallet.owned);
  const shown = { ...worn, ...trying };
  const tried = Object.values(trying).map((id) => itemOf(id)?.name);
  /** Đã mặc hoặc cởi thật thì thôi mặc thử ở chỗ đó. */
  const settle = (slot: Slot) => setTrying(({ [slot]: _, ...rest }) => rest);

  return (
    <>
      <h1 className={pageStyles.title}>Tủ đồ của Trúc</h1>
      <p className={pageStyles.intro}>Mỗi chỗ mặc một món. Mặc thử không tốn lá.</p>
      <div className={styles.stage}>
        <Mascot mood="chao" size={160} outfit={shown} />
        {tried.length > 0 && (
          <>
            <p>Đang mặc thử: {tried.join(', ')}</p>
            <button type="button" className={buttons.button} onClick={() => setTrying({})}>
              Thôi mặc thử
            </button>
          </>
        )}
      </div>
      <Leaves count={wallet.leaves} />
      {failed && <p role="alert">⚠️ Chưa lưu được, hãy thử lại.</p>}
      {(Object.keys(SLOT_NAMES) as Slot[]).map((slot) => (
        <section key={slot}>
          <h2 className={styles.heading}>{SLOT_NAMES[slot]}</h2>
          <ul className={styles.grid}>
            {WEAR.filter((item) => item.slot === slot).map((item) => {
              const row = wallet.owned.find((owned) => owned.id === item.id);
              const id: WearId = item.id;
              return (
                <ItemCard
                  key={id}
                  item={item}
                  row={row}
                  leaves={wallet.leaves}
                  labels={{ on: 'Mặc', off: 'Cởi ra', active: 'Đang mặc' }}
                  picture={<Mascot mood="chao" size={84} outfit={{ [slot]: id }} decorative />}
                  extra={
                    !row && (
                      <button
                        type="button"
                        className={buttons.button}
                        aria-pressed={trying[slot] === id}
                        onClick={() => {
                          setTrying({ ...trying, [slot]: id });
                          window.scrollTo({ top: 0 });
                        }}
                      >
                        Mặc thử
                      </button>
                    )
                  }
                  onBuy={() => {
                    settle(slot);
                    buy(id);
                  }}
                  onSet={(on) => {
                    settle(slot);
                    set(id, on);
                  }}
                />
              );
            })}
          </ul>
        </section>
      ))}
      <ShopNav current="/tu-do" />
    </>
  );
}

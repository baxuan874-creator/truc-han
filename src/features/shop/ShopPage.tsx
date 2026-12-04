import { useEffect } from 'react';
import pageStyles from '../../app/TabPage.module.css';
import { DECOR } from '../../core/shop/items';
import { DECOR_BOX, decorArt } from '../garden/ShopDecor';
import { ItemCard } from './ItemCard';
import styles from './shop.module.css';
import { Leaves, ShopNav } from './ShopNav';
import { useShop } from './useShop';

/** Cửa hàng trang trí (`#/cua-hang`). */
export function ShopPage() {
  const { wallet, failed, buy, set } = useShop();

  useEffect(() => {
    document.title = 'Cửa hàng · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  if (!wallet) {
    return failed ? <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p> : <p role="status">Đang mở cửa hàng…</p>;
  }

  return (
    <>
      <h1 className={pageStyles.title}>Cửa hàng</h1>
      <p className={pageStyles.intro}>
        Mỗi XP bạn kiếm được là một lá trúc. Đổi đồ chỉ trừ lá, XP vẫn giữ nguyên. Đồ đặt ở Rừng
        trúc.
      </p>
      <Leaves count={wallet.leaves} />
      {failed && <p role="alert">⚠️ Chưa lưu được, hãy thử lại.</p>}
      <ul className={styles.grid}>
        {DECOR.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            row={wallet.owned.find((row) => row.id === item.id)}
            leaves={wallet.leaves}
            labels={{ on: 'Đặt ra vườn', off: 'Cất đi', active: 'Đang ở vườn' }}
            picture={
              <svg viewBox={DECOR_BOX[item.id]} aria-hidden="true">
                {decorArt(item.id)}
              </svg>
            }
            onBuy={() => buy(item.id)}
            onSet={(on) => set(item.id, on)}
          />
        ))}
      </ul>
      <ShopNav current="/cua-hang" />
    </>
  );
}

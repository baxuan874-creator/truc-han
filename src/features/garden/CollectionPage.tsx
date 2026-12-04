import { useEffect } from 'react';
import pageStyles from '../../app/TabPage.module.css';
import { metVisitors, nextVisitor, VISITORS } from '../../core/garden/visitors';
import { useDaily } from '../daily/useDaily';
import { Leaves, ShopNav } from '../shop/ShopNav';
import shop from '../shop/shop.module.css';
import { useShop } from '../shop/useShop';
import { CRITTERS } from './Critters';
import styles from './garden.module.css';

/** Sổ sưu tầm (`#/so-suu-tam`): thú đã ghé vườn và đồ đã đổi. */
export function CollectionPage() {
  const { snapshot, failed } = useDaily();
  const { wallet } = useShop();

  useEffect(() => {
    document.title = 'Sổ sưu tầm · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  if (failed) return <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p>;
  if (!snapshot) return <p role="status">Đang lật sổ…</p>;
  const { days, best } = snapshot.streak;
  const met = metVisitors(best);
  const next = nextVisitor(days);

  return (
    <>
      <h1 className={pageStyles.title}>Sổ sưu tầm</h1>
      <p className={pageStyles.intro}>
        Đã gặp {met.length}/{VISITORS.length} bạn. Chuỗi hiện tại 🔥 {days} ngày, dài nhất {best}{' '}
        ngày.
        {next && ` Giữ thêm ${next.days - days} ngày nữa thì có bạn mới ghé vườn.`}
      </p>
      <ul className={shop.grid}>
        {VISITORS.map((visitor) => {
          const known = best >= visitor.days;
          return (
            <li key={visitor.id} className={shop.card}>
              <div className={shop.picture}>
                <svg viewBox="-3 -3 46 46" aria-hidden="true" className={known ? undefined : styles.unknown}>
                  {CRITTERS[visitor.id]}
                </svg>
              </div>
              <strong>{known ? visitor.name : '???'}</strong>
              <span className={shop.price}>
                {known ? visitor.note : `🔒 Cần chuỗi ${visitor.days} ngày`}
              </span>
              {known && (
                <span className={shop.price}>
                  {days >= visitor.days ? '✓ Đang hay ghé vườn' : `Chuỗi ${visitor.days} ngày để ghé lại`}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      {wallet && <Leaves count={wallet.leaves} />}
      {wallet && <p className={pageStyles.intro}>Đồ đã đổi: {wallet.owned.length} món.</p>}
      <ShopNav current="/so-suu-tam" />
    </>
  );
}

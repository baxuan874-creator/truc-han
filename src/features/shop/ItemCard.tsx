// Một món ở cửa hàng hoặc tủ đồ: hình, giá, nút đổi (hỏi lại một lần) hoặc đặt / cất.
import { useState, type ReactNode } from 'react';
import buttons from '../../app/button.module.css';
import type { Item } from '../../core/shop/items';
import type { Owned } from '../../core/shop/wallet';
import styles from './shop.module.css';

type Props = {
  item: Item;
  row: Owned | undefined; // đã đổi thì có dòng
  leaves: number;
  labels: { on: string; off: string; active: string };
  picture: ReactNode;
  extra?: ReactNode;
  onBuy: () => void;
  onSet: (on: boolean) => void;
};

export function ItemCard({ item, row, leaves, labels, picture, extra, onBuy, onSet }: Props) {
  const [asking, setAsking] = useState(false);
  const missing = item.price - leaves;
  return (
    <li className={`${styles.card} ${row?.on ? styles.active : ''}`}>
      <div className={styles.picture}>{picture}</div>
      <strong>{item.name}</strong>
      <span className={styles.price}>
        {row ? (row.on ? `✓ ${labels.active}` : '✓ Đã có') : `🍃 ${item.price} lá`}
      </span>
      {extra}
      {row ? (
        <button type="button" className={buttons.button} onClick={() => onSet(!row.on)}>
          {row.on ? labels.off : labels.on}
        </button>
      ) : asking && missing <= 0 ? (
        <>
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => {
              setAsking(false);
              onBuy();
            }}
          >
            Đồng ý đổi
          </button>
          <button type="button" className={buttons.button} onClick={() => setAsking(false)}>
            Thôi
          </button>
        </>
      ) : (
        <button type="button" className={buttons.button} disabled={missing > 0} onClick={() => setAsking(true)}>
          {missing > 0 ? `Thiếu ${missing} lá` : 'Đổi'}
        </button>
      )}
    </li>
  );
}

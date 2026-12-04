// Số lá đang có và lối sang các trang của vườn.
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import styles from './shop.module.css';

const PAGES = [
  { to: '/vuon', label: '🎋 Vườn' },
  { to: '/cua-hang', label: '🛒 Cửa hàng' },
  { to: '/tu-do', label: '👒 Tủ đồ' },
  { to: '/so-suu-tam', label: '📖 Sổ sưu tầm' },
] as const;

export function ShopNav({ current }: { current: (typeof PAGES)[number]['to'] }) {
  return (
    <nav className={styles.nav} aria-label="Các trang của vườn">
      {PAGES.filter((page) => page.to !== current).map((page) => (
        <Link key={page.to} to={page.to} className={buttons.button}>
          {page.label}
        </Link>
      ))}
    </nav>
  );
}

export function Leaves({ count }: { count: number }) {
  return (
    <p className={styles.leaves} role="status">
      🍃 Bạn có <strong>{count}</strong> lá trúc
    </p>
  );
}

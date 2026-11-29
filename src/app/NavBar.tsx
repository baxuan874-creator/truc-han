import { NavLink } from 'react-router';
import { TabIcon } from './TabIcon';
import styles from './NavBar.module.css';
import { TABS } from './tabs';

export function NavBar() {
  return (
    <nav className={styles.bar} aria-label="Điều hướng chính">
      {TABS.map((tab) => (
        <NavLink
          key={tab.id}
          to={tab.path}
          // Trang con (ví dụ bảng pinyin) vẫn sáng tab của nó.
          end={tab.path === '/'}
          replace
          className={({ isActive }) => (isActive ? `${styles.item} ${styles.active}` : styles.item)}
        >
          <span className={styles.icon}>
            <TabIcon id={tab.id} />
          </span>
          <span>{tab.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

import { Outlet } from 'react-router';
import { StatusBar } from '../features/daily/StatusBar';
import styles from './Layout.module.css';
import { NavBar } from './NavBar';

/** Khung chung: thanh tên app (kèm chuỗi ngày, XP, mục tiêu), nội dung, thanh dưới. */
export function Layout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>Trúc Hán</span>
        <span className={styles.hanzi} lang="zh-CN">
          竹汉
        </span>
        <StatusBar />
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <NavBar />
    </div>
  );
}

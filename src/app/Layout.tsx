import { Outlet } from 'react-router';
import styles from './Layout.module.css';
import { NavBar } from './NavBar';

/** Khung chung: thanh tên app, nội dung, thanh điều hướng dưới đáy. */
export function Layout() {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <span className={styles.brand}>Trúc Hán</span>
        <span className={styles.hanzi} lang="zh-CN">
          竹汉
        </span>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <NavBar />
    </div>
  );
}

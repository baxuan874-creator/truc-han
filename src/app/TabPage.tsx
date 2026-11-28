import { useEffect } from 'react';
import styles from './TabPage.module.css';
import type { Tab } from './tabs';

/** Trang tạm cho mỗi tab; các việc sau sẽ thay bằng màn hình thật. */
export function TabPage({ tab }: { tab: Tab }) {
  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [tab]);

  return (
    <>
      <h1 className={styles.title}>{tab.title}</h1>
      <p className={styles.intro}>{tab.intro}</p>
      <ul className={styles.list}>
        {tab.features.map((feature) => (
          <li key={feature} className={styles.card}>
            <span>{feature}</span>
            <span className={styles.badge}>Sắp có</span>
          </li>
        ))}
      </ul>
    </>
  );
}

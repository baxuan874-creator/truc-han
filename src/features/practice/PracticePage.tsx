import { useEffect } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { TONE_DRILL_ID } from '../../core/phonics/drills';
import { PAIR_GROUPS } from '../../core/phonics/pairs';
import { SPEAK_ROUND } from '../../core/phonics/speakRound';
import { useAsr } from '../speak/useAsr';
import styles from './practice.module.css';

const COMING_SOON = ['Trò chơi'];

/** Tab Luyện: bảng pinyin, các lượt luyện nghe âm, luyện nói và viết chữ. */
export function PracticePage({ tab }: { tab: Tab }) {
  const { mode } = useAsr();
  // Trình duyệt không chấm bằng máy được thì ẩn lượt này.
  const machine = mode !== null && mode !== 'unsupported' && mode !== 'broken';
  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [tab]);

  const item = (to: string, label: string, action: string) => (
    <Link key={to} to={to} className={`${buttons.button} ${styles.item}`}>
      <span>{label}</span>
      <span className={styles.action}>{action}</span>
    </Link>
  );

  return (
    <>
      <h1 className={pageStyles.title}>{tab.title}</h1>
      <p className={pageStyles.intro}>{tab.intro}</p>
      <section className={styles.section}>
        <h2 className={styles.heading}>Phát âm</h2>
        {item('/luyen/bang-pinyin', 'Bảng pinyin: chạm để nghe', 'Mở ▶')}
        {item(`/luyen/nghe/${TONE_DRILL_ID}`, 'Nghe thanh điệu (10 câu)', 'Luyện ▶')}
        {item('/luyen/thanh', 'Đọc thanh điệu, xem đường cao độ', 'Luyện ▶')}
      </section>
      <section className={styles.section}>
        <h2 className={styles.heading}>Phân biệt cặp âm (10 câu)</h2>
        {PAIR_GROUPS.map((group) => item(`/luyen/nghe/${group.id}`, group.title, 'Luyện ▶'))}
      </section>
      <section className={styles.section}>
        <h2 className={styles.heading}>Nói</h2>
        {item('/luyen/doc', `Đọc theo, ghi âm (${SPEAK_ROUND} câu)`, 'Luyện ▶')}
        {machine && item('/luyen/may-nghe', `Đọc cho máy nghe (${SPEAK_ROUND} câu)`, 'Luyện ▶')}
      </section>
      <section className={styles.section}>
        <h2 className={styles.heading}>Viết</h2>
        {item('/luyen/viet', 'Viết chữ: xem nét, tô theo', 'Mở ▶')}
      </section>
      <section className={styles.section}>
        <h2 className={styles.heading}>Đọc</h2>
        {item('/kho', 'Truyện đọc: chạm từ để tra nghĩa', 'Mở ▶')}
      </section>
      <ul className={pageStyles.list}>
        {COMING_SOON.map((feature) => (
          <li key={feature} className={pageStyles.card}>
            <span>{feature}</span>
            <span className={pageStyles.badge}>Sắp có</span>
          </li>
        ))}
      </ul>
    </>
  );
}

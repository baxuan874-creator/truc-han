import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { UNITS } from '../../core/content/repo';
import { loadUnfinished } from './unfinished';
import styles from './learn.module.css';

const COMING_SOON = ['Bản đồ lộ trình', 'Thẻ ngữ pháp trong bài'];

/** Trang Học tạm: danh sách bài. Bản đồ lộ trình làm ở T18. */
export function LearnPage({ tab }: { tab: Tab }) {
  const [unfinished, setUnfinished] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
    // Không đọc được thì cứ hiện "Học", trang bài học sẽ báo lỗi lưu.
    loadUnfinished()
      .then(setUnfinished)
      .catch(() => undefined);
  }, [tab]);

  return (
    <>
      <h1 className={pageStyles.title}>{tab.title}</h1>
      <p className={pageStyles.intro}>{tab.intro}</p>
      {UNITS.map((unit) => (
        <section key={unit.id} className={styles.unit}>
          <h2 className={styles.heading}>
            HSK{unit.level} · {unit.title}
          </h2>
          <p className={styles.mission}>{unit.mission}</p>
          <p className={styles.mission}>Bài thử, nội dung chưa soát.</p>
          {unit.lessons.map((lesson, index) => (
            <Link
              key={lesson.id}
              to={`/bai/${lesson.id}`}
              className={`${buttons.button} ${styles.lesson}`}
            >
              <span>
                Bài {index + 1}: {lesson.title}
              </span>
              <span className={styles.action}>
                {unfinished.has(lesson.id) ? 'Học tiếp ▶' : 'Học ▶'}
              </span>
            </Link>
          ))}
        </section>
      ))}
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

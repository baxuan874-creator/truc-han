import { useEffect, useMemo } from 'react';
import { Link } from 'react-router';
import pageStyles from '../../app/TabPage.module.css';
import { ALL_WORDS, UNITS } from '../../core/content/repo';
import { charGroups } from '../../core/write/chars';
import practice from '../practice/practice.module.css';
import { StrokeGuide } from './StrokeGuide';
import styles from './list.module.css';

/** Danh sách chữ theo bài học, kèm hướng dẫn nét. */
export function WritePage() {
  const groups = useMemo(() => charGroups(UNITS, ALL_WORDS), []);

  useEffect(() => {
    document.title = 'Viết chữ · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  return (
    <>
      <Link to="/luyen" className={practice.back}>
        ← Luyện tập
      </Link>
      <h1 className={pageStyles.title}>Viết chữ</h1>
      <p className={pageStyles.intro}>Chọn một chữ: xem nét, tô theo, rồi tự viết.</p>
      <StrokeGuide />
      {groups.map((group) => (
        <section key={group.lessonId} className={styles.group}>
          <h2 className={styles.heading}>{group.lessonTitle}</h2>
          <p className={styles.unit}>{group.unitTitle}</p>
          <div className={styles.chars}>
            {group.chars.map((c) => (
              <Link
                key={c.char}
                to={`/luyen/viet/${encodeURIComponent(c.char)}`}
                className={styles.char}
              >
                <span className={styles.hanzi} lang="zh-CN">
                  {c.char}
                </span>
                <span lang="zh-Latn">{c.pinyin}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

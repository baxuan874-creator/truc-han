import { useEffect } from 'react';
import { Link } from 'react-router';
import pageStyles from '../../app/TabPage.module.css';
import type { Tab } from '../../app/tabs';
import { BacklogHint } from './BacklogHint';
import styles from './learn.module.css';
import { UnitPath } from './UnitPath';
import { useLearn } from './useLearn';

const CURRENT_ID = 'chang-hien-tai';

/** Trang Học: đường lộ trình theo từng unit. */
export function LearnPage({ tab }: { tab: Tab }) {
  const learn = useLearn();

  useEffect(() => {
    document.title = `${tab.title} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [tab]);

  // Chặng đang học nằm ngoài màn hình thì cuộn tới.
  useEffect(() => {
    const node = document.getElementById(CURRENT_ID);
    if (node && node.getBoundingClientRect().bottom > window.innerHeight * 0.8) {
      node.scrollIntoView({ block: 'center' });
    }
  }, [learn]);

  const finished = learn?.path.every((u) => u.nodes.every((node) => node.status === 'done'));

  return (
    <>
      <div className={styles.titleRow}>
        <h1 className={pageStyles.title}>{tab.title}</h1>
        <Link to="/vuon" className={styles.garden}>
          🎋 Vườn trúc
        </Link>
      </div>
      <p className={pageStyles.intro}>{tab.intro}</p>
      {!learn && <p role="status">Đang mở lộ trình…</p>}
      {learn?.failed && (
        <p className={styles.warning} role="alert">
          ⚠️ Chưa đọc được tiến độ trên máy này nên tạm mở mọi bài.
        </p>
      )}
      <BacklogHint />
      {learn?.path.map((item, index) => (
        <UnitPath
          key={item.unit.id}
          item={item}
          number={index + 1}
          unfinished={learn.unfinished}
          currentId={CURRENT_ID}
        />
      ))}
      {finished && (
        <p className={styles.end}>
          🎋 Bạn đã đi hết nội dung hiện có. Unit mới sẽ được thêm dần.
        </p>
      )}
    </>
  );
}

import type { BadgeState } from '../../core/badges/badges';
import styles from './badges.module.css';

/** Một huy hiệu; chưa đạt thì mờ và ghi tiến độ. */
export function BadgeCard({ badge, fresh }: { badge: BadgeState; fresh: boolean }) {
  const { icon, title, task, value, target, earned } = badge;
  return (
    <li className={`${styles.card} ${earned ? styles.earned : styles.locked}`}>
      <span className={styles.medal} aria-hidden="true">
        {icon}
      </span>
      <strong>{title}</strong>
      <span className={styles.task}>{task}</span>
      <span className={styles.state}>
        {earned ? (fresh ? '✨ Mới đạt' : '✓ Đã đạt') : `🔒 ${value}/${target}`}
      </span>
    </li>
  );
}

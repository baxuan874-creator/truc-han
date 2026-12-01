import { Link, useLocation } from 'react-router';
import styles from './daily.module.css';
import { useDaily } from './useDaily';

/** Chuỗi ngày, tổng XP và mục tiêu hôm nay ở đầu trang; chạm để xem chi tiết. */
export function StatusBar() {
  const { snapshot } = useDaily(useLocation().key);
  if (!snapshot) return null;
  const { streak, totalXp, log, goal } = snapshot;
  const reached = log.xp >= goal;
  const label =
    `Chuỗi ${streak.days} ngày${streak.today ? '' : ', hôm nay chưa học'}. ` +
    `Tổng ${totalXp} XP. Mục tiêu hôm nay ${log.xp} trên ${goal} XP. Xem chi tiết.`;
  return (
    <Link to="/hom-nay" className={styles.status} aria-label={label}>
      <span className={streak.today ? undefined : styles.waiting}>🔥 {streak.days}</span>
      <span>⭐ {totalXp}</span>
      <span className={reached ? styles.reached : undefined}>
        {reached ? '✅' : '🎯'} {log.xp}/{goal}
      </span>
    </Link>
  );
}

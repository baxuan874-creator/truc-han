import styles from './daily.module.css';

/** Thanh tiến tới mục tiêu ngày. */
export function GoalBar({ xp, goal }: { xp: number; goal: number }) {
  return (
    <div className={styles.goal}>
      <div
        className={styles.bar}
        role="progressbar"
        aria-label="Mục tiêu ngày"
        aria-valuemin={0}
        aria-valuemax={goal}
        aria-valuenow={Math.min(xp, goal)}
      >
        <div className={styles.fill} style={{ width: `${Math.min(100, (xp * 100) / goal)}%` }} />
      </div>
      <span>
        {xp >= goal ? '✓ Đạt mục tiêu: ' : 'Mục tiêu hôm nay: '}
        {xp}/{goal} XP
      </span>
    </div>
  );
}

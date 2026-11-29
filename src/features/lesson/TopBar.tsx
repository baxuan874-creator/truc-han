import styles from './lesson.module.css';

export function TopBar({ progress, onExit }: { progress: number; onExit: () => void }) {
  const percent = Math.round(progress * 100);
  return (
    <header className={styles.top}>
      <button type="button" className={styles.close} aria-label="Thoát bài" onClick={onExit}>
        ✕
      </button>
      <div
        className={styles.track}
        role="progressbar"
        aria-label="Tiến độ bài học"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
    </header>
  );
}

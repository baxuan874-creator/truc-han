import styles from './lesson.module.css';

/** Nút bỏ câu nghe 15 phút, cho lúc không mở được tiếng. */
export function SkipListening({ onSkip }: { onSkip: () => void }) {
  return (
    <button type="button" className={styles.skip} onClick={onSkip}>
      Hiện chưa nghe được
    </button>
  );
}

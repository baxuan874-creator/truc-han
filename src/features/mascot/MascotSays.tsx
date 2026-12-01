import type { Line } from '../../core/mascot/mood';
import { Mascot } from './Mascot';
import styles from './mascot.module.css';

/** Trúc kèm một câu nói trong bong bóng. */
export function MascotSays({ line, size = 104 }: { line: Line; size?: number }) {
  return (
    <div className={styles.says}>
      <Mascot mood={line.mood} size={size} />
      <p className={styles.bubble}>{line.text}</p>
    </div>
  );
}

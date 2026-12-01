import type { CSSProperties } from 'react';
import styles from './effects.module.css';

const PIECES = 28;
const COLORS = ['var(--primary)', 'var(--gold)', 'var(--accent)', 'var(--correct)'];

/** Mưa lá trúc một lần, không chặn thao tác. Máy bật giảm chuyển động thì không hiện. */
export function Confetti() {
  return (
    <div className={styles.confetti} aria-hidden="true">
      {Array.from({ length: PIECES }, (_, i) => (
        <span
          key={i}
          style={
            {
              left: `${(i * 37 + 3) % 100}%`,
              background: COLORS[i % COLORS.length],
              animationDelay: `${(i % 7) * 0.12}s`,
              animationDuration: `${1.8 + (i % 5) * 0.25}s`,
              '--drift': `${((i % 9) - 4) * 14}px`,
              '--spin': `${(i % 2 === 0 ? 1 : -1) * (240 + (i % 6) * 60)}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

import type { SyllableResult } from '../../core/pitch/analyze';
import styles from './pitch.module.css';

const WIDTH = 100;
const HEIGHT = 100;
/** Mức 1–5 nằm trong khung, chừa nửa mức trên và dưới. */
const y = (level: number) => ((5.75 - Math.min(5.75, Math.max(0.25, level))) / 5.5) * HEIGHT;

const path = (levels: readonly number[]) =>
  levels
    .map((level, i) => {
      const x = 4 + (i / (levels.length - 1)) * (WIDTH - 8);
      return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y(level).toFixed(1)}`;
    })
    .join('');

/** Đường cao độ của từng âm tiết: mẫu nét đứt, giọng mình nét liền. */
export function PitchChart({ syllables }: { syllables: readonly SyllableResult[] }) {
  return (
    <figure className={styles.figure}>
      <div className={styles.plot}>
        <div className={styles.axis} aria-hidden="true">
          <span>cao</span>
          <span>thấp</span>
        </div>
        {syllables.map((s, i) => (
          <div key={i}>
            <svg
              className={styles.chart}
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              preserveAspectRatio="none"
              role="img"
              aria-label={`Đường cao độ âm ${s.marked}`}
            >
              {[1, 2, 3, 4, 5].map((level) => (
                <line key={level} className={styles.grid} x1="0" x2={WIDTH} y1={y(level)} y2={y(level)} />
              ))}
              <path className={styles.mine} d={path(s.mine)} />
              {/* Mẫu vẽ sau để hai đường trùng nhau vẫn thấy nét đứt. */}
              <path className={styles.sample} d={path(s.sample)} />
            </svg>
            <p className={styles.syllable} lang="zh-Latn">
              {s.marked}
            </p>
          </div>
        ))}
      </div>
      <figcaption className={styles.legend}>
        <span>
          <i className={styles.keySample} /> Dáng mẫu
        </span>
        <span>
          <i className={styles.keyMine} /> Giọng mình
        </span>
      </figcaption>
    </figure>
  );
}

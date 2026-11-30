import { useEffect, useRef } from 'react';
import type { SpeechMatch, TargetUnit } from '../../core/pinyin/heard';
import styles from './speak.module.css';

type Props = { target: readonly TargetUnit[]; match: SpeechMatch };

function title({ verdict, matched }: SpeechMatch, total: number): string {
  if (verdict === 'ok') return '✓ Máy hiểu đúng cả câu';
  if (verdict === 'miss') return '✗ Máy nghe khác mẫu nhiều';
  return matched === total
    ? '◐ Gần đúng: máy nghe thấy thêm chữ khác'
    : `◐ Gần đúng: máy nghe ra ${matched}/${total} chữ`;
}

/** Kết quả một lần đọc: máy hiểu thế nào và chữ nào nghe không ra. */
export function AsrResult({ target, match }: Props) {
  const missed = target.filter((_, i) => !match.hits[i]);
  const box = useRef<HTMLDivElement>(null);
  // Màn thấp thì kết quả nằm khuất sau thanh dưới, nên cuộn tới.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' });
  }, [match]);

  return (
    <div ref={box} className={styles.result} role="status">
      <p className={match.verdict === 'ok' ? styles.ok : styles.notOk}>
        {title(match, target.length)}
      </p>
      <p>
        Máy nghe ra:{' '}
        <span lang="zh-CN" className={styles.heard}>
          {match.text}
        </span>
      </p>
      {missed.length > 0 && (
        <p>
          Chưa nghe ra:{' '}
          {missed.map((unit, i) => (
            <span key={i} className={styles.missed}>
              <span lang="zh-CN">{unit.char}</span> {unit.marked}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

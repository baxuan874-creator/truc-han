import type { RefObject } from 'react';
import styles from './write.module.css';

type Props = {
  canvasRef: RefObject<HTMLDivElement | null>;
  drawing: boolean; // đang viết: vuốt trong ô là vẽ
  label: string;
};

/** Ô vuông kiểu ô tập viết để hanzi-writer vẽ vào. */
export function WriteBoard({ canvasRef, drawing, label }: Props) {
  return (
    <div className={styles.board}>
      <svg className={styles.grid} viewBox="0 0 100 100" aria-hidden="true">
        <path d="M0 0L100 100M100 0L0 100M50 0V100M0 50H100" />
      </svg>
      <div
        ref={canvasRef}
        className={`${styles.canvas} ${drawing ? styles.drawing : ''}`}
        role="img"
        aria-label={label}
      />
    </div>
  );
}

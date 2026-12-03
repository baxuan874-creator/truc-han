import { useEffect, useRef, type ReactNode } from 'react';
import type { Grade, Level } from '../../core/speak/grade';
import styles from './speak.module.css';

const TITLE: Record<Level, string> = {
  ok: '✓ Đạt',
  close: '◐ Gần đúng',
  miss: '✗ Chưa đạt',
};

type Props = { grade: Grade; children?: ReactNode };

/** Kết quả máy chấm: một nhãn và một dòng lời khuyên bằng chữ. */
export function GradeBox({ grade, children }: Props) {
  const box = useRef<HTMLDivElement>(null);
  // Màn thấp thì kết quả nằm khuất sau thanh dưới, nên cuộn tới.
  useEffect(() => {
    box.current?.scrollIntoView({ block: 'nearest' });
  }, [grade]);

  return (
    <div ref={box} className={styles.result} role="status">
      <p className={grade.level === 'ok' ? styles.ok : styles.notOk}>{TITLE[grade.level]}</p>
      {grade.advice && <p>{grade.advice}</p>}
      {children}
    </div>
  );
}

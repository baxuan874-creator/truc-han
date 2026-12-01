import { useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import type { UnitFile } from '../../core/content/types';
import { needsReview, type PathUnit } from '../../core/path/path';
import { weakId } from '../../core/path/progress';
import styles from './learn.module.css';
import { PathStep } from './PathStep';
import { Mascot } from '../mascot/Mascot';

type Props = {
  item: PathUnit;
  number: number; // thứ tự unit trên lộ trình
  unfinished: ReadonlySet<string>;
  currentId: string; // gắn vào chặng đang học để cuộn tới
};

/** Độ lệch ngang (px) lặp lại, tạo đường đi uốn lượn. */
const SHIFTS = [0, -44, -60, -44, 0, 44, 60, 44];

/** Một unit trên lộ trình: thẻ tên unit rồi các chặng. */
export function UnitPath({ item, number, unfinished, currentId }: Props) {
  const { unit, nodes, test } = item;
  const [hint, setHint] = useState<string | null>(null);
  const done = nodes.filter((node) => node.status === 'done').length;
  const draft = (unit as UnitFile).sentences?.some((s) => s.status === 'draft');
  // Chỉ chặng đang học đầu tiên có Trúc (khi không đọc được dữ liệu thì mọi chặng đều mở).
  const guide = nodes.find((node) => node.status === 'current')?.id;

  return (
    <section className={styles.unit}>
      <header className={styles.banner}>
        <p className={styles.level}>
          HSK{unit.level} · Unit {number} · xong {done}/{nodes.length} chặng
        </p>
        <h2 className={styles.heading}>{unit.title}</h2>
        <p className={styles.mission}>{unit.mission}</p>
        {draft && <p className={styles.mission}>Bài thử, nội dung chưa soát.</p>}
      </header>
      <ol className={styles.path}>
        {nodes.map((node, index) => (
          <li
            key={node.id}
            id={node.status === 'current' ? currentId : undefined}
            className={styles.step}
            style={{ transform: `translateX(${SHIFTS[index % SHIFTS.length]}px)` }}
          >
            {node.id === guide && (
              // Trúc đứng phía còn rộng chỗ, cạnh nút tròn.
              <Mascot
                mood="chao"
                size={64}
                className={(SHIFTS[index % SHIFTS.length] ?? 0) > 0 ? styles.left : styles.right}
              />
            )}
            <PathStep
              node={node}
              unitId={unit.id}
              started={unfinished.has(node.id)}
              best={node.kind === 'test' ? test?.best : undefined}
              onLocked={() => setHint(node.id)}
            />
            {hint === node.id && (
              <p className={styles.hint} role="status">
                {node.kind === 'test'
                  ? 'Học xong các bài trong unit để mở.'
                  : 'Học xong chặng trước (kiểm tra thì phải đạt) để mở.'}
              </p>
            )}
          </li>
        ))}
      </ol>
      {needsReview(test) && (
        <Link to={`/on-unit/${unit.id}`} className={`${buttons.button} ${styles.review}`}>
          💪 {unfinished.has(weakId(unit.id)) ? 'Ôn tiếp phần yếu' : 'Ôn phần yếu'}
        </Link>
      )}
    </section>
  );
}

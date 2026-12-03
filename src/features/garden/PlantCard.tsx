import { Link } from 'react-router';
import type { Health, Plant, Stage } from '../../core/garden/garden';
import { Bamboo } from './Bamboo';
import styles from './garden.module.css';

const STAGES: Record<Stage, string> = {
  0: 'Chưa trồng',
  1: 'Mầm trúc',
  2: 'Trúc non',
  3: 'Trúc lớn',
  4: 'Trúc nở hoa',
};

const HEALTH: Record<Health, string> = {
  green: '🌿 Xanh tốt',
  thirsty: '💧 Hơi khát',
  dry: '🍂 Lá úa',
};

export function PlantCard({ plant, drops }: { plant: Plant; drops: number }) {
  const { number, title, stage, health, overdue, done, lessons } = plant;
  return (
    <li className={styles.plant}>
      <Bamboo stage={stage} health={health} className={styles.tree} />
      <strong>Unit {number}</strong>
      <span className={styles.name}>{title}</span>
      <span>
        {STAGES[stage]} · {done}/{lessons} bài
      </span>
      {stage > 0 && <span>{HEALTH[health]}</span>}
      {drops > 0 && <span>💧 Hôm nay: {drops} giọt</span>}
      {health !== 'green' && (
        <Link to="/on" className={styles.water}>
          Ôn {overdue} thẻ quá hạn
        </Link>
      )}
    </li>
  );
}

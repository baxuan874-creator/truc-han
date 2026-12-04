// Đặt thú ghé thăm vào cảnh; chạm vào thì nghe nó chào.
import type { KeyboardEvent } from 'react';
import type { Visitor, VisitorId } from '../../core/garden/visitors';
import { CRITTERS } from './Critters';
import styles from './truc.module.css';

/** Chỗ của từng con ở màn đầu: [x, y, cỡ]. */
const SPOTS: Record<VisitorId, readonly [number, number, number]> = {
  sparrow: [150, 36, 0.85],
  butterfly: [84, 96, 0.75],
  rabbit: [40, 185, 0.82],
  frog: [322, 190, 0.72],
  squirrel: [62, 142, 0.95],
  cat: [260, 186, 0.82],
  turtle: [218, 190, 0.74],
  crane: [308, 106, 1.35],
  panda: [78, 180, 0.95],
};

type Props = { visitors: readonly Visitor[]; onTap: (visitor: Visitor) => void };

export function Visitors({ visitors, onTap }: Props) {
  return (
    <>
      {visitors.map((visitor) => {
        const [x, y, size] = SPOTS[visitor.id];
        const key = (event: KeyboardEvent) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          onTap(visitor);
        };
        return (
          <g
            key={visitor.id}
            className={styles.actor}
            transform={`translate(${x} ${y}) scale(${size})`}
            role="button"
            tabIndex={0}
            aria-label={`${visitor.name} đang ghé vườn`}
            onClick={() => onTap(visitor)}
            onKeyDown={key}
          >
            <g className={visitor.id === 'butterfly' ? styles.flutter : styles.bob}>{CRITTERS[visitor.id]}</g>
            <rect x="-4" y="-4" width="48" height="48" fill="transparent" />
          </g>
        );
      })}
    </>
  );
}

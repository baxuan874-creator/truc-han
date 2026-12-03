// Trúc trong cảnh vườn: di chuyển, đổi dáng, nhận chạm. Vẽ bằng SVG.
import type { KeyboardEvent, Ref } from 'react';
import { ACTIVITY_NAMES, TRUC, type Activity, type Reaction } from '../../core/garden/truc';
import type { Mood } from '../../core/mascot/mood';
import { Mascot } from '../mascot/Mascot';
import styles from './truc.module.css';

type Props = {
  activity: Activity;
  x: number;
  flip: boolean;
  reaction: Reaction | null;
  taps: number;
  mood: Mood;
  bodyRef: Ref<SVGGElement>;
  onTap: () => void;
};

export function TrucActor({ activity, x, flip, reaction, taps, mood, bodyRef, onTap }: Props) {
  const key = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onTap();
  };
  const walking = activity === 'walk';
  return (
    <g
      ref={bodyRef}
      className={`${styles.actor} ${walking ? styles.moving : ''}`}
      style={{ transform: `translate(${x}px, 104px)` }}
      role="button"
      tabIndex={0}
      aria-label={`Trúc đang ${ACTIVITY_NAMES[activity].toLowerCase()}. Chạm để chơi với Trúc`}
      onClick={onTap}
      onKeyDown={key}
    >
      {/* key đổi theo lần chạm để hiệu ứng chạy lại */}
      <g key={taps} className={reaction ? styles[reaction.move] : undefined}>
        <g transform={flip ? `translate(${TRUC.size} 0) scale(-1 1)` : undefined}>
          <Mascot
            mood={reaction ? 'vui' : mood}
            pose={activity === 'stand' ? undefined : activity}
            size={TRUC.size}
            decorative
          />
        </g>
        {activity === 'sleep' && (
          <g className={styles.snore} aria-hidden="true">
            <text x="82" y="22" fontSize="12">z</text>
            <text x="92" y="12" fontSize="16">Z</text>
          </g>
        )}
      </g>
      <rect width={TRUC.size} height={TRUC.size} fill="transparent" />
    </g>
  );
}

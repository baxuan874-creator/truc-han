// Một khóm trúc trong ô 60×100, gốc ở đáy. Dáng theo giai đoạn, màu theo sức sống.
import type { SVGProps } from 'react';
import type { Health, Stage } from '../../core/garden/garden';

const COLORS: Record<Health, { stem: string; leaf: string }> = {
  green: { stem: '#2F8F4E', leaf: '#46B05F' },
  thirsty: { stem: '#7E9440', leaf: '#A9BC55' },
  dry: { stem: '#A8843A', leaf: '#CFA648' },
};

/** Thân của từng giai đoạn: [vị trí ngang, chiều cao]. */
const STEMS: Record<Stage, [number, number][]> = {
  0: [],
  1: [[30, 22]],
  2: [
    [24, 44],
    [37, 32],
  ],
  3: [
    [18, 60],
    [31, 80],
    [43, 52],
  ],
  4: [
    [18, 62],
    [31, 82],
    [43, 54],
  ],
};

type Props = SVGProps<SVGSVGElement> & { stage: Stage; health: Health };

export function Bamboo({ stage, health, ...rest }: Props) {
  const { stem, leaf } = COLORS[health];
  const droop = health === 'dry' ? 30 : health === 'thirsty' ? 12 : -18;
  return (
    <svg viewBox="0 0 60 100" aria-hidden="true" {...rest}>
      <ellipse cx="30" cy="94" rx="24" ry="5" fill="#8A6A45" />
      {stage === 0 && <circle cx="30" cy="91" r="3" fill="#5E4630" />}
      {STEMS[stage].map(([x, height], index) => {
        const top = 94 - height;
        const side = index % 2 === 0 ? -1 : 1;
        return (
          <g key={x}>
            <path d={`M${x} 94 V${top}`} stroke={stem} strokeWidth="5" strokeLinecap="round" />
            {/* Đốt trúc */}
            {Array.from({ length: Math.floor((height - 4) / 18) }, (_, i) => (
              <path
                key={i}
                d={`M${x - 3.5} ${94 - 18 * (i + 1)} h7`}
                stroke="#fff"
                strokeOpacity="0.6"
                strokeWidth="1.5"
              />
            ))}
            {[
              [top + 2, side],
              [top + 3, -side],
              ...(height > 40 ? [[top + 24, side]] : []),
            ].map(([y = 0, dir = 1], i) => (
              <path
                key={i}
                d="M0 0 Q8 -7 18 0 Q8 4 0 0 Z"
                fill={leaf}
                transform={`translate(${x} ${y}) scale(${dir} 1) rotate(${droop})`}
              />
            ))}
          </g>
        );
      })}
      {stage === 4 &&
        [
          [14, 30],
          [36, 10],
          [48, 38],
        ].map(([x = 0, y = 0]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            {[0, 72, 144, 216, 288].map((angle) => (
              <circle key={angle} cy="-3.5" r="3" fill="#FF9DB5" transform={`rotate(${angle})`} />
            ))}
            <circle r="2.2" fill="#FFC531" />
          </g>
        ))}
    </svg>
  );
}

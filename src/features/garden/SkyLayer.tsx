// Trời, mặt trời, trăng, sao, mây.
import type { DayTime } from '../../core/garden/sky';
import { SKIES } from './palette';

const STARS = [30, 74, 126, 168, 214, 262, 292, 346];

type Props = { time: DayTime; width: number; fullMoon: boolean };

export function SkyLayer({ time, width, fullMoon }: Props) {
  const [top, bottom] = SKIES[time];
  const night = time === 'evening';
  return (
    <g>
      <defs>
        <linearGradient id="garden-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={top} />
          <stop offset="0.7" stopColor={bottom} />
        </linearGradient>
      </defs>
      <rect width={width} height="220" fill="url(#garden-sky)" />
      {night &&
        Array.from({ length: Math.ceil(width / 360) }, (_, page) =>
          STARS.map((x, i) => (
            <circle
              key={`${page}-${x}`}
              cx={page * 360 + x}
              cy={12 + ((i * 29) % 70)}
              r={i % 3 === 0 ? 1.8 : 1.1}
              fill="#FFF6C8"
            />
          )),
        )}
      {time === 'morning' && <circle cx="56" cy="76" r="20" fill="#FFD36B" />}
      {time === 'afternoon' && <circle cx="66" cy="34" r="18" fill="#FFC531" />}
      {/* Trăng tròn là cảnh vật mở bằng XP; chưa mở thì tối chỉ có trăng khuyết. */}
      {fullMoon ? (
        <g opacity={night ? 1 : 0.65}>
          <circle cx="310" cy="34" r="22" fill="#FFE49A" />
          <circle cx="303" cy="28" r="5" fill="#F2CF6B" />
          <circle cx="318" cy="42" r="3.5" fill="#F2CF6B" />
        </g>
      ) : (
        night && <path d="M310 18 A17 17 0 1 0 326 43 A14 14 0 0 1 310 18 Z" fill="#FFE49A" />
      )}
      {!night &&
        Array.from({ length: Math.ceil(width / 200) }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i * 200 + 130} ${30 + (i % 2) * 18})`}
            d="M0 14 Q2 4 14 7 Q22 -4 34 6 Q48 4 48 14 Z"
            fill="#fff"
            opacity="0.85"
          />
        ))}
    </g>
  );
}

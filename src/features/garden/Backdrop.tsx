// Phông nền riêng của từng khu, lặp theo bề ngang cảnh.
import type { AreaId } from '../../core/garden/areas';
import type { Season } from '../../core/garden/sky';
import { LAND } from './palette';

const TILE = 360;

function Far({ area, season }: { area: AreaId; season: Season }) {
  const { far } = LAND[season];
  const snowy = season === 'winter';
  if (area === 'mountain') {
    return (
      <g>
        <path d="M-10 150 L60 44 L112 112 L176 28 L262 124 L310 70 L370 150 Z" fill="#7C93A8" />
        <path d="M45 67 L60 44 L75 64 L62 60 Z M157 54 L176 28 L198 54 L178 48 Z" fill="#fff" />
        <path d="M0 140 Q90 116 180 136 T360 140 V220 H0 Z" fill={far} />
        <g fill="#fff" opacity="0.8">
          <ellipse cx="70" cy="108" rx="58" ry="9" />
          <ellipse cx="255" cy="96" rx="66" ry="10" />
          <ellipse cx="190" cy="122" rx="44" ry="7" />
        </g>
      </g>
    );
  }
  if (area === 'town') {
    return (
      <g>
        {[8, 98, 188, 278].map((x, i) => {
          const y = 80 + (i % 2) * 16;
          return (
            <g key={x} transform={`translate(${x} ${y})`}>
              <path d="M6 22 H68 V80 H6 Z" fill={i % 2 === 0 ? '#E8D2AE' : '#D9B98E'} />
              <path d="M-6 26 Q8 22 12 6 H62 Q66 22 80 26 Z" fill="#4F5D66" />
              {snowy && <path d="M12 6 H62 L64 12 H10 Z" fill="#fff" />}
              <path d="M30 80 V52 H44 V80 Z" fill="#8E2F22" />
              <path d="M13 38 H24 V50 H13 Z M50 38 H61 V50 H50 Z" fill="#8A5A33" />
            </g>
          );
        })}
        <path d="M0 158 H360 V220 H0 Z" fill={far} />
      </g>
    );
  }
  return (
    <g>
      <path d="M0 140 Q90 100 190 132 T360 140 V220 H0 Z" fill={far} />
      {area === 'forest' &&
        [14, 36, 92, 114, 232, 250, 322, 346].map((x, i) => (
          <g key={x} stroke={snowy ? '#8FAFA4' : '#4F9A5C'} opacity="0.55" strokeLinecap="round">
            <path d={`M${x} 140 V${52 + (i % 3) * 14}`} strokeWidth="4" />
            <path d={`M${x} ${66 + (i % 3) * 14} l12 -8 M${x} ${84 + (i % 2) * 10} l-12 -8`} strokeWidth="3" />
          </g>
        ))}
    </g>
  );
}

function Near({ area, season }: { area: AreaId; season: Season }) {
  const { near, bit } = LAND[season];
  if (area === 'lotus') {
    return (
      <g>
        <path d="M0 146 Q90 138 180 146 T360 146 V220 H0 Z" fill={season === 'winter' ? '#A9D3E0' : '#5FB4CF'} />
        {[
          [30, 192],
          [104, 210],
          [236, 200],
          [318, 188],
        ].map(([x = 0, y = 0], i) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <ellipse rx="22" ry="7" fill="#3E9B4F" />
            {season !== 'winter' && i % 2 === 0 && (
              <path d="M0 -1 Q-14 -8 -9 -16 Q-3 -12 0 -20 Q3 -12 9 -16 Q14 -8 0 -1 Z" fill="#FF8FB0" />
            )}
          </g>
        ))}
      </g>
    );
  }
  return (
    <g>
      <path d="M0 168 Q120 142 240 166 T360 168 V220 H0 Z" fill={area === 'town' ? '#B9B2A6' : near} />
      {area === 'town' ? (
        <path d="M20 190 h34 M90 208 h40 M180 184 h30 M250 205 h44 M312 186 h30" stroke="#948C80" strokeWidth="3" />
      ) : (
        [20, 62, 118, 196, 244, 300, 340].map((x, i) => (
          <circle key={x} cx={x} cy={188 + ((i * 11) % 26)} r="2.8" fill={bit} />
        ))
      )}
    </g>
  );
}

type Props = { area: AreaId; season: Season; width: number };

export function Backdrop({ area, season, width }: Props) {
  const tiles = Array.from({ length: Math.ceil(width / TILE) }, (_, i) => i * TILE);
  return (
    <g>
      {tiles.map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Far area={area} season={season} />
          <Near area={area} season={season} />
        </g>
      ))}
    </g>
  );
}

// Cảnh vườn: trời, đồi, cảnh vật đã mở, vài khóm trúc và Trúc.
import type { Plant, SceneryId } from '../../core/garden/garden';
import type { Mood } from '../../core/mascot/mood';
import { Mascot } from '../mascot/Mascot';
import { Bamboo } from './Bamboo';
import styles from './garden.module.css';

/** Chỗ cắm khóm trúc trong cảnh: [x, y]. */
const SPOTS: [number, number][] = [
  [4, 78],
  [300, 82],
  [48, 66],
  [258, 68],
];

type Props = { plants: Plant[]; scenery: SceneryId[]; mood: Mood };

export function GardenScene({ plants, scenery, mood }: Props) {
  const has = (id: SceneryId) => scenery.includes(id);
  // Cảnh chỉ đủ chỗ cho vài cây mới trồng nhất; đủ mọi cây ở danh sách bên dưới.
  const shown = plants.filter((p) => p.stage > 0).slice(-SPOTS.length);
  return (
    <svg
      viewBox="0 0 360 220"
      className={styles.scene}
      role="img"
      aria-label={`Vườn trúc: ${shown.length === 0 ? 'chưa có cây' : 'có trúc'} và Trúc`}
    >
      <rect width="360" height="220" className={styles.sky} />
      {has('moon') && (
        <g>
          <circle cx="310" cy="34" r="22" fill="#FFE49A" />
          <circle cx="303" cy="28" r="5" fill="#F2CF6B" />
          <circle cx="318" cy="42" r="3.5" fill="#F2CF6B" />
        </g>
      )}
      <path d="M0 140 Q90 100 190 132 T360 122 V220 H0 Z" fill="#8CC97E" />
      <path d="M0 168 Q120 142 240 166 T360 160 V220 H0 Z" fill="#6DB367" />
      {has('pavilion') && (
        <g transform="translate(108 64)">
          <path d="M-6 30 Q30 22 36 2 Q42 22 78 30 Z" fill="#B8402E" />
          <path d="M4 30 H68 V36 H4 Z" fill="#8E2F22" />
          <path d="M10 36 V80 M62 36 V80 M26 36 V74 M46 36 V74" stroke="#8E2F22" strokeWidth="5" />
          <circle cx="36" cy="3" r="4" fill="#E5A100" />
        </g>
      )}
      {shown.map((plant, index) => {
        const [x, y] = SPOTS[index] ?? [0, 0];
        return (
          <Bamboo
            key={plant.unitId}
            stage={plant.stage}
            health={plant.health}
            x={x}
            y={y}
            width="56"
            height="94"
          />
        );
      })}
      {has('pond') && (
        <g>
          <ellipse cx="270" cy="192" rx="62" ry="20" fill="#6EC3DD" />
          <ellipse cx="248" cy="190" rx="14" ry="5" fill="#3E9B4F" />
          <ellipse cx="290" cy="198" rx="11" ry="4" fill="#3E9B4F" />
          <path d="M248 188 Q238 178 248 174 Q258 178 248 188 Z" fill="#FF9DB5" />
        </g>
      )}
      {has('bridge') && (
        <g stroke="#8A5A33" strokeLinecap="round" fill="none">
          <path d="M226 188 Q270 154 316 188" strokeWidth="9" />
          <path d="M228 174 Q270 138 314 174" strokeWidth="3" />
          <path d="M232 172 V186 M251 160 V173 M270 156 V169 M290 160 V173 M310 172 V186" strokeWidth="3" />
        </g>
      )}
      {has('stone') && (
        <g>
          <path d="M44 200 Q46 176 68 178 Q90 180 92 200 Z" fill="#98A3A6" />
          <path d="M80 202 Q84 190 96 192 Q108 194 108 202 Z" fill="#7F8B8F" />
        </g>
      )}
      <Mascot mood={mood} size={104} x={128} y={104} decorative />
      {has('lantern') &&
        [96, 258].map((x) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <path d="M0 0 V26" stroke="#8E2F22" strokeWidth="2" />
            <ellipse cy="40" rx="14" ry="15" fill="#E0433A" />
            <path d="M-8 26 H8 M-8 55 H8" stroke="#E5A100" strokeWidth="4" strokeLinecap="round" />
            <path d="M0 57 V68" stroke="#E5A100" strokeWidth="3" />
          </g>
        ))}
    </svg>
  );
}

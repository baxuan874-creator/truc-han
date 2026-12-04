// Hình đồ trang trí đổi bằng lá trúc, vẽ riêng cho app. Tọa độ theo màn đầu của cảnh.
import type { ReactNode } from 'react';
import type { DecorId } from '../../core/shop/items';

const flower = (x: number, y: number, color: string) => (
  <g key={x} transform={`translate(${x} ${y})`}>
    <path d="M0 0 V10" stroke="#2F8F4E" strokeWidth="2" />
    {[0, 72, 144, 216, 288].map((angle) => (
      <circle key={angle} cy="-4" r="3.4" fill={color} transform={`rotate(${angle})`} />
    ))}
    <circle r="2.4" fill="#FFE27A" />
  </g>
);

const mushroom = (x: number, y: number, size: number) => (
  <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-4 0 H4 L3 10 H-3 Z" fill="#FFF1DE" />
    <path d="M-11 1 Q0 -17 11 1 Z" fill="#D9483B" />
    <circle cx="-4" cy="-4" r="2" fill="#fff" />
    <circle cx="4" cy="-3" r="1.6" fill="#fff" />
  </g>
);

const ART: Record<DecorId, ReactNode> = {
  'd-flowers': (
    <g>
      {flower(120, 202, '#FF8FB1')}
      {flower(134, 207, '#B98CF0')}
      {flower(148, 201, '#FFAB4D')}
    </g>
  ),
  'd-mushrooms': (
    <g>
      {mushroom(20, 204, 1)}
      {mushroom(36, 208, 0.75)}
    </g>
  ),
  'd-fence': (
    <g stroke="#B98A4C" strokeWidth="4" strokeLinecap="round">
      {Array.from({ length: 19 }, (_, i) => (
        <path key={i} d={`M${6 + i * 19.3} 146 V168`} />
      ))}
      <path d="M2 152 H358 M2 161 H358" strokeWidth="2.5" />
    </g>
  ),
  'd-kite': (
    <g>
      <path d="M206 44 Q196 80 214 104" fill="none" stroke="#5B6B70" strokeWidth="1" />
      <path d="M206 12 L220 28 L206 46 L192 28 Z" fill="#E0433A" stroke="#7A241E" strokeWidth="1.5" />
      <path d="M206 12 V46 M192 28 H220" stroke="#FFD84D" strokeWidth="1.5" />
      <path d="M206 46 q-10 6 -4 13 q7 6 -2 13" fill="none" stroke="#E5A100" strokeWidth="2" />
    </g>
  ),
  'd-tea': (
    <g>
      <ellipse cx="190" cy="197" rx="22" ry="6" fill="#8A5A33" />
      <path d="M176 200 V212 M204 200 V212" stroke="#6C4426" strokeWidth="4" strokeLinecap="round" />
      <path d="M180 193 Q180 181 190 181 Q200 181 200 193 Z" fill="#4A8F86" />
      <path d="M199 187 L207 182 M181 186 Q173 187 179 192" fill="none" stroke="#4A8F86" strokeWidth="2.5" />
      <path d="M204 191 H212 L210 197 H206 Z" fill="#F4F1E8" />
    </g>
  ),
  'd-lamp': (
    <g transform="translate(116 150)">
      <circle cy="14" r="17" fill="#FFD36B" opacity="0.3" />
      <path d="M-14 7 L0 -3 L14 7 Z" fill="#7F8B8F" />
      <rect x="-8" y="7" width="16" height="14" fill="#98A3A6" />
      <rect x="-4" y="10" width="8" height="8" fill="#FFE49A" />
      <path d="M-4 21 H4 L6 42 H-6 Z" fill="#98A3A6" />
      <rect x="-11" y="41" width="22" height="5" rx="2" fill="#7F8B8F" />
    </g>
  ),
  'd-windmill': (
    <g transform="translate(232 112)">
      <path d="M0 0 V58" stroke="#8A5A33" strokeWidth="3.5" strokeLinecap="round" />
      {['#E0433A', '#FFC531', '#3FA7D6', '#59B36A'].map((color, i) => (
        <path key={color} d="M0 0 L2 -20 Q16 -16 12 -6 Z" fill={color} transform={`rotate(${i * 90})`} />
      ))}
      <circle r="3" fill="#4A261A" />
    </g>
  ),
  'd-rainbow': (
    <g fill="none" strokeWidth="6" opacity="0.45">
      {['#E0433A', '#FF9F43', '#FFD84D', '#59B36A', '#3FA7D6', '#8E6CD0'].map((color, i) => (
        <path key={color} d={`M${52 + i * 6} 150 A${128 - i * 6} ${128 - i * 6} 0 0 1 ${308 - i * 6} 150`} stroke={color} />
      ))}
    </g>
  ),
};

/** Khung cắt để xem riêng từng món ở cửa hàng. */
export const DECOR_BOX: Record<DecorId, string> = {
  'd-flowers': '108 188 52 28',
  'd-mushrooms': '4 182 46 38',
  'd-fence': '0 134 76 44',
  'd-kite': '178 6 56 100',
  'd-tea': '164 174 52 42',
  'd-lamp': '96 142 40 58',
  'd-windmill': '206 86 52 88',
  'd-rainbow': '44 14 272 140',
};

/** Nằm sau cây; các món còn lại nằm trước cây. */
const BACK: readonly DecorId[] = ['d-rainbow', 'd-fence', 'd-kite', 'd-windmill'];

export const decorArt = (id: DecorId): ReactNode => ART[id];

export function ShopDecor({ placed, layer }: { placed: readonly DecorId[]; layer: 'back' | 'front' }) {
  // Xếp theo thứ tự cố định: món to vẽ trước.
  const order = (Object.keys(DECOR_BOX) as DecorId[]).reverse();
  return (
    <g aria-hidden="true">
      {order
        .filter((id) => placed.includes(id) && BACK.includes(id) === (layer === 'back'))
        .map((id) => (
          <g key={id}>{ART[id]}</g>
        ))}
    </g>
  );
}

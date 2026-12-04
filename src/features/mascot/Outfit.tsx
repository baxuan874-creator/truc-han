// Đồ mặc của Trúc, vẽ trên khung 120×120 của Mascot.
import type { WearId } from '../../core/shop/items';

const LINE = '#2A150E';

/** Đổi màu khăn; không có trong bảng thì giữ khăn ngọc bích. */
export const SCARF_COLORS: Partial<Record<WearId, string>> = {
  'w-scarf-red': '#D9363E',
  'w-scarf-pink': '#F277A4',
};

export function NeckExtra({ id }: { id: WearId | undefined }) {
  if (id !== 'w-bell') return null;
  return (
    <g>
      <circle cx="56" cy="90" r="7" fill="#FFC531" stroke="#9A6B00" strokeWidth="1.5" />
      <path d="M50 90 H62 M56 91 V96" stroke="#9A6B00" strokeWidth="1.5" />
    </g>
  );
}

export function FaceWear({ id }: { id: WearId | undefined }) {
  if (id === 'w-glasses') {
    return (
      <g fill="none" stroke="#2F4A8C" strokeWidth="2.5">
        <circle cx="47" cy="46" r="10" />
        <circle cx="73" cy="46" r="10" />
        <path d="M57 45 Q60 42 63 45 M37 44 L27 40 M83 44 L93 40" />
      </g>
    );
  }
  if (id !== 'w-shades') return null;
  return (
    <g stroke={LINE} strokeWidth="2.5">
      <path d="M36 40 H57 Q57 55 46 55 Q36 55 36 40 Z M63 40 H84 Q84 55 74 55 Q63 55 63 40 Z" fill="#1B2330" />
      <path d="M57 42 H63 M36 41 L26 38 M84 41 L94 38" fill="none" />
      <path d="M41 44 L45 44 M68 44 L72 44" stroke="#fff" />
    </g>
  );
}

export function HeadWear({ id }: { id: WearId | undefined }) {
  switch (id) {
    case 'w-bow':
      return (
        <g fill="#F2547D" stroke="#9E2348" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M82 22 L68 13 Q64 24 70 31 Z M82 22 L97 15 Q100 27 93 32 Z" />
          <circle cx="82" cy="22" r="5" />
        </g>
      );
    case 'w-beanie':
      return (
        <g stroke="#1D5E8C" strokeWidth="1.5">
          <path d="M31 29 Q32 3 60 3 Q88 3 89 29 Q60 20 31 29 Z" fill="#3FA7D6" />
          <path d="M31 29 Q60 20 89 29 L88 35 Q60 27 32 35 Z" fill="#F4F1E8" />
          <circle cx="60" cy="1" r="7" fill="#F4F1E8" />
        </g>
      );
    case 'w-wreath':
      return (
        <g>
          <path d="M32 29 Q60 12 88 29" fill="none" stroke="#2F8F4E" strokeWidth="5" strokeLinecap="round" />
          {[
            [35, 27, '#FF8FB1'],
            [47, 21, '#FFD84D'],
            [60, 19, '#FFFFFF'],
            [73, 21, '#B98CF0'],
            [85, 27, '#FF8FB1'],
          ].map(([x, y, color]) => (
            <g key={x}>
              <circle cx={x} cy={y} r="6" fill={String(color)} />
              <circle cx={x} cy={y} r="2" fill="#E5A100" />
            </g>
          ))}
        </g>
      );
    case 'w-nonla':
      return (
        <g stroke="#9C7B3A" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M14 31 L60 -8 L106 31 Q60 42 14 31 Z" fill="#EBD494" />
          <path d="M31 17 Q60 24 89 17 M45 5 Q60 9 75 5" fill="none" />
        </g>
      );
    case 'w-crown':
      return (
        <g stroke="#9A6B00" strokeWidth="1.5" strokeLinejoin="round">
          <path d="M39 25 L36 0 L49 12 L60 -5 L71 12 L84 0 L81 25 Q60 18 39 25 Z" fill="#FFC531" />
          <circle cx="60" cy="14" r="3.5" fill="#E0433A" />
          <circle cx="47" cy="17" r="2.5" fill="#3FA7D6" />
          <circle cx="73" cy="17" r="2.5" fill="#3FA7D6" />
        </g>
      );
    default:
      return null;
  }
}

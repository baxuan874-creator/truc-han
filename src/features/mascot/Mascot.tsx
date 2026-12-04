// Trúc: bé gấu trúc đỏ vẽ riêng cho app (docs/02). Màu cố định, hợp cả nền sáng và tối.
import { useContext, type SVGProps } from 'react';
import type { Mood } from '../../core/mascot/mood';
import type { Outfit } from '../../core/shop/items';
import styles from './mascot.module.css';
import { FaceWear, HeadWear, NeckExtra, SCARF_COLORS } from './Outfit';
import { OutfitContext } from './outfitContext';

const FUR = '#C9582B';
const DARK = '#4A261A';
const CREAM = '#FFF1DE';
const SCARF = '#14A08F';
const LINE = '#2A150E';

/** Đầu mút hai tay theo từng vẻ: [trái, phải], vai ở (42,76) và (78,76). */
const ARMS: Record<Mood, [string, string]> = {
  chao: ['M43 76 Q34 84 38 94', 'M77 76 Q96 74 99 56'],
  vui: ['M43 76 Q26 72 22 58', 'M77 76 Q94 72 98 58'],
  buon: ['M44 76 Q40 90 50 98', 'M76 76 Q80 90 70 98'],
  'co-vu': ['M43 76 Q14 74 13 48', 'M77 76 Q106 74 107 48'],
};

const LABELS: Record<Mood, string> = {
  chao: 'Trúc vẫy tay chào',
  vui: 'Trúc đang vui',
  buon: 'Trúc hơi buồn',
  'co-vu': 'Trúc cổ vũ bạn',
};

/** Dáng riêng trong vườn. */
export type Pose = 'walk' | 'eat' | 'sleep';

const EATING: [string, string] = ['M44 78 Q30 84 44 76', 'M76 78 Q90 82 76 70'];

function Eyes({ mood, closed }: { mood: Mood; closed: boolean }) {
  if (closed) {
    return (
      <path
        d="M42 46 Q47 50 52 46 M68 46 Q73 50 78 46"
        fill="none"
        stroke={LINE}
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  }
  if (mood === 'vui') {
    return (
      <path
        d="M42 47 Q47 40 52 47 M68 47 Q73 40 78 47"
        fill="none"
        stroke={LINE}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
    );
  }
  return (
    <>
      <circle cx="47" cy="46" r="4.5" fill={LINE} />
      <circle cx="73" cy="46" r="4.5" fill={LINE} />
      <circle cx="48.5" cy="44.5" r="1.5" fill="#fff" />
      <circle cx="74.5" cy="44.5" r="1.5" fill="#fff" />
      {mood === 'buon' && (
        <path
          d="M41 40 L51 36 M79 40 L69 36"
          stroke={LINE}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}
    </>
  );
}

function Mouth({ mood }: { mood: Mood }) {
  if (mood === 'vui' || mood === 'co-vu') {
    return (
      <path d="M52 61 Q60 74 68 61 Z" fill="#8E2F2F" stroke={LINE} strokeWidth="2" />
    );
  }
  const d = mood === 'buon' ? 'M53 66 Q60 60 67 66' : 'M52 62 Q56 67 60 62 Q64 67 68 62';
  return <path d={d} fill="none" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />;
}

type Props = SVGProps<SVGSVGElement> & {
  mood: Mood;
  pose?: Pose;
  size?: number;
  /** Chỉ để trang trí (bên cạnh đã có chữ). */
  decorative?: boolean;
  /** Mặc thử; bỏ trống thì mặc đồ đang chọn trong tủ. */
  outfit?: Outfit;
};

export function Mascot(props: Props) {
  const { mood, pose, size = 96, decorative = false, outfit, className, ...rest } = props;
  const chosen = useContext(OutfitContext);
  const wear = outfit ?? chosen;
  const scarf = (wear.neck && SCARF_COLORS[wear.neck]) || SCARF;
  // Ngủ, ăn, đi thì tạm bỏ động tác của vẻ mặt.
  const asleep = pose === 'sleep';
  const face: Mood = pose ? (asleep || mood !== 'buon' ? 'chao' : 'buon') : mood;
  const droop = face === 'buon' || asleep;
  const arms = pose === 'eat' ? EATING : ARMS[asleep ? 'buon' : pose === 'walk' ? 'chao' : mood];
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`${styles.mascot} ${styles[pose ?? mood] ?? ''} ${className ?? ''}`}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : LABELS[mood]}
      aria-hidden={decorative || undefined}
      {...rest}
    >
      <ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity="0.12" />
      {/* Đuôi khoang */}
      <g fill="none" strokeLinecap="round">
        <path d="M74 98 Q108 106 108 76" stroke={FUR} strokeWidth="18" />
        <path
          d="M74 98 Q108 106 108 76"
          stroke="#F0A35E"
          strokeWidth="18"
          strokeDasharray="0 14 6 14 6 14 6 40"
          strokeLinecap="butt"
        />
      </g>
      {/* Thân, chân */}
      <ellipse cx="60" cy="88" rx="23" ry="22" fill={FUR} />
      <ellipse cx="60" cy="93" rx="13" ry="14" fill={DARK} />
      <ellipse className={styles.foot} cx="46" cy="107" rx="11" ry="7" fill={DARK} />
      <ellipse className={styles.foot} cx="74" cy="107" rx="11" ry="7" fill={DARK} />
      {/* Tai */}
      <g transform={droop ? 'rotate(-16 36 34)' : undefined}>
        <path d="M24 40 Q18 8 29 8 Q42 12 50 22 Z" fill={FUR} />
        <path d="M28 32 Q24 15 30 15 Q37 18 42 23 Z" fill={CREAM} />
      </g>
      <g transform={droop ? 'rotate(16 84 34)' : undefined}>
        <path d="M96 40 Q102 8 91 8 Q78 12 70 22 Z" fill={FUR} />
        <path d="M92 32 Q96 15 90 15 Q83 18 78 23 Z" fill={CREAM} />
      </g>
      {/* Đầu và mảng lông mặt */}
      <path
        d="M60 17 C86 17 99 35 99 50 C103 58 99 64 94 65 C86 76 74 80 60 80 C46 80 34 76 26 65 C21 64 17 58 21 50 C21 35 34 17 60 17 Z"
        fill={FUR}
      />
      <ellipse cx="43" cy="33" rx="8" ry="4.5" fill={CREAM} transform="rotate(-18 43 33)" />
      <ellipse cx="77" cy="33" rx="8" ry="4.5" fill={CREAM} transform="rotate(18 77 33)" />
      <path d="M23 52 Q33 48 38 60 Q40 70 33 70 Q25 64 23 52 Z" fill={CREAM} />
      <path d="M97 52 Q87 48 82 60 Q80 70 87 70 Q95 64 97 52 Z" fill={CREAM} />
      <ellipse cx="60" cy="63" rx="19" ry="14" fill={CREAM} />
      <Eyes mood={face} closed={asleep} />
      <FaceWear id={wear.face} />
      <path d="M54 54 Q60 50 66 54 Q64 59 60 60 Q56 59 54 54 Z" fill={LINE} />
      <Mouth mood={face} />
      {face === 'buon' && <path d="M80 52 Q85 60 80 62 Q75 60 80 52 Z" fill="#7CC6F2" />}
      {/* Khăn ngọc bích có lá trúc */}
      <path d="M40 76 Q60 88 80 76 L78 83 Q60 94 42 83 Z" fill={scarf} />
      <path d="M66 85 Q76 89 77 99 Q67 96 66 85 Z" fill={scarf} />
      <NeckExtra id={wear.neck} />
      <HeadWear id={wear.head} />
      {/* Cổ vũ: hai ngôi sao trên tay */}
      {mood === 'co-vu' && !pose &&
        [13, 107].map((x) => (
          <path
            key={x}
            d="M0 -11 L3 -3.5 L11 -3 L5 2 L7 10 L0 5.5 L-7 10 L-5 2 L-11 -3 L-3 -3.5 Z"
            fill="#FFC531"
            stroke="#B97F00"
            strokeWidth="1.5"
            strokeLinejoin="round"
            transform={`translate(${x} 34)`}
          />
        ))}
      {/* Ăn: ôm một đốt trúc đưa lên miệng */}
      {pose === 'eat' && (
        <g className={styles.food}>
          <path d="M32 82 L88 64" stroke="#46B05F" strokeWidth="7" strokeLinecap="round" />
          <path d="M50 73 l3 8 M68 67 l3 8" stroke="#2F8F4E" strokeWidth="2" />
          <path d="M87 64 Q96 50 106 56 Q98 66 87 64 Z" fill="#46B05F" />
        </g>
      )}
      {/* Tay */}
      <g fill="none" stroke={DARK} strokeWidth="10" strokeLinecap="round">
        <path d={arms[0]} />
        <path className={mood === 'chao' && !pose ? styles.wave : undefined} d={arms[1]} />
      </g>
    </svg>
  );
}

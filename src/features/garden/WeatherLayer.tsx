// Mưa, tuyết, hoa rơi, lá rơi, đom đóm. Máy bật giảm chuyển động thì đứng yên.
import type { CSSProperties } from 'react';
import type { Weather } from '../../core/garden/sky';
import styles from './scene.module.css';

/** Số hạt trên một màn hình. */
const COUNT: Record<Exclude<Weather, 'clear'>, number> = {
  rain: 36,
  snow: 30,
  petals: 16,
  leaves: 14,
  fireflies: 12,
};

function Particle({ weather, index }: { weather: Exclude<Weather, 'clear'>; index: number }) {
  if (weather === 'rain') return <path d="M0 0 l-3 11" stroke="#D6EEFF" strokeWidth="1.5" strokeLinecap="round" />;
  if (weather === 'snow') return <circle r={index % 3 === 0 ? 2.8 : 1.8} fill="#fff" />;
  if (weather === 'petals') return <path d="M0 0 Q5 -5 8 0 Q5 5 0 0 Z" fill="#FF9DB5" />;
  if (weather === 'leaves') {
    return <path d="M0 0 Q6 -5 13 0 Q6 4 0 0 Z" fill={index % 2 === 0 ? '#E0782F' : '#C9A12F'} />;
  }
  return (
    <>
      <circle r="6" fill="#F4FF8A" opacity="0.28" />
      <circle r="2" fill="#F9FFB0" />
    </>
  );
}

export function WeatherLayer({ weather, width }: { weather: Weather; width: number }) {
  if (weather === 'clear') return null;
  const total = Math.round((COUNT[weather] * width) / 360);
  const flying = weather === 'fireflies';
  return (
    <g aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        // Rải hạt cố định theo số thứ tự để mỗi lần vẽ lại không nhảy chỗ.
        const x = ((i * 0.618034) % 1) * width;
        const share = (i * 0.754877) % 1;
        const y = flying ? 70 + share * 130 : share * 205;
        const seconds = flying ? 3 + (i % 4) : weather === 'rain' ? 0.8 + (i % 3) * 0.15 : 5 + (i % 5);
        const style: CSSProperties = {
          animationDuration: `${seconds}s`,
          animationDelay: `${-share * seconds}s`,
        };
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            {/* Hạt rơi bắt đầu trên đỉnh cảnh: lùi lên y rồi để CSS kéo xuống. */}
            <g
              className={flying ? styles.fly : weather === 'rain' ? styles.rain : styles.fall}
              style={{ ...style, '--top': `${-y - 12}px`, '--end': `${232 - y}px` } as CSSProperties}
            >
              <Particle weather={weather} index={i} />
            </g>
          </g>
        );
      })}
    </g>
  );
}

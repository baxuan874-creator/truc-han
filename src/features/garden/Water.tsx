// Giọt nước rơi xuống cây được tưới hôm nay. Máy bật giảm chuyển động thì đứng yên.
import styles from './scene.module.css';

export function Water({ x, y }: { x: number; y: number }) {
  return (
    <g aria-hidden="true" transform={`translate(${x} ${y})`}>
      {[
        [12, 6],
        [28, -4],
        [44, 10],
      ].map(([dx = 0, dy = 0], index) => (
        <g key={dx} transform={`translate(${dx} ${dy})`}>
          <path
            className={styles.water}
            style={{ animationDelay: `${index * 0.35}s` }}
            d="M0 -6 Q5 1 5 3.5 A5 5 0 0 1 -5 3.5 Q-5 1 0 -6 Z"
            fill="#4FC3F7"
            stroke="#fff"
            strokeWidth="1"
          />
        </g>
      ))}
    </g>
  );
}

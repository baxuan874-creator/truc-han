// Cảnh một khu vườn: trời, phông nền, mọi cây của khu, cảnh vật, thời tiết và Trúc.
import { AREAS, type AreaId } from '../../core/garden/areas';
import type { Plant, SceneryId } from '../../core/garden/garden';
import { sceneWidth, spotOf, VIEW } from '../../core/garden/layout';
import { SEASON_NAMES, TIME_NAMES, WEATHER_NAMES, type Sky } from '../../core/garden/sky';
import type { Mood } from '../../core/mascot/mood';
import { Mascot } from '../mascot/Mascot';
import { Backdrop } from './Backdrop';
import { Bamboo } from './Bamboo';
import { GroundDecor, Lanterns, Pavilion } from './Decor';
import styles from './scene.module.css';
import { SkyLayer } from './SkyLayer';
import { WeatherLayer } from './WeatherLayer';

type Props = { area: AreaId; plants: Plant[]; scenery: SceneryId[]; mood: Mood; sky: Sky };

export function GardenScene({ area, plants, scenery, mood, sky }: Props) {
  const home = area === 'forest';
  const has = (id: SceneryId) => scenery.includes(id);
  const shown = plants.filter((p) => p.stage > 0);
  const width = sceneWidth(shown.length);
  const night = sky.time === 'evening';
  const name = AREAS.find((item) => item.id === area)?.name ?? '';
  const label = `${name}: ${shown.length} cây trúc, ${TIME_NAMES[sky.time].toLowerCase()} mùa ${SEASON_NAMES[sky.season].toLowerCase()}, ${WEATHER_NAMES[sky.weather].toLowerCase()}`;
  return (
    <>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Cảnh vườn, vuốt ngang">
        <svg
          viewBox={`0 0 ${width} 220`}
          style={{ width: `${(width / VIEW) * 100}%` }}
          className={styles.scene}
          role="img"
          aria-label={label}
        >
          <SkyLayer time={sky.time} width={width} fullMoon={has('moon')} />
          <Backdrop area={area} season={sky.season} width={width} />
          {home && <Pavilion has={has} />}
          {shown.map((plant, index) => {
            const [x, y] = spotOf(index);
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
          {home && <GroundDecor has={has} />}
          {night && <rect width={width} height="220" fill="#0B1238" opacity="0.32" />}
          {shown.map((plant, index) => {
            const [x, y] = spotOf(index);
            return (
              <g key={plant.unitId} transform={`translate(${x + 28} ${y + 99})`}>
                <rect x="-14" y="-8" width="28" height="13" rx="6.5" fill="#FFFDF8" opacity="0.9" />
                <text y="2" textAnchor="middle" className={styles.tag}>
                  U{plant.number}
                </text>
              </g>
            );
          })}
          <Mascot mood={mood} size={104} x={128} y={104} decorative />
          {home && has('lantern') && <Lanterns glow={night} />}
          <WeatherLayer weather={sky.weather} width={width} />
        </svg>
      </div>
      {width > VIEW && <p className={styles.hint}>← Vuốt ngang để xem hết cây →</p>}
    </>
  );
}

// Cảnh một khu vườn: trời, phông nền, mọi cây của khu, cảnh vật, thời tiết và Trúc.
import { useEffect, useRef, useState } from 'react';
import { player } from '../../core/audio/player';
import type { Sentence } from '../../core/content/types';
import { AREAS, type AreaId } from '../../core/garden/areas';
import type { Plant, SceneryId } from '../../core/garden/garden';
import { sceneWidth, spotOf, VIEW } from '../../core/garden/layout';
import { SEASON_NAMES, TIME_NAMES, WEATHER_NAMES, type Sky } from '../../core/garden/sky';
import { sentenceAt, type Activity } from '../../core/garden/truc';
import type { Visitor } from '../../core/garden/visitors';
import type { Drops } from '../../core/garden/water';
import type { Mood } from '../../core/mascot/mood';
import type { Settings } from '../../core/settings/settings';
import type { DecorId } from '../../core/shop/items';
import { Backdrop } from './Backdrop';
import { Bamboo } from './Bamboo';
import { GroundDecor, Lanterns, Pavilion } from './Decor';
import styles from './scene.module.css';
import { ShopDecor } from './ShopDecor';
import { SkyLayer } from './SkyLayer';
import { TrucActor } from './TrucActor';
import { TrucSpeech } from './TrucSpeech';
import { useTruc } from './useTruc';
import { Visitors } from './Visitors';
import { Water } from './Water';
import { WeatherLayer } from './WeatherLayer';

type Props = {
  area: AreaId;
  plants: Plant[];
  scenery: SceneryId[];
  mood: Mood;
  sky: Sky;
  drops: Drops;
  sentences: Sentence[];
  settings: Settings;
  decor: readonly DecorId[];
  visitors: readonly Visitor[];
  activity?: Activity; // mục "Xem thử cảnh"
};

export function GardenScene(props: Props) {
  const { area, plants, scenery, mood, sky, drops, sentences, settings, activity } = props;
  const { decor, visitors } = props;
  const home = area === 'forest';
  const has = (id: SceneryId) => scenery.includes(id);
  const shown = plants.filter((p) => p.stage > 0);
  const width = sceneWidth(shown.length);
  const night = sky.time === 'evening';
  const name = AREAS.find((item) => item.id === area)?.name ?? '';
  const label = `${name}: ${shown.length} cây trúc, ${TIME_NAMES[sky.time].toLowerCase()} mùa ${SEASON_NAMES[sky.season].toLowerCase()}, ${WEATHER_NAMES[sky.weather].toLowerCase()}`;
  const scroller = useRef<HTMLDivElement>(null);
  const body = useRef<SVGGElement>(null);
  const truc = useTruc({ time: sky.time, width, scroller, body, forced: activity });
  const [offset] = useState(() => Math.floor(Math.random() * 1000));
  const sentence = sentenceAt(sentences, truc.taps - 1, offset);
  const [greeting, setGreeting] = useState<Visitor | null>(null);

  useEffect(() => () => player.stop(), []);

  const tap = () => {
    setGreeting(null);
    truc.tap();
    const next = sentenceAt(sentences, truc.taps, offset);
    // Đọc ngay trong lúc chạm để trình duyệt cho phát tiếng.
    if (next) player.speak(next.zh, 'normal', () => {});
  };

  return (
    <>
      <div ref={scroller} className={styles.scroll} tabIndex={0} role="region" aria-label="Cảnh vườn, vuốt ngang">
        <svg
          viewBox={`0 0 ${width} 220`}
          style={{ width: `${(width / VIEW) * 100}%` }}
          className={styles.scene}
          role="group"
          aria-label={label}
        >
          <SkyLayer time={sky.time} width={width} fullMoon={has('moon')} />
          <Backdrop area={area} season={sky.season} width={width} />
          {home && <ShopDecor placed={decor} layer="back" />}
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
          {home && <ShopDecor placed={decor} layer="front" />}
          {night && <rect width={width} height="220" fill="#0B1238" opacity="0.32" />}
          {shown.map((plant, index) => {
            const [x, y] = spotOf(index);
            const count = drops[plant.unitId] ?? 0;
            const half = count > 0 ? 25 : 14;
            return (
              <g key={plant.unitId} transform={`translate(${x + 28} ${y + 99})`}>
                <rect x={-half} y="-8" width={half * 2} height="13" rx="6.5" fill="#FFFDF8" opacity="0.9" />
                <text y="2" textAnchor="middle" className={styles.tag}>
                  U{plant.number}
                  {count > 0 && ` 💧${count}`}
                </text>
              </g>
            );
          })}
          {shown.map((plant, index) => {
            const [x, y] = spotOf(index);
            return drops[plant.unitId] ? <Water key={plant.unitId} x={x} y={y} /> : null;
          })}
          <TrucActor {...truc} mood={mood} bodyRef={body} onTap={tap} />
          <Visitors visitors={visitors} onTap={setGreeting} />
          {home && has('lantern') && <Lanterns glow={night} />}
          <WeatherLayer weather={sky.weather} width={width} />
        </svg>
      </div>
      {width > VIEW && <p className={styles.hint}>← Vuốt ngang để xem hết cây →</p>}
      {greeting ? (
        <p className={styles.hint} role="status">
          <strong>{greeting.name}:</strong> {greeting.say}
        </p>
      ) : truc.reaction ? (
        <TrucSpeech reaction={truc.reaction} sentence={sentence} settings={settings} />
      ) : (
        <p className={styles.hint}>Chạm vào Trúc để chơi cùng nhé.</p>
      )}
    </>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadGarden, type Garden } from '../../core/db/gardenRepo';
import { loadSettings } from '../../core/db/settingsRepo';
import { latestArea, plantsIn, type AreaId } from '../../core/garden/areas';
import { nextScenery, SCENERY, unlockedScenery } from '../../core/garden/garden';
import { SEASON_NAMES, skyOf, TIME_NAMES, WEATHER_NAMES } from '../../core/garden/sky';
import { totalDrops } from '../../core/garden/water';
import { VISITORS } from '../../core/garden/visitors';
import type { Settings } from '../../core/settings/settings';
import { Leaves, ShopNav } from '../shop/ShopNav';
import { AreaTabs } from './AreaTabs';
import styles from './garden.module.css';
import { GardenScene } from './GardenScene';
import { PlantCard } from './PlantCard';
import { SkyPreview, type Preview } from './SkyPreview';

/** Trang vườn trúc (`#/vuon`). */
export function GardenPage() {
  const [garden, setGarden] = useState<(Garden & { settings: Settings }) | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<AreaId | null>(null);
  const [preview, setPreview] = useState<Preview>({});

  useEffect(() => {
    document.title = 'Vườn trúc · Trúc Hán';
    window.scrollTo(0, 0);
    let active = true;
    Promise.all([loadGarden(db, UNITS, new Date()), loadSettings(db)])
      .then(([next, settings]) => active && setGarden({ ...next, settings }))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed) return <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p>;
  if (!garden) return <p role="status">Đang mở vườn…</p>;
  const { plants, totalXp, drops, sentences, settings, leaves, decor, visitors } = garden;
  const guests = preview.guests ? VISITORS : visitors;
  const watered = totalDrops(drops);
  const next = nextScenery(totalXp);
  const thirsty = plants.some((p) => p.health !== 'green');
  const area = preview.area ?? picked ?? latestArea(plants);
  const real = skyOf(new Date());
  const sky = {
    time: preview.time ?? real.time,
    season: preview.season ?? real.season,
    weather: preview.weather ?? real.weather,
  };

  return (
    <>
      <h1 className={pageStyles.title}>Vườn trúc</h1>
      <p className={pageStyles.intro}>
        Mỗi unit một cây. Học thì cây lớn; ôn đúng một thẻ là tưới một giọt nước, hết thẻ quá hạn
        thì cây xanh lại.
      </p>
      <AreaTabs
        plants={plants}
        current={area}
        onPick={(id) => {
          setPicked(id);
          setPreview({ ...preview, area: undefined });
        }}
      />
      <GardenScene
        key={area}
        area={area}
        sky={sky}
        plants={plantsIn(area, plants)}
        scenery={unlockedScenery(totalXp)}
        mood={thirsty ? 'buon' : 'chao'}
        drops={drops}
        sentences={sentences}
        settings={settings}
        decor={decor}
        visitors={guests}
        activity={preview.activity}
      />
      <p className={styles.message} role="status">
        {thirsty ? 'Có cây đang khát, ôn vài thẻ là xanh lại.' : 'Vườn đang ổn. '}
        {next && !thirsty && `Còn ${next.xp - totalXp} XP nữa mở ${next.name.toLowerCase()}.`}
      </p>

      <p className={styles.message}>
        {watered > 0
          ? `💧 Hôm nay bạn đã tưới ${watered} giọt nước.`
          : '💧 Hôm nay chưa tưới giọt nào.'}
      </p>
      <p className={pageStyles.intro}>
        {TIME_NAMES[sky.time]} mùa {SEASON_NAMES[sky.season].toLowerCase()} ·{' '}
        {WEATHER_NAMES[sky.weather]}
      </p>
      <p className={styles.message}>
        {visitors.length > 0
          ? `Hôm nay ghé vườn: ${visitors.map((v) => v.name.toLowerCase()).join(', ')}. Chạm để chào.`
          : 'Chưa có bạn nào ghé. Giữ chuỗi 2 ngày thì chim sẻ tới.'}
      </p>
      <SkyPreview preview={preview} onChange={setPreview} />

      <Leaves count={leaves} />
      <ShopNav current="/vuon" />

      <h2 className={styles.heading}>Cây của bạn</h2>
      <ul className={styles.grid}>
        {plants.map((plant) => (
          <PlantCard key={plant.unitId} plant={plant} drops={drops[plant.unitId] ?? 0} />
        ))}
      </ul>

      <h2 className={styles.heading}>Cảnh vật</h2>
      <p className={pageStyles.intro}>Mở theo tổng XP, bạn đang có ⭐ {totalXp}.</p>
      <ul className={styles.scenery}>
        {SCENERY.map((item) => (
          <li key={item.id} className={totalXp >= item.xp ? styles.open : undefined}>
            <span>
              {totalXp >= item.xp ? '✓' : '🔒'} {item.name}
            </span>
            <strong>{item.xp} XP</strong>
          </li>
        ))}
      </ul>
      <Link to="/" className={buttons.button}>
        Về trang Học
      </Link>
    </>
  );
}

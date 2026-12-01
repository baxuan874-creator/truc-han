import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { UNITS } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadGarden, type Garden } from '../../core/db/gardenRepo';
import { nextScenery, SCENERY, unlockedScenery } from '../../core/garden/garden';
import styles from './garden.module.css';
import { GardenScene } from './GardenScene';
import { PlantCard } from './PlantCard';

/** Trang vườn trúc (`#/vuon`). */
export function GardenPage() {
  const [garden, setGarden] = useState<Garden | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    document.title = 'Vườn trúc · Trúc Hán';
    window.scrollTo(0, 0);
    let active = true;
    loadGarden(db, UNITS, new Date())
      .then((next) => active && setGarden(next))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (failed) return <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p>;
  if (!garden) return <p role="status">Đang mở vườn…</p>;
  const { plants, totalXp } = garden;
  const next = nextScenery(totalXp);
  const thirsty = plants.some((p) => p.health !== 'green');

  return (
    <>
      <h1 className={pageStyles.title}>Vườn trúc</h1>
      <p className={pageStyles.intro}>
        Mỗi unit một cây. Học thì cây lớn, ôn đúng hạn thì cây xanh.
      </p>
      <GardenScene
        plants={plants}
        scenery={unlockedScenery(totalXp)}
        mood={thirsty ? 'buon' : 'chao'}
      />
      <p className={styles.message} role="status">
        {thirsty ? 'Có cây đang khát, ôn vài thẻ là xanh lại.' : 'Vườn đang ổn. '}
        {next && !thirsty && `Còn ${next.xp - totalXp} XP nữa mở ${next.name.toLowerCase()}.`}
      </p>

      <h2 className={styles.heading}>Cây của bạn</h2>
      <ul className={styles.grid}>
        {plants.map((plant) => (
          <PlantCard key={plant.unitId} plant={plant} />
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

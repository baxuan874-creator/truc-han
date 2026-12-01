import { useEffect } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { BadgeCard } from './BadgeCard';
import styles from './badges.module.css';
import { useBadges } from './useBadges';

/** Trang huy hiệu (`#/huy-hieu`): đã đạt đứng trước. */
export function BadgesPage() {
  const { badges, failed } = useBadges();

  useEffect(() => {
    document.title = 'Huy hiệu · Trúc Hán';
    window.scrollTo(0, 0);
  }, []);

  if (failed) return <p role="alert">⚠️ Không đọc được dữ liệu trên máy này.</p>;
  if (!badges) return <p role="status">Đang đếm huy hiệu…</p>;
  const list = [...badges.list].sort((a, b) => Number(b.earned) - Number(a.earned));
  const earned = list.filter((b) => b.earned).length;

  return (
    <>
      <h1 className={pageStyles.title}>Huy hiệu</h1>
      <p className={pageStyles.intro}>
        Đã đạt {earned}/{list.length}.
      </p>
      <ul className={styles.grid}>
        {list.map((badge) => (
          <BadgeCard key={badge.id} badge={badge} fresh={badges.fresh.includes(badge.id)} />
        ))}
      </ul>
      <Link to="/toi" className={buttons.button}>
        Về tab Tôi
      </Link>
    </>
  );
}

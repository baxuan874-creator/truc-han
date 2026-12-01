import styles from './badges.module.css';
import { useBadges } from './useBadges';

/** Nhiều huy hiệu cùng lúc thì chỉ kể tên chừng này. */
const SHOWN = 3;

/** Đặt trong phần thưởng cuối lượt. Đọc lỗi thì im lặng: trang huy hiệu vẫn xem được. */
export function NewBadges() {
  const { badges } = useBadges();
  const fresh = badges?.list.filter((b) => badges.fresh.includes(b.id)) ?? [];
  if (fresh.length === 0) return null;
  return (
    <ul className={styles.news}>
      {fresh.slice(0, SHOWN).map((badge) => (
        <li key={badge.id}>
          <span className={styles.medal} aria-hidden="true">
            {badge.icon}
          </span>
          <span>
            Huy hiệu mới: <strong>{badge.title}</strong>
          </span>
        </li>
      ))}
      {fresh.length > SHOWN && (
        <li>Thêm {fresh.length - SHOWN} huy hiệu nữa, xem ở tab Tôi.</li>
      )}
    </ul>
  );
}

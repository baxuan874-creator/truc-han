import { useEffect, useRef, useState } from 'react';
import { UNITS } from '../../core/content/repo';
import { claimBadges, type Badges } from '../../core/db/badgeRepo';
import { db } from '../../core/db/db';

/** Đọc huy hiệu đúng một lần mỗi khi mở, để huy hiệu mới không bị báo hụt. */
export function useBadges() {
  const [badges, setBadges] = useState<Badges | null>(null);
  const [failed, setFailed] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    claimBadges(db, UNITS, new Date())
      .then(setBadges)
      .catch(() => setFailed(true));
  }, []);

  return { badges, failed };
}

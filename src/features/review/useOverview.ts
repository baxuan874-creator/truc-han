import { useEffect, useState } from 'react';
import { isPaused } from '../../core/audio/listenPause';
import { ALL_WORDS } from '../../core/content/repo';
import { countReviewed, loadCards } from '../../core/db/cardRepo';
import { db } from '../../core/db/db';
import { loadPause } from '../../core/db/listenRepo';
import type { StudyCard } from '../../core/srs/card';
import { dayOf, type Day } from '../../core/srs/day';
import { planReview, type Plan } from '../../core/srs/queue';
import { canWrite } from '../../core/write/chars';

export type Overview = {
  cards: StudyCard[]; // chỉ thẻ làm được: từ còn trong nội dung
  today: Day;
  reviewed: number; // số thẻ đã ôn hôm nay
  plan: Plan;
};

const KNOWN = new Set(ALL_WORDS.map((w) => w.id));
const WRITABLE = new Set(ALL_WORDS.filter(canWrite).map((w) => w.id));

export async function loadOverview(now: Date): Promise<Overview> {
  const [all, reviewed, listen] = await Promise.all([
    loadCards(db),
    countReviewed(db, now),
    loadPause(db, 'listen'),
  ]);
  const cards = all.filter((c) => (c.kind === 'write' ? WRITABLE : KNOWN).has(c.wordId));
  const today = dayOf(now);
  const plan = planReview(cards, today, reviewed, isPaused(listen, now.getTime()));
  return { cards, today, reviewed, plan };
}

/** Đếm lại mỗi khi quay về app, vì qua ngày mới thì số thẻ đổi. */
export function useOverview() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      loadOverview(new Date())
        .then((next) => active && setOverview(next))
        .catch(() => active && setFailed(true));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return { overview, failed };
}

import { useEffect, useState } from 'react';
import { isPaused } from '../../core/audio/listenPause';
import { ALL_WORDS, findHome } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadPause } from '../../core/db/listenRepo';
import { loadNotes } from '../../core/db/noteRepo';
import { loadSettings } from '../../core/db/settingsRepo';
import { byPriority, isOpen, isReady, type NoteEntry } from '../../core/notebook/entry';
import { buildRound, type NoteItem } from '../../core/notebook/round';
import type { Settings } from '../../core/settings/settings';
import { dayOf, type Day } from '../../core/srs/day';

export const CONTENT = { words: ALL_WORDS, home: findHome };

export type Notes = {
  today: Day;
  open: NoteEntry[]; // mục còn phải ôn, chỉ gồm mục còn trong nội dung
  ready: number; // trong đó hôm nay còn ôn được
  fixed: number; // mục đã sửa xong
  round: NoteItem[]; // câu hỏi của lượt ôn nếu bắt đầu bây giờ
  settings: Settings;
  quiet: boolean; // câu nghe đang tạm tắt: không tự đọc
};

export async function loadNotebook(now: Date): Promise<Notes> {
  const [all, listen, settings] = await Promise.all([
    loadNotes(db),
    loadPause(db, 'listen'),
    loadSettings(db),
  ]);
  const entries = all.filter((e) => findHome(e.id));
  const today = dayOf(now);
  const open = entries.filter(isOpen).sort(byPriority);
  const quiet = isPaused(listen, now.getTime());
  return {
    today,
    open,
    ready: open.filter((e) => isReady(e, today)).length,
    fixed: entries.length - open.length,
    round: buildRound(entries, CONTENT, today, quiet),
    settings,
    quiet,
  };
}

/** Đọc lại mỗi khi quay về app. */
export function useNotes() {
  const [notes, setNotes] = useState<Notes | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (document.visibilityState === 'hidden') return;
      loadNotebook(new Date())
        .then((next) => active && setNotes(next))
        .catch(() => active && setFailed(true));
    };
    refresh();
    document.addEventListener('visibilitychange', refresh);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);

  return { notes, failed };
}

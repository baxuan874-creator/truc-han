import { useEffect, useRef, useState } from 'react';
import { PAUSE_MS } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import { voiceChoice } from '../../core/audio/voiceSource';
import type { Snapshot } from '../../core/daily/snapshot';
import { loadSnapshot } from '../../core/db/dailyRepo';
import { db } from '../../core/db/db';
import { savePause } from '../../core/db/listenRepo';
import { gradeNote } from '../../core/db/noteRepo';
import type { Result } from '../../core/lesson/session';
import type { NoteEntry } from '../../core/notebook/entry';
import { listeningIds, type NoteItem } from '../../core/notebook/round';
import type { Settings } from '../../core/settings/settings';
import {
  dropCards,
  gradeReview,
  isFirstTry,
  nextCard,
  startReview,
  type ReviewSession,
} from '../../core/srs/session';
import { loadNotebook } from './useNotes';

type State = {
  session: ReviewSession; // dùng chung cách chạy lượt với tab Ôn, khóa là mã mục
  items: Map<string, NoteItem>;
  settings: Settings;
  graded: Record<string, NoteEntry>; // mục sau lần trả lời đầu tiên
  taught: string[]; // từ hay quên đã xem lại trong lượt này
  quiet: boolean; // không tự đọc
  start: Snapshot; // XP, chuỗi lúc mở lượt
};

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

async function openRound(): Promise<State> {
  const [{ round, settings, quiet }, start] = await Promise.all([
    loadNotebook(new Date()),
    loadSnapshot(db, new Date()),
  ]);
  const items = new Map(round.map((i) => [i.entry.id, i]));
  voiceChoice.set(settings.voiceSource);
  const session = startReview([...items.keys()]);
  return { settings, quiet, items, session, graded: {}, taught: [], start };
}

/** Một lượt ôn từ lỗi. Kết quả lần trả lời đầu tiên được lưu ngay. */
export function useNoteRound() {
  const [state, setState] = useState<State | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(true);
  const stepStarted = useRef(Date.now());

  useEffect(() => {
    let active = true;
    openRound()
      .then((next) => {
        if (!active) return;
        stepStarted.current = Date.now();
        setState(next);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  const change = (update: (session: ReviewSession) => ReviewSession) =>
    setState((old) => (old ? { ...old, session: update(old.session) } : old));

  const answer = (result: Result) => {
    const id = state?.session.queue[0];
    if (!state || id === undefined || state.session.result) return;
    buzz(result.correct);
    if (isFirstTry(state.session)) {
      gradeNote(db, id, result.correct, new Date())
        .then((entry) => {
          setSaved(true);
          if (!entry) return;
          setState((old) => old && { ...old, graded: { ...old.graded, [id]: entry } });
        })
        .catch(() => setSaved(false));
    }
    change((s) => gradeReview(s, result));
  };

  /** Câu chọn đáp án (E02, E03, E07, E08). */
  const check = (choice: string) => {
    const item = state?.items.get(state.session.queue[0] ?? '');
    if (item?.word) answer({ choice, correct: choice === item.word.id });
  };

  /** Câu xếp mảnh (E05, E06, E09): so theo chữ trên mảnh. */
  const order = (picks: number[]) => {
    const item = state?.items.get(state.session.queue[0] ?? '');
    if (!item || !('tiles' in item.exercise)) return;
    const { tiles, answer: wanted } = item.exercise;
    const correct =
      picks.length === wanted.length && picks.every((i, at) => tiles[i] === wanted[at]);
    answer({ choice: picks.join(','), correct });
  };

  const goNext = () => {
    const ms = Date.now() - stepStarted.current;
    stepStarted.current = Date.now();
    change((s) => nextCard(s, ms));
  };

  const learnAgain = (id: string) =>
    setState((old) => old && { ...old, taught: [...old.taught, id] });

  const skipListening = () => {
    if (!state) return;
    player.stop();
    const ids = listeningIds(state.items.values());
    stepStarted.current = Date.now();
    setState((old) => old && { ...old, quiet: true, session: dropCards(old.session, ids) });
    savePause(db, 'listen', Date.now() + PAUSE_MS).catch(() => setSaved(false));
  };

  return { state, failed, saved, check, order, goNext, learnAgain, skipListening };
}

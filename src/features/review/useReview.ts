import { useEffect, useRef, useState } from 'react';
import { PAUSE_MS } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import { voiceChoice } from '../../core/audio/voiceSource';
import { ALL_WORDS } from '../../core/content/repo';
import type { Word } from '../../core/content/types';
import { gradeCard } from '../../core/db/cardRepo';
import type { Snapshot } from '../../core/daily/snapshot';
import { countWritten, loadSnapshot } from '../../core/db/dailyRepo';
import { db } from '../../core/db/db';
import { savePause } from '../../core/db/listenRepo';
import { loadSettings } from '../../core/db/settingsRepo';
import { checkPinyin } from '../../core/pinyin/typed';
import type { Settings } from '../../core/settings/settings';
import type { Day } from '../../core/srs/day';
import { reviewExercise, type ReviewExercise } from '../../core/srs/exercise';
import {
  dropCards,
  gradeReview,
  isFirstTry,
  nextCard,
  startReview,
  type ReviewSession,
} from '../../core/srs/session';
import { loadOverview } from './useOverview';

export type Item = {
  id: string; // mã thẻ
  word: Word;
  listening: boolean;
  exercise: ReviewExercise | null; // null: thẻ lật
};

type State = {
  session: ReviewSession;
  items: Map<string, Item>;
  settings: Settings;
  today: Day;
  nextDue: Record<string, Day>; // lịch mới của các thẻ đã chấm
  start: Snapshot; // XP, chuỗi lúc mở lượt
};

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

async function openReview(): Promise<State> {
  const [settings, { cards, today, plan }, start] = await Promise.all([
    loadSettings(db),
    loadOverview(new Date()),
    loadSnapshot(db, new Date()),
  ]);
  const words = new Map(ALL_WORDS.map((w) => [w.id, w]));
  const learned = cards.flatMap((c) => words.get(c.wordId) ?? []);
  const items = new Map<string, Item>();
  for (const card of plan.queue) {
    const word = words.get(card.wordId);
    if (!word) continue;
    const exercise = reviewExercise(card, word, [learned, ALL_WORDS], today);
    items.set(card.id, { id: card.id, word, exercise, listening: card.kind === 'listen' });
  }
  voiceChoice.set(settings.voiceSource);
  const session = startReview([...items.keys()]);
  return { settings, today, items, session, nextDue: {}, start };
}

export function useReview() {
  const [state, setState] = useState<State | null>(null);
  const [failed, setFailed] = useState(false);
  const [saved, setSaved] = useState(true);
  const stepStarted = useRef(Date.now());

  useEffect(() => {
    let active = true;
    openReview()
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

  /** Lưu kết quả lần trả lời đầu tiên của thẻ đang làm. */
  const record = (correct: boolean) => {
    const id = state?.session.queue[0];
    if (!state || id === undefined || state.session.result || !isFirstTry(state.session)) return;
    gradeCard(db, id, correct, new Date(), 'review')
      .then((card) => {
        setSaved(true);
        if (!card) return;
        setState((old) => old && { ...old, nextDue: { ...old.nextDue, [id]: card.due } });
      })
      .catch(() => setSaved(false));
  };

  const spent = () => {
    const ms = Date.now() - stepStarted.current;
    stepStarted.current = Date.now();
    return ms;
  };

  const current = () => state?.items.get(state.session.queue[0] ?? '');

  /** Ghi kết quả một câu vừa chấm và hiện phản hồi. */
  const graded = (choice: string, correct: boolean) => {
    if (state?.session.result) return;
    buzz(correct);
    record(correct);
    change((s) => gradeReview(s, { choice, correct }));
  };

  /** Chấm câu chọn đáp án. */
  const check = (choice: string) => {
    const item = current();
    if (item) graded(choice, choice === item.word.id);
  };

  /** Chấm câu gõ pinyin. */
  const type = (text: string) => {
    const item = current();
    if (item) graded(text, checkPinyin(item.word, text) === 'ok');
  };

  const goNext = () => {
    const ms = spent();
    change((s) => nextCard(s, ms));
  };

  /** Thẻ lật: tự chấm rồi sang thẻ sau luôn. */
  const rate = (correct: boolean) => {
    record(correct);
    const ms = spent();
    change((s) => nextCard(gradeReview(s, { choice: '', correct }), ms));
  };

  /** Thẻ viết xong: tính số chữ đạt vào nhiệm vụ ngày rồi chấm thẻ. */
  const written = (passed: boolean, good: number) => {
    rate(passed);
    if (good > 0) countWritten(db, good, new Date()).catch(() => setSaved(false));
  };

  /** Bỏ thẻ đang làm; chưa trả lời thì thẻ vẫn đến hạn. */
  const skip = () => {
    const id = state?.session.queue[0];
    if (id === undefined) return;
    stepStarted.current = Date.now();
    change((s) => dropCards(s, new Set([id])));
  };

  const skipListening = () => {
    if (!state) return;
    player.stop();
    const ids = new Set([...state.items.values()].filter((i) => i.listening).map((i) => i.id));
    stepStarted.current = Date.now();
    change((s) => dropCards(s, ids));
    savePause(db, 'listen', Date.now() + PAUSE_MS).catch(() => setSaved(false));
  };

  return { state, failed, saved, check, type, goNext, rate, written, skip, skipListening };
}

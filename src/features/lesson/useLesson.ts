import { useEffect, useRef, useState } from 'react';
import { isPaused, PAUSE_MS } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import { voiceChoice } from '../../core/audio/voiceSource';
import type { LessonData } from '../../core/content/repo';
import { recordLesson } from '../../core/db/cardRepo';
import { db } from '../../core/db/db';
import { openLesson } from '../../core/db/lessonOpen';
import { loadPause, savePause, type PauseKind } from '../../core/db/listenRepo';
import { clearSession, saveSession } from '../../core/db/sessionRepo';
import { loadSettings } from '../../core/db/settingsRepo';
import { buildLesson } from '../../core/generator/lessonBuilder';
import {
  advance,
  answer,
  arrange,
  assess,
  matchTriple,
  skipExercises,
  startSession,
  type Session,
  type Triple,
} from '../../core/lesson/session';
import { isListening, isSpeaking, type Exercise } from '../../core/lesson/exercise';
import { mistakesOf } from '../../core/lesson/mistakes';
import { reviewedWords } from '../../core/lesson/reviewed';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';

/** Lúc hết tạm tắt của từng loại câu. */
type Pauses = Record<PauseKind, number>;
type State = {
  session: Session;
  exercises: Exercise[];
  review: string[]; // từ đến hạn lúc mở bài
  settings: Settings;
  pauses: Pauses;
};

const NO_PAUSE: Pauses = { listen: 0, speak: 0 };

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

export function useLesson(data: LessonData) {
  const { lesson } = data;
  const [state, setState] = useState<State | null>(null);
  const [saved, setSaved] = useState(true);
  const [addedCards, setAddedCards] = useState(0);
  const stepStarted = useRef(Date.now());

  /** Loại câu đang tạm tắt thì bỏ khỏi lượt làm bài. */
  const settle = (session: Session, exercises: Exercise[], pauses: Pauses) => {
    const now = Date.now();
    const listen = isPaused(pauses.listen, now);
    const speak = isPaused(pauses.speak, now);
    return skipExercises(
      session,
      exercises,
      (e) => (listen && isListening(e)) || (speak && isSpeaking(e)),
    );
  };

  // data giữ nguyên suốt bài (LessonPage nhớ theo mã bài).
  useEffect(() => {
    let active = true;
    Promise.all([
      loadSettings(db),
      openLesson(db, data, new Date()),
      loadPause(db, 'listen'),
      loadPause(db, 'speak'),
    ])
      .then(([settings, { review, exercises, session }, listen, speak]) => {
        if (!active) return;
        stepStarted.current = Date.now();
        // Đặt trước khi hiện câu đầu để câu tự đọc đúng giọng đã chọn.
        voiceChoice.set(settings.voiceSource);
        const pauses = { listen, speak };
        const start = session ?? startSession(lesson.id, exercises);
        setState({
          settings,
          pauses,
          review,
          exercises,
          session: settle(start, exercises, pauses),
        });
      })
      .catch(() => {
        // Không mở được dữ liệu vẫn cho học, chỉ báo là không lưu được.
        if (!active) return;
        setSaved(false);
        const exercises = buildLesson(data);
        const session = startSession(lesson.id, exercises);
        setState({
          settings: DEFAULT_SETTINGS,
          pauses: NO_PAUSE,
          review: [],
          exercises,
          session,
        });
      });
    return () => {
      active = false;
    };
  }, [data]);

  // Học xong: tạo thẻ ôn, ghi sổ lỗi rồi mới xóa bản lưu, để ghi lỗi thì mở lại bài vẫn ghi được.
  const done = state && state.session.queue.length === 0 ? state : null;
  const finished = done?.session;
  useEffect(() => {
    if (!done) return;
    const reviewed = reviewedWords(data, done.exercises, done.session);
    const mistakes = mistakesOf(done.exercises, done.session);
    recordLesson(db, data.words, reviewed, new Date(), mistakes)
      .then(async (added) => {
        setAddedCards(added);
        await clearSession(db, lesson.id);
        setSaved(true);
      })
      .catch(() => setSaved(false));
  }, [finished]);

  const apply = (session: Session) => {
    if (!state) return;
    setState((old) => (old ? { ...old, session } : old));
    if (session.queue.length === 0) return;
    saveSession(db, session, state.review)
      .then(() => setSaved(true))
      .catch(() => setSaved(false));
  };

  const graded = (next: Session) => {
    if (next === state?.session) return;
    if (next.result) buzz(next.result.correct);
    apply(next);
  };

  const check = (choice: string) => {
    if (state) graded(answer(state.session, state.exercises, choice));
  };

  const order = (picks: number[]) => {
    if (state) graded(arrange(state.session, state.exercises, picks));
  };

  const match = (triple: Triple) => {
    if (!state) return;
    const next = matchTriple(state.session, state.exercises, triple);
    if (next === state.session) return;
    // Rung theo từng bộ ba vừa chạm.
    buzz(triple.hanzi === triple.pinyin && triple.hanzi === triple.meaning);
    apply(next);
  };

  /** Chuyển sang bước mới và tính giờ lại. */
  const move = (next: Session) => {
    if (!state || next === state.session) return;
    stepStarted.current = Date.now();
    // Câu quay lại cuối bài cũng bị bỏ nếu loại đó đang tạm tắt.
    apply(settle(next, state.exercises, state.pauses));
  };

  const spent = () => Date.now() - stepStarted.current;

  const goNext = () => {
    if (state) move(advance(state.session, state.exercises, spent()));
  };

  const rate = (good: boolean) => {
    if (state) move(assess(state.session, state.exercises, good, spent()));
  };

  const restart = () => {
    if (!state) return;
    stepStarted.current = Date.now();
    setAddedCards(0);
    const session = startSession(lesson.id, state.exercises);
    apply(settle(session, state.exercises, state.pauses));
  };

  const pause = (kind: PauseKind) => {
    if (!state) return;
    player.stop();
    const until = Date.now() + PAUSE_MS;
    const pauses = { ...state.pauses, [kind]: until };
    setState({ ...state, pauses });
    apply(settle(state.session, state.exercises, pauses));
    savePause(db, kind, until).catch(() => setSaved(false));
  };

  return { state, saved, addedCards, check, order, match, goNext, rate, restart, pause };
}

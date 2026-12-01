import { useEffect, useRef, useState } from 'react';
import { isPaused, PAUSE_MS } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import { db } from '../../core/db/db';
import type { Word } from '../../core/content/types';
import { savePause, type PauseKind } from '../../core/db/listenRepo';
import type { Finished, Plan } from '../../core/db/plans';
import { clearSession, saveSession } from '../../core/db/sessionRepo';
import { isListening, isSpeaking, type Exercise } from '../../core/lesson/exercise';
import { answer, arrange, matchTriple, typeIn } from '../../core/lesson/grade';
import {
  advance,
  assess,
  skipExercises,
  startSession,
  type Session,
  type Triple,
} from '../../core/lesson/session';
import { useOpenPlan, type Pauses, type State } from './useOpenPlan';

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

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

/** Chưa ghi xong kết quả lượt. */
const NOT_YET: Finished = { added: 0, reward: null };

export function useLesson(plan: Plan) {
  const [saved, setSaved] = useState(true);
  const [record, setRecord] = useState<Finished>(NOT_YET);
  const stepStarted = useRef(Date.now());
  const [state, setState] = useOpenPlan(
    plan,
    (opened: State) => {
      stepStarted.current = Date.now();
      return { ...opened, session: settle(opened.session, opened.exercises, opened.pauses) };
    },
    () => setSaved(false),
  );

  // Làm xong: ghi kết quả rồi mới xóa bản lưu, để ghi lỗi thì mở lại vẫn ghi được.
  const done = state && state.session.queue.length === 0 ? state : null;
  const finished = done?.session;
  useEffect(() => {
    if (!done) return;
    plan
      .finish(db, done.exercises, done.session, new Date())
      .then(async (result) => {
        setRecord(result);
        await clearSession(db, plan.id);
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

  const type = (word: Word, text: string) => {
    if (state) graded(typeIn(state.session, state.exercises, word, text));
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
    if (state) move(advance(state.session, state.exercises, spent(), plan.maxRetries));
  };

  const rate = (good: boolean) => {
    if (state) move(assess(state.session, state.exercises, good, spent()));
  };

  /** Bỏ riêng câu đang làm (câu tô chữ). */
  const skip = () => {
    if (!state) return;
    const head = state.session.queue[0];
    move(skipExercises(state.session, state.exercises, (e) => e.id === head));
  };

  const restart = () => {
    if (!state) return;
    stepStarted.current = Date.now();
    setRecord(NOT_YET);
    const session = startSession(plan.id, state.exercises);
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

  return { state, saved, record, check, order, match, type, goNext, rate, skip, restart, pause };
}

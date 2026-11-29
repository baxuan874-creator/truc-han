import { useEffect, useMemo, useRef, useState } from 'react';
import { isPaused, PAUSE_MS } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import { voiceChoice } from '../../core/audio/voiceSource';
import type { LessonData } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { loadPause, savePause, type PauseKind } from '../../core/db/listenRepo';
import { clearSession, loadSession, saveSession } from '../../core/db/sessionRepo';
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
import { isListening, isSpeaking } from '../../core/lesson/exercise';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';

/** Lúc hết tạm tắt của từng loại câu. */
type Pauses = Record<PauseKind, number>;
type State = { session: Session; settings: Settings; pauses: Pauses };

const NO_PAUSE: Pauses = { listen: 0, speak: 0 };

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

export function useLesson(data: LessonData) {
  const { lesson } = data;
  // data giữ nguyên suốt bài (LessonPage nhớ theo mã bài).
  const exercises = useMemo(() => buildLesson(data), [data]);
  const [state, setState] = useState<State | null>(null);
  const [saved, setSaved] = useState(true);
  const stepStarted = useRef(Date.now());

  /** Loại câu đang tạm tắt thì bỏ khỏi lượt làm bài. */
  const settle = (session: Session, pauses: Pauses) => {
    const now = Date.now();
    const listen = isPaused(pauses.listen, now);
    const speak = isPaused(pauses.speak, now);
    return skipExercises(
      session,
      exercises,
      (e) => (listen && isListening(e)) || (speak && isSpeaking(e)),
    );
  };

  useEffect(() => {
    let active = true;
    const fresh = () => startSession(lesson.id, exercises);
    Promise.all([
      loadSettings(db),
      loadSession(db, lesson.id, exercises),
      loadPause(db, 'listen'),
      loadPause(db, 'speak'),
    ])
      .then(([settings, session, listen, speak]) => {
        if (!active) return;
        stepStarted.current = Date.now();
        // Đặt trước khi hiện câu đầu để câu tự đọc đúng giọng đã chọn.
        voiceChoice.set(settings.voiceSource);
        const pauses = { listen, speak };
        setState({ settings, pauses, session: settle(session ?? fresh(), pauses) });
      })
      .catch(() => {
        // Không mở được dữ liệu vẫn cho học, chỉ báo là không lưu được.
        if (!active) return;
        setSaved(false);
        setState({ settings: DEFAULT_SETTINGS, pauses: NO_PAUSE, session: fresh() });
      });
    return () => {
      active = false;
    };
  }, [lesson.id, exercises]);

  const apply = (session: Session) => {
    setState((old) => (old ? { ...old, session } : old));
    const write =
      session.queue.length === 0 ? clearSession(db, lesson.id) : saveSession(db, session);
    write.then(() => setSaved(true)).catch(() => setSaved(false));
  };

  const graded = (next: Session) => {
    if (next === state?.session) return;
    if (next.result) buzz(next.result.correct);
    apply(next);
  };

  const check = (choice: string) => {
    if (state) graded(answer(state.session, exercises, choice));
  };

  const order = (picks: number[]) => {
    if (state) graded(arrange(state.session, exercises, picks));
  };

  const match = (triple: Triple) => {
    if (!state) return;
    const next = matchTriple(state.session, exercises, triple);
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
    apply(settle(next, state.pauses));
  };

  const spent = () => Date.now() - stepStarted.current;

  const goNext = () => {
    if (state) move(advance(state.session, exercises, spent()));
  };

  const rate = (good: boolean) => {
    if (state) move(assess(state.session, exercises, good, spent()));
  };

  const restart = () => {
    stepStarted.current = Date.now();
    apply(settle(startSession(lesson.id, exercises), state?.pauses ?? NO_PAUSE));
  };

  const pause = (kind: PauseKind) => {
    if (!state) return;
    player.stop();
    const until = Date.now() + PAUSE_MS;
    const pauses = { ...state.pauses, [kind]: until };
    setState({ ...state, pauses });
    apply(settle(state.session, pauses));
    savePause(db, kind, until).catch(() => setSaved(false));
  };

  return { exercises, state, saved, check, order, match, goNext, rate, restart, pause };
}

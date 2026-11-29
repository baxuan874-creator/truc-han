import { useEffect, useMemo, useRef, useState } from 'react';
import type { LessonData } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { clearSession, loadSession, saveSession } from '../../core/db/sessionRepo';
import { loadSettings } from '../../core/db/settingsRepo';
import { buildDemoLesson } from '../../core/generator/demoLesson';
import {
  advance,
  answer,
  arrange,
  matchTriple,
  startSession,
  type Session,
  type Triple,
} from '../../core/lesson/session';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';

type State = { session: Session; settings: Settings };

const buzz = (correct: boolean) => {
  if ('vibrate' in navigator) navigator.vibrate(correct ? 30 : [60, 60, 60]);
};

export function useLesson(data: LessonData) {
  const { lesson } = data;
  // data giữ nguyên suốt bài (LessonPage nhớ theo mã bài).
  const exercises = useMemo(() => buildDemoLesson(data), [data]);
  const [state, setState] = useState<State | null>(null);
  const [saved, setSaved] = useState(true);
  const stepStarted = useRef(Date.now());

  useEffect(() => {
    let active = true;
    const fresh = () => startSession(lesson.id, exercises);
    Promise.all([loadSettings(db), loadSession(db, lesson.id, exercises)])
      .then(([settings, session]) => {
        if (!active) return;
        stepStarted.current = Date.now();
        setState({ settings, session: session ?? fresh() });
      })
      .catch(() => {
        // Không mở được dữ liệu vẫn cho học, chỉ báo là không lưu được.
        if (!active) return;
        setSaved(false);
        setState({ settings: DEFAULT_SETTINGS, session: fresh() });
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

  const goNext = () => {
    if (!state) return;
    const next = advance(state.session, exercises, Date.now() - stepStarted.current);
    if (next === state.session) return;
    stepStarted.current = Date.now();
    apply(next);
  };

  const restart = () => {
    stepStarted.current = Date.now();
    apply(startSession(lesson.id, exercises));
  };

  return { exercises, state, saved, check, order, match, goNext, restart };
}

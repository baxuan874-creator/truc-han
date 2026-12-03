// Trang #/ngu-phap/<mã>/luyen: sửa các câu sai của một điểm ngữ pháp. Không lưu, chưa tính XP.
import { useMemo, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { findGrammar, findLesson, type GrammarEntry } from '../../core/content/repo';
import { fixesFor } from '../../core/generator/grammarExercises';
import { arrange } from '../../core/lesson/grade';
import { retriesLeft } from '../../core/lesson/retry';
import { advance, currentExercise, startSession } from '../../core/lesson/session';
import { progressOf, summarize } from '../../core/lesson/summary';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';
import lesson from '../lesson/lesson.module.css';
import { RetriesLeft } from '../lesson/retryNote';
import { TileOrder } from '../lesson/TileOrder';
import { TopBar } from '../lesson/TopBar';
import { useSettings } from '../profile/useSettings';
import styles from './grammar.module.css';

type Props = { entry: GrammarEntry; settings: Settings; onLeave: () => void };

function Drill({ entry, settings, onLeave }: Props) {
  const [round, setRound] = useState(0);
  const words = useMemo(() => findLesson(entry.lessonId)?.known ?? [], [entry]);
  const exercises = useMemo(
    () => fixesFor([entry], entry.unit.sentences, words, `thu-vien/${round}`),
    [entry, words, round],
  );
  const [session, setSession] = useState(() => startSession(entry.point.id, exercises));
  const exercise = currentExercise(session, exercises);

  const again = () => {
    const next = fixesFor([entry], entry.unit.sentences, words, `thu-vien/${round + 1}`);
    setRound(round + 1);
    setSession(startSession(entry.point.id, next));
  };

  const renderStep = () => {
    if (exercise && 'tiles' in exercise) {
      const sentence = entry.unit.sentences.find((s) => s.id === exercise.sentenceId);
      if (!sentence) return null;
      return (
        <TileOrder
          key={`${round}/${session.step}`}
          exercise={exercise}
          sentence={sentence}
          words={words}
          result={session.result}
          settings={settings}
          autoPlay={false}
          onCheck={(picks) => setSession((now) => arrange(now, exercises, picks))}
          onSkip={() => {}}
          onNext={() => setSession((now) => advance(now, exercises, 0))}
        />
      );
    }
    const { firstTry, graded } = summarize(session, exercises);
    return (
      <>
        <div className={lesson.body}>
          <div className={lesson.card} role="status">
            <h1 className={lesson.prompt}>
              Đúng ngay {firstTry}/{graded} câu
            </h1>
            <p className={styles.explain}>{entry.point.title}</p>
          </div>
        </div>
        <div className={lesson.footer}>
          <button type="button" className={buttons.button} onClick={again}>
            Làm lại
          </button>
          <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onLeave}>
            Xong
          </button>
        </div>
      </>
    );
  };

  return (
    <div className={lesson.screen}>
      <TopBar progress={progressOf(session, exercises)} onExit={onLeave} />
      <RetriesLeft value={retriesLeft(session.retries[exercise?.id ?? ''] ?? 0)}>
        {renderStep()}
      </RetriesLeft>
    </div>
  );
}

export function GrammarDrill() {
  const { grammarId = '' } = useParams();
  const entry = findGrammar(grammarId);
  const { settings, error } = useSettings();
  const navigate = useNavigate();
  if (!entry) return <Navigate to="/ngu-phap" replace />;
  const shown = settings ?? (error ? DEFAULT_SETTINGS : null);
  if (!shown) return <p className={lesson.loading}>Đang mở…</p>;
  return (
    <Drill
      key={entry.point.id}
      entry={entry}
      settings={shown}
      onLeave={() => navigate(`/ngu-phap/${entry.point.id}`, { replace: true })}
    />
  );
}

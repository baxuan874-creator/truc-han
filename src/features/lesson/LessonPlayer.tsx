import { useState } from 'react';
import type { LessonData } from '../../core/content/repo';
import { currentExercise, progressOf, summarize } from '../../core/lesson/session';
import { ChoiceCheck } from './ChoiceCheck';
import { ExitDialog } from './ExitDialog';
import styles from './lesson.module.css';
import { SummaryScreen } from './SummaryScreen';
import { TopBar } from './TopBar';
import { useLesson } from './useLesson';
import { WordCard } from './WordCard';

export function LessonPlayer({ data, onLeave }: { data: LessonData; onLeave: () => void }) {
  const { exercises, state, saved, check, goNext, restart } = useLesson(data);
  const [leaving, setLeaving] = useState(false);

  if (!state) return <p className={styles.loading}>Đang mở bài…</p>;
  const { session, settings } = state;
  const exercise = currentExercise(session, exercises);
  const word = data.words.find((w) => w.id === exercise?.wordId);

  return (
    <div className={styles.screen}>
      <TopBar
        progress={progressOf(session, exercises)}
        onExit={() => (exercise ? setLeaving(true) : onLeave())}
      />
      {!saved && (
        <p className={styles.warning} role="alert">
          ⚠️ Chưa lưu được tiến độ trên máy này.
        </p>
      )}
      {!exercise || !word ? (
        <SummaryScreen
          summary={summarize(session, exercises)}
          words={data.words}
          onRestart={restart}
          onLeave={onLeave}
        />
      ) : exercise.type === 'E01' ? (
        <WordCard
          key={session.step}
          word={word}
          example={data.sentences.find((s) => s.tokens.includes(word.hanzi))}
          settings={settings}
          onNext={goNext}
        />
      ) : (
        <ChoiceCheck
          key={session.step}
          word={word}
          options={exercise.options.flatMap((id) => data.words.find((w) => w.id === id) ?? [])}
          result={session.result}
          settings={settings}
          onCheck={check}
          onNext={goNext}
        />
      )}
      {leaving && <ExitDialog saved={saved} onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </div>
  );
}

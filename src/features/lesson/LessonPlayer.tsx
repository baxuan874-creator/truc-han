import { useState } from 'react';
import type { LessonData } from '../../core/content/repo';
import { currentExercise, progressOf, summarize } from '../../core/lesson/session';
import { ChoiceCheck } from './ChoiceCheck';
import { ClozeCheck } from './ClozeCheck';
import { ExitDialog } from './ExitDialog';
import styles from './lesson.module.css';
import { MatchPairs } from './MatchPairs';
import { SummaryScreen } from './SummaryScreen';
import { TileOrder } from './TileOrder';
import { TopBar } from './TopBar';
import { useLesson } from './useLesson';
import { WordCard } from './WordCard';

export function LessonPlayer({ data, onLeave }: { data: LessonData; onLeave: () => void }) {
  const { exercises, state, saved, check, order, match, goNext, restart } = useLesson(data);
  const [leaving, setLeaving] = useState(false);

  if (!state) return <p className={styles.loading}>Đang mở bài…</p>;
  const { session, settings } = state;
  const exercise = currentExercise(session, exercises);
  const findWord = (id: string) => data.known.find((w) => w.id === id);
  const wordsOf = (ids: string[]) => ids.flatMap((id) => findWord(id) ?? []);

  const renderStep = () => {
    if (!exercise) {
      return (
        <SummaryScreen
          summary={summarize(session, exercises)}
          words={data.known}
          onRestart={restart}
          onLeave={onLeave}
        />
      );
    }
    if (exercise.type === 'E04') {
      return (
        <MatchPairs
          key={session.step}
          exercise={exercise}
          words={wordsOf(exercise.wordIds)}
          match={session.match}
          result={session.result}
          settings={settings}
          onMatch={match}
          onNext={goNext}
        />
      );
    }
    if ('tiles' in exercise) {
      const sentence = data.sentences.find((s) => s.id === exercise.sentenceId);
      if (!sentence) return null;
      return (
        <TileOrder
          key={session.step}
          exercise={exercise}
          sentence={sentence}
          words={data.known}
          result={session.result}
          settings={settings}
          onCheck={order}
          onNext={goNext}
        />
      );
    }
    const word = findWord(exercise.wordId);
    if (!word) return null;
    if (exercise.type === 'E07') {
      const sentence = data.sentences.find((s) => s.id === exercise.sentenceId);
      if (!sentence) return null;
      return (
        <ClozeCheck
          key={session.step}
          exercise={exercise}
          sentence={sentence}
          word={word}
          options={wordsOf(exercise.options)}
          result={session.result}
          settings={settings}
          onCheck={check}
          onNext={goNext}
        />
      );
    }
    return exercise.type === 'E01' ? (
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
        type={exercise.type}
        word={word}
        options={wordsOf(exercise.options)}
        result={session.result}
        settings={settings}
        onCheck={check}
        onNext={goNext}
      />
    );
  };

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
      {renderStep()}
      {leaving && <ExitDialog saved={saved} onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </div>
  );
}

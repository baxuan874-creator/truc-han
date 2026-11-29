import { useEffect, useState } from 'react';
import { isListenPaused } from '../../core/audio/listenPause';
import { speaker } from '../../core/audio/speech';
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
  const lesson = useLesson(data);
  const { exercises, state, saved, check, order, match, goNext, restart, pauseListening } = lesson;
  const [leaving, setLeaving] = useState(false);

  // Rời bài thì ngừng đọc.
  useEffect(() => () => speaker.stop(), []);

  if (!state) return <p className={styles.loading}>Đang mở bài…</p>;
  const { session, settings, pausedUntil } = state;
  const quiet = isListenPaused(pausedUntil, Date.now());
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
          autoPlay={!quiet}
          onCheck={order}
          onSkip={pauseListening}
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
        autoPlay={!quiet}
        onNext={goNext}
      />
    ) : (
      <ChoiceCheck
        key={session.step}
        exercise={exercise}
        word={word}
        options={wordsOf(exercise.options)}
        result={session.result}
        settings={settings}
        autoPlay={!quiet}
        onCheck={check}
        onSkip={pauseListening}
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
      {quiet && exercise && (
        <p className={styles.notice} role="status">
          🔇 Câu nghe đang tắt trong 15 phút.
        </p>
      )}
      {renderStep()}
      {leaving && <ExitDialog saved={saved} onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </div>
  );
}

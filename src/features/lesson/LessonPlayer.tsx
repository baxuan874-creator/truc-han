import { useEffect, useState } from 'react';
import { isPaused } from '../../core/audio/listenPause';
import { player } from '../../core/audio/player';
import type { LessonData } from '../../core/content/repo';
import { isSpeaking } from '../../core/lesson/exercise';
import { mistakesOf } from '../../core/lesson/mistakes';
import { retriesLeft } from '../../core/lesson/retry';
import { currentExercise } from '../../core/lesson/session';
import { progressOf, summarize } from '../../core/lesson/summary';
import { SpeakStep } from '../speak/SpeakStep';
import { ChoiceCheck } from './ChoiceCheck';
import { ClozeCheck } from './ClozeCheck';
import { ExitDialog } from './ExitDialog';
import styles from './lesson.module.css';
import { MatchPairs } from './MatchPairs';
import { RetriesLeft } from './retryNote';
import { SummaryScreen } from './SummaryScreen';
import { TileOrder } from './TileOrder';
import { TopBar } from './TopBar';
import { useLesson } from './useLesson';
import { WordCard } from './WordCard';

export function LessonPlayer({ data, onLeave }: { data: LessonData; onLeave: () => void }) {
  const lesson = useLesson(data);
  const { state, saved, addedCards, check, order, match, goNext, rate, restart, pause } = lesson;
  const [leaving, setLeaving] = useState(false);

  // Rời bài thì ngừng đọc.
  useEffect(() => () => player.stop(), []);

  if (!state) return <p className={styles.loading}>Đang mở bài…</p>;
  const { session, exercises, settings, pauses } = state;
  const quiet = isPaused(pauses.listen, Date.now());
  const mute = isPaused(pauses.speak, Date.now());
  const exercise = currentExercise(session, exercises);
  const findWord = (id: string) => data.known.find((w) => w.id === id);
  const wordsOf = (ids: string[]) => ids.flatMap((id) => findWord(id) ?? []);

  const renderStep = () => {
    if (!exercise) {
      return (
        <SummaryScreen
          summary={summarize(session, exercises)}
          words={data.known}
          addedCards={addedCards}
          noted={mistakesOf(exercises, session).length}
          onRestart={restart}
          onLeave={onLeave}
        />
      );
    }
    if (isSpeaking(exercise)) {
      const word = exercise.kind === 'word' ? findWord(exercise.targetId) : undefined;
      const sentence = data.sentences.find((s) => s.id === exercise.targetId);
      const target = word
        ? { zh: word.hanzi, pinyin: word.pinyin, meaning: word.vi[0] ?? '' }
        : sentence && { zh: sentence.zh, pinyin: sentence.pinyin, meaning: sentence.vi };
      if (!target) return null;
      return (
        <SpeakStep
          key={session.step}
          machine={exercise.type === 'E13'}
          {...target}
          settings={settings}
          autoPlay={!quiet}
          skipLabel="Hiện chưa nói được"
          onSkip={() => pause('speak')}
          onRate={rate}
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
          onSkip={() => pause('listen')}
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
        onSkip={() => pause('listen')}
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
      {mute && exercise && (
        <p className={styles.notice} role="status">
          🤐 Câu nói đang tắt trong 15 phút.
        </p>
      )}
      <RetriesLeft value={retriesLeft(session.retries[exercise?.id ?? ''] ?? 0)}>
        {renderStep()}
      </RetriesLeft>
      {leaving && <ExitDialog saved={saved} onStay={() => setLeaving(false)} onLeave={onLeave} />}
    </div>
  );
}

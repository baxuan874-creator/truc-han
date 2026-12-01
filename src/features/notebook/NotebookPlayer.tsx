import buttons from '../../app/button.module.css';
import { ALL_WORDS } from '../../core/content/repo';
import { reviewRound } from '../../core/daily/rounds';
import { listeningIds } from '../../core/notebook/round';
import { retriesLeft } from '../../core/lesson/retry';
import { reviewProgress } from '../../core/srs/session';
import { RoundReward } from '../daily/RoundReward';
import { ChoiceCheck } from '../lesson/ChoiceCheck';
import { ClozeCheck } from '../lesson/ClozeCheck';
import lessonStyles from '../lesson/lesson.module.css';
import { RetriesLeft, RetryPlace } from '../lesson/retryNote';
import { TileOrder } from '../lesson/TileOrder';
import { TopBar } from '../lesson/TopBar';
import { WordCard } from '../lesson/WordCard';
import { NotebookSummary } from './NotebookSummary';
import { useNoteRound } from './useNoteRound';

const WORDS = new Map(ALL_WORDS.map((w) => [w.id, w]));

export function NotebookPlayer({ onLeave }: { onLeave: () => void }) {
  const round = useNoteRound();
  const { state, failed, saved, check, order, goNext, learnAgain, skipListening } = round;

  const message = (text: string) => (
    <div className={lessonStyles.missing}>
      <p>{text}</p>
      <button type="button" className={buttons.button} onClick={onLeave}>
        Về tab Ôn
      </button>
    </div>
  );
  if (failed) return message('⚠️ Không đọc được sổ lỗi trên máy này.');
  if (!state) return <p className={lessonStyles.loading}>Đang mở sổ lỗi…</p>;
  const { session, items, settings, graded, taught, quiet, start } = state;
  if (items.size === 0) return message('Không có lỗi nào cần ôn lúc này.');
  const item = items.get(session.queue[0] ?? '');

  const renderStep = () => {
    if (!item) {
      const made = reviewRound('notebook', session, listeningIds(items.values()));
      return (
        <NotebookSummary
          session={session}
          items={items}
          graded={graded}
          reward={<RoundReward round={made} since={start} />}
          onLeave={onLeave}
        />
      );
    }
    const { entry, exercise, word, sentence, known, relearn } = item;
    if (relearn && word && !taught.includes(entry.id)) {
      return (
        <WordCard
          key={`xem-${entry.id}`}
          title="Từ hay quên: xem lại"
          word={word}
          example={relearn.example}
          settings={settings}
          autoPlay={!quiet}
          onNext={() => learnAgain(entry.id)}
        />
      );
    }
    if ('tiles' in exercise) {
      return (
        sentence && (
          <TileOrder
            key={session.step}
            exercise={exercise}
            sentence={sentence}
            words={known}
            result={session.result}
            settings={settings}
            autoPlay
            onCheck={order}
            onSkip={skipListening}
            onNext={goNext}
          />
        )
      );
    }
    if (!word) return null;
    const options = exercise.options.flatMap((id) => WORDS.get(id) ?? []);
    if (exercise.type === 'E07') {
      return (
        sentence && (
          <ClozeCheck
            key={session.step}
            exercise={exercise}
            sentence={sentence}
            word={word}
            options={options}
            result={session.result}
            settings={settings}
            onCheck={check}
            onNext={goNext}
          />
        )
      );
    }
    return (
      <ChoiceCheck
        key={session.step}
        exercise={exercise}
        word={word}
        options={options}
        result={session.result}
        settings={settings}
        autoPlay
        onCheck={check}
        onSkip={skipListening}
        onNext={goNext}
      />
    );
  };

  return (
    <div className={lessonStyles.screen}>
      <TopBar progress={reviewProgress(session)} onExit={onLeave} />
      {!saved && (
        <p className={lessonStyles.warning} role="alert">
          ⚠️ Chưa lưu được sổ lỗi trên máy này.
        </p>
      )}
      <RetryPlace value="lượt">
        <RetriesLeft value={retriesLeft(session.retries[item?.entry.id ?? ''] ?? 0)}>
          {renderStep()}
        </RetriesLeft>
      </RetryPlace>
    </div>
  );
}

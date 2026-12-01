import buttons from '../../app/button.module.css';
import { ALL_WORDS } from '../../core/content/repo';
import { reviewRound } from '../../core/daily/rounds';
import { retriesLeft } from '../../core/lesson/retry';
import { dayLabel } from '../../core/srs/day';
import { reviewProgress } from '../../core/srs/session';
import { RoundReward } from '../daily/RoundReward';
import { ChoiceCheck } from '../lesson/ChoiceCheck';
import lessonStyles from '../lesson/lesson.module.css';
import { RetriesLeft, RetryPlace } from '../lesson/retryNote';
import { TopBar } from '../lesson/TopBar';
import { RecallCard } from './RecallCard';
import { ReviewSummary } from './ReviewSummary';
import { useReview } from './useReview';

const WORDS = new Map(ALL_WORDS.map((w) => [w.id, w]));

export function ReviewPlayer({ onLeave }: { onLeave: () => void }) {
  const { state, failed, saved, check, goNext, rate, skipListening } = useReview();

  const message = (text: string) => (
    <div className={lessonStyles.missing}>
      <p>{text}</p>
      <button type="button" className={buttons.button} onClick={onLeave}>
        Về tab Ôn
      </button>
    </div>
  );
  if (failed) return message('⚠️ Không đọc được thẻ ôn trên máy này.');
  if (!state) return <p className={lessonStyles.loading}>Đang mở lượt ôn…</p>;
  const { session, items, settings, today, nextDue, start } = state;
  if (items.size === 0) {
    return message('Không có thẻ nào cần ôn lúc này.');
  }
  const item = items.get(session.queue[0] ?? '');
  const due = item && session.result ? nextDue[item.id] : undefined;

  const renderStep = () => {
    if (!item) {
      const listening = new Set([...items.values()].flatMap((i) => (i.listening ? i.id : [])));
      return (
        <ReviewSummary
          session={session}
          nextDue={nextDue}
          today={today}
          reward={<RoundReward round={reviewRound('review', session, listening)} since={start} />}
          onLeave={onLeave}
        />
      );
    }
    if (!item.exercise) {
      return (
        <RecallCard key={session.step} word={item.word} settings={settings} onRate={rate} />
      );
    }
    return (
      <ChoiceCheck
        key={session.step}
        exercise={item.exercise}
        word={item.word}
        options={item.exercise.options.flatMap((id) => WORDS.get(id) ?? [])}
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
          ⚠️ Chưa lưu được lịch ôn trên máy này.
        </p>
      )}
      {due && (
        <p className={lessonStyles.notice} role="status">
          📅 Gặp lại thẻ này: {dayLabel(due, today).toLocaleLowerCase('vi')}.
        </p>
      )}
      <RetryPlace value="lượt">
        <RetriesLeft value={retriesLeft(session.retries[item?.id ?? ''] ?? 0)}>
          {renderStep()}
        </RetriesLeft>
      </RetryPlace>
    </div>
  );
}

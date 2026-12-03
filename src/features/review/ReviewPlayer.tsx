import buttons from '../../app/button.module.css';
import { ALL_WORDS, UNITS } from '../../core/content/repo';
import { reviewRound } from '../../core/daily/rounds';
import { dropsByUnit, unitIndexOf } from '../../core/garden/water';
import { retriesLeft } from '../../core/lesson/retry';
import { dayLabel } from '../../core/srs/day';
import { isFirstTry, reviewProgress } from '../../core/srs/session';
import { RoundReward } from '../daily/RoundReward';
import { ChoiceCheck } from '../lesson/ChoiceCheck';
import lessonStyles from '../lesson/lesson.module.css';
import { RetriesLeft, RetryPlace } from '../lesson/retryNote';
import { TopBar } from '../lesson/TopBar';
import { TypePinyin } from '../lesson/TypePinyin';
import { WriteStep } from '../write/WriteStep';
import { RecallCard } from './RecallCard';
import { ReviewSummary } from './ReviewSummary';
import { useReview } from './useReview';

const WORDS = new Map(ALL_WORDS.map((w) => [w.id, w]));

export function ReviewPlayer({ onLeave }: { onLeave: () => void }) {
  const review = useReview();
  const { state, failed, saved, check, goNext, rate, skipListening } = review;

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
  // Đúng ngay lần đầu và đã lưu được thì cây của unit đó được một giọt.
  const drop =
    item && due && session.result?.correct && isFirstTry(session)
      ? unitIndexOf(UNITS, item.word.id) + 1
      : 0;

  const renderStep = () => {
    if (!item) {
      const listening = new Set([...items.values()].flatMap((i) => (i.listening ? i.id : [])));
      return (
        <ReviewSummary
          session={session}
          nextDue={nextDue}
          today={today}
          drops={dropsByUnit(
            UNITS,
            Object.keys(nextDue).flatMap((id) =>
              session.missed.includes(id) ? [] : (items.get(id)?.word.id ?? []),
            ),
          )}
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
    if (item.exercise.type === 'E15') {
      return (
        <TypePinyin
          key={session.step}
          word={item.word}
          ask="meaning"
          result={session.result}
          settings={settings}
          onCheck={review.type}
          onNext={goNext}
        />
      );
    }
    if (item.exercise.type === 'E14') {
      return (
        <WriteStep
          key={session.step}
          word={item.word}
          mode="recall"
          chars={item.exercise.chars}
          onDone={review.written}
          onSkip={review.skip}
        />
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
          {drop > 0 && `💧 Tưới 1 giọt cho cây Unit ${drop}. `}📅 Gặp lại thẻ này: {dayLabel(due, today).toLocaleLowerCase('vi')}.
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

// Tính lịch ôn bằng FSRS (thư viện ts-fsrs). Chỉ file này biết tới thư viện.
import { createEmptyCard, fsrs, generatorParameters, Rating, type Card } from 'ts-fsrs';
import type { StudyCard } from './card';
import { addDays, dateToDay, dayToDate, type Day } from './day';
import { SRS } from './rules';

const engine = fsrs(
  generatorParameters({
    request_retention: SRS.retention,
    enable_fuzz: false,
    // Không có bước học vài phút: mọi lịch hẹn cách ít nhất một ngày.
    enable_short_term: false,
  }),
);

/** Thẻ sau một lần ôn: nhớ thì giãn lịch ra, quên thì hẹn gần lại. */
export function reviewCard(card: StudyCard, correct: boolean, today: Day): StudyCard {
  // Máy bị chỉnh lùi ngày thì coi như vẫn là ngày ôn trước, tránh khoảng cách âm.
  const day = card.lastReview && card.lastReview > today ? card.lastReview : today;
  const now = dayToDate(day);
  const input: Card = {
    ...createEmptyCard(now),
    due: dayToDate(card.due),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduledDays,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state as Card['state'],
  };
  if (card.lastReview) input.last_review = dayToDate(card.lastReview);
  const next = engine.next(input, now, correct ? Rating.Good : Rating.Again).card;
  const due = dateToDay(next.due);
  const tomorrow = addDays(day, 1);
  return {
    ...card,
    due: due > tomorrow ? due : tomorrow,
    lastReview: day,
    stability: next.stability,
    difficulty: next.difficulty,
    scheduledDays: next.scheduled_days,
    reps: next.reps,
    lapses: next.lapses,
    state: next.state as StudyCard['state'],
  };
}

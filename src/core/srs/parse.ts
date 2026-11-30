// Đọc thẻ và lần trả lời từ file sao lưu; sai kiểu thì trả null.
import { isRecord } from '../settings/settings';
import { CARD_KINDS, cardId, type Attempt, type StudyCard } from './card';
import { isDay } from './day';

const isAmount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isText = (value: unknown): value is string => typeof value === 'string' && value !== '';

export function parseCard(raw: unknown): StudyCard | null {
  if (!isRecord(raw)) return null;
  const { id, wordId, kind, due, createdAt, lastReview, state } = raw;
  const { stability, difficulty, scheduledDays, reps, lapses } = raw;
  const known = CARD_KINDS.find((k) => k === kind);
  if (!known || !isText(wordId) || id !== cardId(wordId, known)) return null;
  if (!isDay(due) || !isDay(createdAt) || !(lastReview === null || isDay(lastReview))) return null;
  if (!isAmount(stability) || !isAmount(difficulty) || !isAmount(scheduledDays)) return null;
  if (!isAmount(reps) || !isAmount(lapses)) return null;
  if (state !== 0 && state !== 1 && state !== 2 && state !== 3) return null;
  return {
    id: cardId(wordId, known),
    wordId,
    kind: known,
    due,
    createdAt,
    lastReview,
    stability,
    difficulty,
    scheduledDays,
    reps,
    lapses,
    state,
  };
}

export function parseAttempt(raw: unknown): Attempt | null {
  if (!isRecord(raw)) return null;
  const { id, cardId: card, wordId, day, at, correct, source } = raw;
  if (typeof id !== 'number' || !Number.isInteger(id) || id < 1) return null;
  if (!isText(card) || !isText(wordId) || !isDay(day) || !isText(at)) return null;
  if (typeof correct !== 'boolean' || (source !== 'review' && source !== 'lesson')) return null;
  return { id, cardId: card, wordId, day, at, correct, source };
}

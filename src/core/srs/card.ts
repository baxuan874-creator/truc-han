// Thẻ ôn của người học. Mỗi từ có tối đa ba thẻ, mỗi thẻ một lịch riêng.
import type { Word } from '../content/types';
import { clearAlone } from '../generator/wordExercises';
import { addDays, type Day } from './day';

/** read: nhìn chữ → nghĩa; listen: nghe → nghĩa; recall: nghĩa → nói hoặc gõ; write: viết tay. */
export const CARD_KINDS = ['read', 'listen', 'recall', 'write'] as const;
export type CardKind = (typeof CARD_KINDS)[number];

export const KIND_LABELS: Record<CardKind, string> = {
  read: 'Nhìn chữ',
  listen: 'Nghe',
  recall: 'Nhớ và nói, gõ',
  write: 'Viết chữ',
};

/** Mở sau, khi nhận mặt chữ đã vững. */
export const LATER_KINDS: readonly CardKind[] = ['recall', 'write'];

/** Một dòng của bảng cards. Các số từ stability trở xuống là trạng thái FSRS. */
export type StudyCard = {
  id: string; // cardId(wordId, kind)
  wordId: string;
  kind: CardKind;
  due: Day; // ngày hẹn ôn
  createdAt: Day;
  lastReview: Day | null;
  stability: number;
  difficulty: number;
  scheduledDays: number; // khoảng cách đã hẹn ở lần ôn trước
  reps: number;
  lapses: number; // số lần quên
  state: 0 | 1 | 2 | 3; // mới, đang học, ôn, học lại
};

/** Một lần trả lời đầu tiên trong ngày của một thẻ (bảng attempts). */
export type Attempt = {
  id?: number;
  cardId: string;
  wordId: string;
  day: Day;
  at: string; // ISO
  correct: boolean;
  source: 'review' | 'lesson'; // tab Ôn hay ôn nhanh đầu bài
};

export const cardId = (wordId: string, kind: CardKind): string => `${wordId}#${kind}`;

/** Thẻ vừa tạo hẹn vào ngày hôm sau. */
export const newCard = (wordId: string, kind: CardKind, today: Day): StudyCard => ({
  id: cardId(wordId, kind),
  wordId,
  kind,
  due: addDays(today, 1),
  createdAt: today,
  lastReview: null,
  stability: 0,
  difficulty: 0,
  scheduledDays: 0,
  reps: 0,
  lapses: 0,
  state: 0,
});

/** Thẻ mở ngay khi học xong từ. Trợ từ, hậu tố không có thẻ nghe vì đọc lẻ dễ sai. */
export const startingKinds = (word: Word): CardKind[] =>
  clearAlone(word) ? ['read', 'listen'] : ['read'];

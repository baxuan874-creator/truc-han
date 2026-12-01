// Đọc ghi thẻ ôn. Mỗi thay đổi lịch đi cùng một dòng attempts trong một giao dịch.
// Lỗi sai ghi vào sổ trong cùng giao dịch đó.
import type { Word } from '../content/types';
import type { Mistake } from '../notebook/entry';
import type { Outcome } from '../path/progress';
import { cardId, newCard, startingKinds, type Attempt, type StudyCard } from '../srs/card';
import { dayOf } from '../srs/day';
import { isDue } from '../srs/queue';
import { SRS } from '../srs/rules';
import { reviewCard } from '../srs/scheduler';
import type { TrucHanDb } from './db';
import { addMistakes } from './noteRepo';
import { saveOutcome } from './progressRepo';

export const loadCards = (db: TrucHanDb): Promise<StudyCard[]> => db.cards.toArray();

/** Số thẻ đã ôn ở tab Ôn trong ngày, để tính giới hạn. */
export const countReviewed = (db: TrucHanDb, now: Date): Promise<number> =>
  db.attempts
    .where('day')
    .equals(dayOf(now))
    .filter((a) => a.source === 'review')
    .count();

/**
 * Ghi kết quả một thẻ và trả thẻ với lịch mới. Thẻ không còn đến hạn (đã chấm rồi,
 * chẳng hạn ở thẻ trình duyệt khác) thì giữ nguyên và trả null.
 */
export function gradeCard(
  db: TrucHanDb,
  id: string,
  correct: boolean,
  now: Date,
  source: Attempt['source'],
): Promise<StudyCard | null> {
  const today = dayOf(now);
  return db.transaction('rw', db.cards, db.attempts, db.notebook, async () => {
    const card = await db.cards.get(id);
    if (!card || !isDue(card, today)) return null;
    const next = reviewCard(card, correct, today);
    await db.cards.put(next);
    await db.attempts.add({
      cardId: id,
      wordId: card.wordId,
      day: today,
      at: now.toISOString(),
      correct,
      source,
    });
    // Lỗi trong bài học được ghi một lượt ở recordLesson.
    if (!correct && source === 'review') {
      await addMistakes(db, [{ id: card.wordId, type: 'word' }], today);
    }
    // Nhận mặt chữ đã vững thì mở thẻ nhớ – nói.
    if (next.kind === 'read' && correct && next.scheduledDays >= SRS.recallAfterDays) {
      const recall = cardId(card.wordId, 'recall');
      if (!(await db.cards.get(recall))) {
        await db.cards.add(newCard(card.wordId, 'recall', today));
      }
    }
    return next;
  });
}

export type Reviewed = { wordId: string; correct: boolean };

/**
 * Ghi lại một bài vừa học xong: tạo thẻ cho từ mới (thẻ đã có thì giữ nguyên lịch),
 * chấm thẻ đọc của từ cũ đã ôn đầu bài nếu đang đến hạn, ghi lỗi vào sổ,
 * đánh dấu bài đã xong trên lộ trình (outcome). Trả số thẻ mới tạo.
 */
export function recordLesson(
  db: TrucHanDb,
  words: readonly Word[],
  reviewed: readonly Reviewed[],
  now: Date,
  mistakes: readonly Mistake[] = [],
  outcome?: Outcome,
): Promise<number> {
  const today = dayOf(now);
  const tables = [db.cards, db.attempts, db.notebook, db.lessonProgress];
  return db.transaction('rw', tables, async () => {
    const wanted = words.flatMap((word) =>
      startingKinds(word).map((kind) => newCard(word.id, kind, today)),
    );
    const existing = await db.cards.bulkGet(wanted.map((c) => c.id));
    const missing = wanted.filter((_, i) => !existing[i]);
    await db.cards.bulkAdd(missing);
    for (const item of reviewed) {
      await gradeCard(db, cardId(item.wordId, 'read'), item.correct, now, 'lesson');
    }
    await addMistakes(db, mistakes, today);
    if (outcome) await saveOutcome(db, outcome, today);
    return missing.length;
  });
}

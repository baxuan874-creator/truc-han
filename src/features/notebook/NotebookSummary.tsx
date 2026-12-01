import type { ReactNode } from 'react';
import buttons from '../../app/button.module.css';
import { formatDuration } from '../../core/lesson/summary';
import { isOpen, NOTE, type NoteEntry } from '../../core/notebook/entry';
import type { NoteItem } from '../../core/notebook/round';
import { resultLine } from '../../core/mascot/mood';
import { reviewSummary, type ReviewSession } from '../../core/srs/session';
import { Cheer } from '../mascot/Cheer';
import lessonStyles from '../lesson/lesson.module.css';
import { ScoreStats } from '../lesson/ScoreStats';
import summaryStyles from '../lesson/summary.module.css';
import reviewStyles from '../review/review.module.css';

type Props = {
  session: ReviewSession;
  items: Map<string, NoteItem>;
  graded: Record<string, NoteEntry>;
  reward: ReactNode; // XP, chuỗi, nhiệm vụ
  onLeave: () => void;
};

const stateOf = (entry: NoteEntry) => {
  if (!isOpen(entry)) return '✓ Ra khỏi sổ';
  if (entry.clears === 0) return '✗ Còn trong sổ';
  return `✓ Đúng ${entry.clears}/${NOTE.clearDays}`;
};

/** Kết thúc lượt ôn từ lỗi: điểm và tình trạng từng mục. */
export function NotebookSummary({ session, items, graded, reward, onLeave }: Props) {
  const score = reviewSummary(session);
  return (
    <>
      <div className={lessonStyles.body}>
        <h1 className={summaryStyles.done}>🎉 Ôn xong!</h1>
        <Cheer line={resultLine(score.firstTry, score.graded)} />
        {session.cards.length > 0 && (
          <ScoreStats {...score} time={formatDuration(session.elapsedMs)} />
        )}
        {reward}
        <ul className={reviewStyles.days}>
          {Object.values(graded).map((entry) => {
            const item = items.get(entry.id);
            return (
              <li key={entry.id}>
                <span lang="zh-CN" className={reviewStyles.hanzi}>
                  {item?.word?.hanzi ?? item?.sentence?.zh}
                </span>
                <span>{stateOf(entry)}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <div className={lessonStyles.footer}>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onLeave}>
          Về tab Ôn
        </button>
      </div>
    </>
  );
}

import { useState } from 'react';
import buttons from '../../app/button.module.css';
import { shortMeaning } from '../../core/content/meaning';
import type { Word } from '../../core/content/types';
import type { MatchExercise } from '../../core/lesson/exercise';
import type { Match, Result, Triple } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { FeedbackBar } from './FeedbackBar';
import lesson from './lesson.module.css';
import styles from './match.module.css';

type Column = keyof Triple;
type Picks = Partial<Triple>;

type Props = {
  exercise: MatchExercise;
  words: Word[];
  match: Match;
  result: Result | null;
  settings: Settings;
  onMatch: (triple: Triple) => void;
  onNext: () => void;
};

/** E04: chạm mỗi cột một ô; đủ ba ô thì chấm ngay. Cột pinyin luôn hiện vì là đề bài. */
export function MatchPairs(props: Props) {
  const { exercise, words, match, result, settings, onMatch, onNext } = props;
  const [picks, setPicks] = useState<Picks>({});
  const [missed, setMissed] = useState(false);
  const byId = new Map(words.map((word) => [word.id, word]));

  const tap = (column: Column, id: string) => {
    const next: Picks = { ...picks, [column]: picks[column] === id ? undefined : id };
    const { hanzi, pinyin, meaning } = next;
    if (hanzi && pinyin && meaning) {
      setMissed(hanzi !== pinyin || hanzi !== meaning);
      setPicks({});
      onMatch({ hanzi, pinyin, meaning });
    } else {
      setMissed(false);
      setPicks(next);
    }
  };

  const columns: { key: Column; label: string; ids: string[]; text: (w: Word) => string }[] = [
    { key: 'hanzi', label: 'Chữ', ids: exercise.wordIds, text: (w) => w.hanzi },
    { key: 'pinyin', label: 'Pinyin', ids: exercise.pinyinOrder, text: (w) => w.pinyin },
    {
      key: 'meaning',
      label: 'Nghĩa',
      ids: exercise.meaningOrder,
      text: (w) => shortMeaning(w.vi[0] ?? ''),
    },
  ];

  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>Ghép chữ – pinyin – nghĩa</h1>
        <p className={styles.note} role="status">
          {missed
            ? '✗ Chưa khớp, thử lại.'
            : `Chạm mỗi cột một ô. Đã ghép ${match.done.length}/${exercise.wordIds.length}.`}
        </p>
        <div className={styles.board}>
          {columns.map((column) => (
            <div key={column.key} className={styles.column} role="group" aria-label={column.label}>
              {column.ids.map((id) => {
                const word = byId.get(id);
                if (!word) return null;
                const done = match.done.includes(id);
                const picked = picks[column.key] === id;
                return (
                  <button
                    key={id}
                    type="button"
                    lang={column.key === 'hanzi' ? 'zh-CN' : undefined}
                    className={[
                      buttons.button,
                      styles.cell,
                      column.key === 'hanzi' ? styles.hanzi : '',
                      picked ? lesson.picked : '',
                      done ? styles.done : '',
                    ].join(' ')}
                    aria-pressed={picked}
                    disabled={done}
                    onClick={() => tap(column.key, id)}
                  >
                    {done && (
                      <span className={styles.tick} aria-label="đã ghép">
                        ✓
                      </span>
                    )}
                    {column.text(word)}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      {result && (
        <FeedbackBar
          verdict={result.correct ? 'Ghép đúng hết' : 'Có cặp ghép nhầm'}
          correct={result.correct}
          words={words.filter((word) => match.wrong.includes(word.id))}
          settings={settings}
          onNext={onNext}
        />
      )}
    </>
  );
}

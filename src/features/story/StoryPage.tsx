import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { findStory, wordsKnownAt } from '../../core/content/repo';
import { db } from '../../core/db/db';
import { countStory } from '../../core/db/dailyRepo';
import { saveResult } from '../../core/db/storyRepo';
import { addScores, dialogueScore, progressOf } from '../../core/story/play';
import type { Score } from '../../core/story/quiz';
import { piecesOf, type TokenPiece } from '../../core/story/tokens';
import { dayOf } from '../../core/srs/day';
import { storyUnlocked } from '../../core/story/readable';
import { useGate } from '../lesson/useGate';
import { useSettings } from '../profile/useSettings';
import { announceDaily } from '../daily/useDaily';
import { DialogueChoice } from './DialogueChoice';
import { StoryLineView } from './StoryLineView';
import { StoryQuiz } from './StoryQuiz';
import styles from './story.module.css';
import { WordSheet } from './WordSheet';

type Phase = 'read' | 'quiz' | 'done';

/** Trang truyện: đọc, nghe, chọn lời thoại (E16), hết truyện thì làm câu hỏi hiểu bài (E17). */
export function StoryPage() {
  const { storyId = '' } = useParams();
  const story = useMemo(() => findStory(storyId), [storyId]);
  const { settings } = useSettings();
  const gate = useGate(storyId, (path) => !story || storyUnlocked(path, story));
  const [phase, setPhase] = useState<Phase>('read');
  const [showMeaning, setShowMeaning] = useState(false);
  const [active, setActive] = useState<{ key: string; piece: TokenPiece } | null>(null);
  const [results, setResults] = useState<boolean[]>([]); // đúng sai từng chỗ chọn lời thoại
  const [score, setScore] = useState<Score | null>(null); // điểm câu hỏi cuối truyện
  const [saveFailed, setSaveFailed] = useState(false);

  const lines = useMemo(() => {
    if (!story) return [];
    const words = wordsKnownAt(story.unitId);
    return story.lines.map((line) => ({ line, pieces: piecesOf(line, words, story.names ?? []) }));
  }, [story]);

  useEffect(() => {
    document.title = `${story?.title ?? 'Truyện'} · Trúc Hán`;
    window.scrollTo(0, 0);
  }, [story]);

  const finish = (result: Score) => {
    setScore(result);
    setPhase('done');
    if (!story) return;
    const now = new Date();
    saveResult(db, story.id, { day: dayOf(now), ...addScores(dialogueScore(results), result) })
      .then(() => countStory(db, now))
      .then(announceDaily)
      .catch(() => setSaveFailed(true));
  };

  const back = (
    <Link to="/kho" replace className={styles.back}>
      ← Kho
    </Link>
  );
  if (!story) {
    return (
      <div className={styles.screen}>
        <header className={styles.top}>{back}</header>
        <p className={styles.notice}>Không tìm thấy truyện này.</p>
      </div>
    );
  }
  if (!settings || gate === 'loading') return <p className={styles.notice}>Đang mở truyện…</p>;
  if (gate === 'locked') {
    return (
      <div className={styles.screen}>
        <header className={styles.top}>{back}</header>
        <p className={styles.notice}>🔒 Học xong các bài của unit này để mở truyện.</p>
      </div>
    );
  }

  const progress = progressOf(story, results);
  const dialogue = dialogueScore(results);
  const total = score && addScores(dialogue, score);

  return (
    <div className={styles.screen}>
      <header className={styles.top}>{back}</header>
      <h1 className={styles.title}>{story.title}</h1>
      <p className={styles.intro}>{story.intro}</p>
      {phase !== 'quiz' && (
        <>
          <div className={styles.tools}>
            <button
              type="button"
              className={buttons.button}
              aria-pressed={showMeaning}
              onClick={() => setShowMeaning(!showMeaning)}
            >
              {showMeaning ? 'Ẩn nghĩa tiếng Việt' : 'Hiện nghĩa tiếng Việt'}
            </button>
          </div>
          <p className={styles.hint}>Chạm vào một từ để xem nghĩa.</p>
          {lines.slice(0, progress.shown.length).map(({ line, pieces }) => (
            <StoryLineView
              key={line.id}
              line={line}
              pieces={pieces}
              settings={settings}
              showMeaning={showMeaning}
              active={active?.key ?? null}
              onPick={(key, piece) => setActive(active?.key === key ? null : { key, piece })}
            />
          ))}
        </>
      )}
      {phase === 'read' && progress.pending && (
        <DialogueChoice
          key={progress.pending.id}
          line={progress.pending}
          step={progress.step}
          steps={progress.steps}
          settings={settings}
          onNext={(correct) => {
            setActive(null);
            setResults([...results, correct]);
          }}
        />
      )}
      {phase === 'read' && !progress.pending && (
        <div className={styles.footer}>
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            onClick={() => {
              setActive(null);
              setPhase('quiz');
            }}
          >
            Làm câu hỏi hiểu bài
          </button>
        </div>
      )}
      {phase === 'quiz' && <StoryQuiz story={story} onDone={finish} />}
      {phase === 'done' && score && total && (
        <section className={styles.result} role="status">
          <h2>
            Đúng {total.correct}/{total.total}
          </h2>
          <p>
            Lời thoại {dialogue.correct}/{dialogue.total} · Câu hỏi {score.correct}/{score.total}
          </p>
          {total.correct === total.total ? (
            <p>🎋 Bạn hiểu hết truyện rồi.</p>
          ) : (
            <p>Đọc lại truyện, chạm vào từ chưa rõ rồi thử lại nhé.</p>
          )}
          {saveFailed && <p role="alert">⚠️ Chưa lưu được kết quả. Kiểm tra bộ nhớ máy.</p>}
          <button
            type="button"
            className={buttons.button}
            onClick={() => {
              setScore(null);
              setResults([]);
              setSaveFailed(false);
              window.scrollTo(0, 0);
              setPhase('read');
            }}
          >
            Đọc lại từ đầu
          </button>
          {back}
        </section>
      )}
      {phase === 'read' && active && (
        <WordSheet piece={active.piece} settings={settings} onClose={() => setActive(null)} />
      )}
    </div>
  );
}

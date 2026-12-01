import { useMemo, useRef, useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Sentence, Word } from '../../core/content/types';
import { speakRoundResult } from '../../core/daily/rounds';
import { resultLine } from '../../core/mascot/mood';
import { machineRound, speakRound } from '../../core/phonics/speakRound';
import { DEFAULT_SETTINGS, type Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { RoundReward } from '../daily/RoundReward';
import { ExitDialog } from '../lesson/ExitDialog';
import lesson from '../lesson/lesson.module.css';
import summary from '../lesson/summary.module.css';
import { TopBar } from '../lesson/TopBar';
import { Cheer } from '../mascot/Cheer';
import { SpeakStep } from '../speak/SpeakStep';
import styles from './practice.module.css';

type Props = {
  words: readonly Word[];
  sentences: readonly Sentence[];
  seed: string;
  machine?: boolean; // lượt đọc cho máy nghe
  settings?: Settings;
  onAgain: () => void;
  onLeave: () => void;
};

export function SpeakPlayer(props: Props) {
  const { words, sentences, seed, settings = DEFAULT_SETTINGS, onAgain, onLeave } = props;
  const { machine = false } = props;
  const items = useMemo(
    () => (machine ? machineRound(sentences, seed) : speakRound(words, sentences, seed)),
    [machine, words, sentences, seed],
  );
  // Mỗi phần tử là đánh giá của một câu; null là đã bỏ qua.
  const [ratings, setRatings] = useState<(boolean | null)[]>([]);
  const [leaving, setLeaving] = useState(false);
  const item = items[ratings.length];
  const started = useRef(Date.now());

  const rated = ratings.filter((r) => r !== null).length;
  const good = ratings.filter((r) => r === true).length;
  const review = items.filter((_, i) => ratings[i] === false);

  return (
    <div className={lesson.screen}>
      <TopBar
        progress={items.length === 0 ? 1 : ratings.length / items.length}
        onExit={() => (item ? setLeaving(true) : onLeave())}
      />
      {item ? (
        <SpeakStep
          key={item.id}
          machine={machine}
          zh={item.zh}
          pinyin={item.pinyin}
          meaning={item.meaning}
          settings={settings}
          autoPlay
          skipLabel="Bỏ qua câu này"
          onSkip={() => setRatings([...ratings, null])}
          onRate={(value) => setRatings([...ratings, value])}
        />
      ) : (
        <>
          <div className={lesson.body}>
            <h1 className={summary.done}>🎉 Xong lượt đọc!</h1>
            <Cheer line={resultLine(good, rated)} />
            {rated === 0 ? (
              <p className={summary.praise}>Bạn đã bỏ qua cả lượt.</p>
            ) : (
              <dl className={summary.stats}>
                <div>
                  <dt>{machine ? 'Đọc đạt' : 'Bạn thấy giống mẫu'}</dt>
                  <dd>{Math.round((good / rated) * 100)}%</dd>
                  <dd className={summary.sub}>
                    {good}/{rated} câu
                  </dd>
                </div>
              </dl>
            )}
            <RoundReward round={speakRoundResult(ratings, Date.now() - started.current)} />
            {review.length > 0 && (
              <div className={lesson.card}>
                <h2 className={lesson.label}>Câu nên đọc lại</h2>
                <ul className={summary.review}>
                  {review.map((entry) => (
                    <li key={entry.id} className={styles.missed}>
                      <span>
                        <span lang="zh-CN">{entry.zh}</span> {entry.pinyin}
                      </span>
                      <SoundButtons text={entry.zh} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          <div className={lesson.footer}>
            <button type="button" className={buttons.button} onClick={onAgain}>
              Luyện lượt mới
            </button>
            <button
              type="button"
              className={`${buttons.button} ${buttons.primary}`}
              onClick={onLeave}
            >
              Về trang Luyện
            </button>
          </div>
        </>
      )}
      {leaving && (
        <ExitDialog
          saved={false}
          message="Lượt luyện này không được lưu, lần sau bắt đầu lượt mới."
          onStay={() => setLeaving(false)}
          onLeave={onLeave}
        />
      )}
    </div>
  );
}

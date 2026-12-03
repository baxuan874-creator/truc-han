import { useState } from 'react';
import buttons from '../../app/button.module.css';
import type { Sentence, Word } from '../../core/content/types';
import type { TileExercise } from '../../core/lesson/exercise';
import type { Result } from '../../core/lesson/session';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { FeedbackBar } from './FeedbackBar';
import { HanziText } from './HanziText';
import lesson from './lesson.module.css';
import { SkipListening } from './SkipListening';
import styles from './tiles.module.css';

type Props = {
  exercise: TileExercise;
  sentence: Sentence;
  words: Word[]; // để tra pinyin của mảnh chữ Hán
  result: Result | null;
  settings: Settings;
  onCheck: (picks: number[]) => void;
  autoPlay: boolean; // E09: tự đọc khi vừa hiện câu
  onSkip: () => void; // E09: chưa nghe được
  onNext: () => void;
};

const TITLES: Record<TileExercise['type'], string> = {
  E05: 'Xếp thành câu tiếng Trung',
  E06: 'Dịch sang tiếng Việt',
  E09: 'Nghe và xếp lại câu',
  E18: 'Câu này sai. Xếp lại cho đúng',
};

/**
 * E05 (xếp câu tiếng Trung), E06 (dịch sang tiếng Việt), E09 (nghe rồi xếp),
 * E18 (sửa câu sai): chạm mảnh để thêm hoặc bỏ.
 */
export function TileOrder(props: Props) {
  const { exercise, sentence, words, result, settings, autoPlay, onCheck, onSkip, onNext } = props;
  const [picked, setPicked] = useState<number[]>([]);
  const picks = result ? result.choice.split(',').map(Number) : picked;
  const chinese = exercise.type !== 'E06';
  const listening = exercise.type === 'E09';
  // Chế độ "chạm mới hiện" và câu nghe: pinyin chỉ hiện sau khi đã chấm.
  const showPinyin =
    chinese &&
    (result !== null
      ? settings.pinyinMode !== 'hidden'
      : settings.pinyinMode === 'always' && !listening);

  const tile = (index: number, onClick: () => void, used: boolean) => {
    const text = exercise.tiles[index] ?? '';
    const pinyin = showPinyin ? words.find((w) => w.hanzi === text)?.pinyin : undefined;
    return (
      <button
        key={index}
        type="button"
        className={`${buttons.button} ${styles.tile} ${used ? styles.used : ''}`}
        disabled={used}
        aria-disabled={result !== null}
        onClick={() => !result && onClick()}
      >
        <span lang={chinese ? 'zh-CN' : undefined} className={chinese ? styles.hanzi : ''}>
          {text}
        </span>
        {pinyin && (
          <span lang="zh-Latn" className={styles.pinyin}>
            {pinyin}
          </span>
        )}
      </button>
    );
  };

  const verdictLook = result ? (result.correct ? styles.right : styles.wrong) : '';

  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>{TITLES[exercise.type]}</h1>
        {listening ? (
          <SoundButtons text={sentence.zh} large autoPlay={autoPlay} />
        ) : exercise.fix ? (
          <div className={styles.broken}>
            <p className={styles.brokenText}>
              <span aria-hidden="true">✗ </span>
              <span lang="zh-CN">{exercise.fix.wrong}</span>
            </p>
            <p className={styles.brokenMeaning}>Ý muốn nói: {sentence.vi}</p>
          </div>
        ) : chinese ? (
          <p className={lesson.question}>{sentence.vi}</p>
        ) : (
          <>
            <HanziText zh={sentence.zh} pinyin={sentence.pinyin} settings={settings} />
            <SoundButtons text={sentence.zh} />
          </>
        )}
        <div className={`${styles.answer} ${verdictLook}`} role="group" aria-label="Câu của bạn">
          {picks.length === 0 && <span className={styles.empty}>Chạm các mảnh bên dưới</span>}
          {picks.map((index) =>
            tile(index, () => setPicked(picks.filter((i) => i !== index)), false),
          )}
        </div>
        <div className={styles.bank} role="group" aria-label="Các mảnh">
          {exercise.tiles.map((_, index) =>
            tile(index, () => setPicked([...picks, index]), picks.includes(index)),
          )}
        </div>
      </div>
      {result ? (
        <FeedbackBar
          verdict={result.correct ? 'Đúng rồi' : 'Chưa đúng'}
          correct={result.correct}
          sentence={sentence}
          note={exercise.fix?.why}
          settings={settings}
          onNext={onNext}
        />
      ) : (
        <div className={lesson.footer}>
          <button
            type="button"
            className={`${buttons.button} ${buttons.primary}`}
            disabled={picked.length === 0}
            onClick={() => onCheck(picked)}
          >
            Kiểm tra
          </button>
          {listening && <SkipListening onSkip={onSkip} />}
        </div>
      )}
    </>
  );
}

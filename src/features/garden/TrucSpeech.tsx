// Bong bóng dưới cảnh: Trúc phản ứng và nói một câu đã học.
import type { Sentence } from '../../core/content/types';
import type { Reaction } from '../../core/garden/truc';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import styles from './truc.module.css';

type Props = { reaction: Reaction; sentence: Sentence | null; settings: Settings };

export function TrucSpeech({ reaction, sentence, settings }: Props) {
  return (
    <div className={styles.speech} role="status">
      <p className={styles.say}>{reaction.say}</p>
      {sentence ? (
        <>
          <HanziText key={sentence.id} zh={sentence.zh} pinyin={sentence.pinyin} settings={settings} />
          <p className={styles.meaning}>{sentence.vi}</p>
          <SoundButtons key={`s-${sentence.id}`} text={sentence.zh} />
        </>
      ) : (
        <p className={styles.meaning}>Học xong bài đầu tiên, Trúc sẽ nói được tiếng Trung với bạn.</p>
      )}
    </div>
  );
}

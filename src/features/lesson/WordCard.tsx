import buttons from '../../app/button.module.css';
import type { Sentence, Word } from '../../core/content/types';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from './HanziText';
import styles from './lesson.module.css';

type Props = {
  word: Word;
  example: Sentence | undefined;
  settings: Settings;
  autoPlay: boolean;
  title?: string;
  onNext: () => void;
};

/** E01: giới thiệu từ mới; cũng dùng để xem lại từ hay quên. */
export function WordCard(props: Props) {
  const { word, example, settings, autoPlay, title = 'Từ mới', onNext } = props;
  const facts = [
    ['Hán Việt', word.hanViet],
    ['Từ loại', word.pos.join(', ')],
    ['Lượng từ', word.measure?.join(', ')],
  ] as const;

  return (
    <>
      <div className={styles.body}>
        <h1 className={styles.prompt}>{title}</h1>
        <div className={styles.card}>
          <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
          <SoundButtons text={word.hanzi} autoPlay={autoPlay} />
          <p className={styles.meaning}>{word.vi.join('; ')}</p>
          <dl className={styles.facts}>
            {facts.map(
              ([label, value]) =>
                value && (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd lang={label === 'Lượng từ' ? 'zh-CN' : undefined}>{value}</dd>
                  </div>
                ),
            )}
          </dl>
        </div>
        {example && (
          <div className={styles.card}>
            <h2 className={styles.label}>Ví dụ</h2>
            <HanziText zh={example.zh} pinyin={example.pinyin} settings={settings} />
            <SoundButtons text={example.zh} />
            <p className={styles.translation}>{example.vi}</p>
          </div>
        )}
      </div>
      <div className={styles.footer}>
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={onNext}>
          Tiếp tục
        </button>
      </div>
    </>
  );
}

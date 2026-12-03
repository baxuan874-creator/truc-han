import type { GrammarEntry } from '../../core/content/repo';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import styles from './grammar.module.css';

type Props = { entry: GrammarEntry; settings: Settings };

/** Công thức, giải thích, ví dụ, lỗi hay mắc của một điểm ngữ pháp. */
export function GrammarBody({ entry, settings }: Props) {
  const { point, examples } = entry;
  return (
    <div className={styles.stack}>
      <p className={styles.pattern}>{point.pattern}</p>
      <p className={styles.explain}>{point.explainVi}</p>
      <h2 className={styles.heading}>Ví dụ</h2>
      {examples.map((s) => (
        <div key={s.id} className={styles.card}>
          <HanziText zh={s.zh} pinyin={s.pinyin} settings={settings} />
          <SoundButtons text={s.zh} />
          <p className={styles.meaning}>{s.vi}</p>
        </div>
      ))}
      <h2 className={styles.heading}>Lỗi hay mắc</h2>
      <ul className={styles.mistakes}>
        {point.mistakes.map((text) => (
          <li key={text} className={styles.card}>
            {text}
          </li>
        ))}
      </ul>
    </div>
  );
}

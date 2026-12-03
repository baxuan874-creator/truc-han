import { useState } from 'react';
import { findHome } from '../../core/content/repo';
import { isOften, NOTE, type NoteEntry, type NoteType } from '../../core/notebook/entry';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import styles from './notebook.module.css';

const LABELS: Record<NoteType, string> = {
  word: 'Từ',
  E05: 'Xếp câu tiếng Trung',
  E06: 'Dịch câu',
  E09: 'Nghe viết câu',
  E18: 'Sửa câu sai',
};

/** Một dòng của sổ; chạm để xem lại nghĩa, Hán Việt, câu ví dụ. */
export function NoteRow({ entry, settings }: { entry: NoteEntry; settings: Settings }) {
  const [open, setOpen] = useState(false);
  const home = findHome(entry.id);
  const word = home?.words.find((w) => w.id === entry.id);
  const sentence = home?.sentences.find((s) => s.id === entry.id);
  const zh = word?.hanzi ?? sentence?.zh;
  if (!home || !zh) return null;
  const examples = word
    ? home.sentences.filter((s) => s.tokens.includes(word.hanzi)).slice(0, 3)
    : [];

  return (
    <li className={styles.item}>
      <button
        type="button"
        className={styles.head}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span lang="zh-CN" className={styles.hanzi}>
          {zh}
        </span>
        <span className={styles.info}>
          {LABELS[entry.type]} · sai {entry.misses} ngày · ôn đúng {entry.clears}/{NOTE.clearDays}
          {isOften(entry) && <strong> · ⚠️ hay quên</strong>}
        </span>
        <span aria-hidden="true">{open ? '▲' : '▼'}</span>
      </button>
      {open && (
        <div className={styles.detail}>
          {word && (
            <>
              <HanziText zh={word.hanzi} pinyin={word.pinyin} settings={settings} size="large" />
              <SoundButtons text={word.hanzi} />
              <p>{word.vi.join('; ')}</p>
              {word.hanViet && <p className={styles.note}>Hán Việt: {word.hanViet}</p>}
              {word.measure && (
                <p className={styles.note}>
                  Lượng từ: <span lang="zh-CN">{word.measure.join(', ')}</span>
                </p>
              )}
            </>
          )}
          {(sentence ? [sentence] : examples).map((s) => (
            <div key={s.id} className={styles.example}>
              <HanziText zh={s.zh} pinyin={s.pinyin} settings={settings} />
              <SoundButtons text={s.zh} />
              <p>{s.vi}</p>
            </div>
          ))}
        </div>
      )}
    </li>
  );
}

import { useEffect, useState, useSyncExternalStore } from 'react';
import buttons from '../../app/button.module.css';
import { clipLibrary } from '../../core/audio/player';
import { ALL_WORDS, UNITS } from '../../core/content/repo';
import { ALL_SYLLABLES, audioKey, TONES } from '../../core/phonics/syllables';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './profile.module.css';

const SAMPLE = '老师';
const WORDS = ALL_WORDS.map((word) => word.hanzi);
const SENTENCES = UNITS.flatMap((unit) => unit.sentences.map((sentence) => sentence.zh));
const SYLLABLES = ALL_SYLLABLES.flatMap((plain) => TONES.map((tone) => audioKey(plain, tone)));
const TEXTS = [...WORDS, ...SENTENCES, ...SYLLABLES];

/** Tình trạng kho âm thanh và nút tải sẵn để nghe offline. */
export function ClipSection() {
  const status = useSyncExternalStore(clipLibrary.subscribe, clipLibrary.status);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const words = WORDS.filter(clipLibrary.has).length;
  const sentences = SENTENCES.filter(clipLibrary.has).length;
  const syllables = SYLLABLES.filter(clipLibrary.has).length;

  useEffect(() => {
    void clipLibrary.load();
  }, []);

  const download = async () => {
    setBusy(true);
    const result = await clipLibrary.saveAll(TEXTS, (done, total) =>
      setMessage(`Đang tải ${done}/${total}…`),
    );
    setMessage(
      !result
        ? '⚠️ Chưa mở được kho. Kiểm tra mạng rồi thử lại.'
        : result.saved === result.total
          ? `✓ Đã lưu ${result.saved} file âm thanh trên máy.`
          : `⚠️ Mới lưu được ${result.saved}/${result.total} file. Hãy thử lại.`,
    );
    setBusy(false);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Âm thanh thu sẵn</h2>
      <p role="status">
        {status === 'ready'
          ? `✓ Đã nối kho. Có tiếng cho ${words}/${WORDS.length} từ, ${sentences}/${SENTENCES.length} câu và ${syllables}/${SYLLABLES.length} âm tiết.`
          : status === 'unavailable'
            ? '⚠️ Chưa mở được kho âm thanh. Kiểm tra mạng rồi thử lại (đã tải sẵn thì vẫn nghe được).'
            : 'Đang mở kho âm thanh…'}
      </p>
      {status === 'unavailable' && (
        <button type="button" className={buttons.button} onClick={() => void clipLibrary.load()}>
          Thử lại
        </button>
      )}
      {status === 'ready' && (
        <>
          <p>
            Nghe thử: <span lang="zh-CN">{SAMPLE}</span>
          </p>
          <SoundButtons text={SAMPLE} large />
          <button
            type="button"
            className={buttons.button}
            disabled={busy}
            onClick={() => void download()}
          >
            Tải để nghe offline
          </button>
          <p className={styles.note} role="status">
            {message}
          </p>
        </>
      )}
    </section>
  );
}

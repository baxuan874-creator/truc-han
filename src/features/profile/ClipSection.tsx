import { useEffect, useState, useSyncExternalStore } from 'react';
import buttons from '../../app/button.module.css';
import { clipLibrary } from '../../core/audio/player';
import { ALL_WORDS } from '../../core/content/repo';
import { SoundButtons } from '../audio/SoundButtons';
import styles from './profile.module.css';

const SAMPLE = '老师';
const TEXTS = ALL_WORDS.map((word) => word.hanzi);

/** Tình trạng kho bản ghi người thật và nút tải sẵn để nghe offline. */
export function ClipSection() {
  const status = useSyncExternalStore(clipLibrary.subscribe, clipLibrary.status);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const covered = TEXTS.filter(clipLibrary.has).length;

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
          ? `✓ Đã lưu ${result.saved} bản ghi trên máy.`
          : `⚠️ Mới lưu được ${result.saved}/${result.total} bản ghi. Hãy thử lại.`,
    );
    setBusy(false);
  };

  return (
    <section className={styles.section}>
      <h2 className={styles.heading}>Bản ghi người thật</h2>
      <p role="status">
        {status === 'ready'
          ? `✓ Đã nối kho. ${covered}/${TEXTS.length} từ trong khóa học có bản ghi.`
          : status === 'unavailable'
            ? '⚠️ Chưa mở được kho bản ghi, app đang dùng giọng máy.'
            : 'Đang mở kho bản ghi…'}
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
          <SoundButtons text={SAMPLE} source="human" large inVoiceSettings />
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

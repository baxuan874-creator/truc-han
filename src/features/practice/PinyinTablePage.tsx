import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router';
import buttons from '../../app/button.module.css';
import pageStyles from '../../app/TabPage.module.css';
import { clipLibrary, player } from '../../core/audio/player';
import { SYLLABLE_GROUPS } from '../../core/phonics/syllables';
import { useSettings } from '../profile/useSettings';
import styles from './practice.module.css';
import { ToneGuide } from './ToneGuide';
import { TonePanel } from './TonePanel';
import { useSyllable } from './useSyllable';

/** Bảng pinyin: chọn nhóm phụ âm, chạm âm để nghe, đổi thanh ở khung dưới. */
export function PinyinTablePage() {
  const [groupId, setGroupId] = useState(SYLLABLE_GROUPS[0]?.id);
  const syllable = useSyllable();
  const { settings } = useSettings();
  const status = useSyncExternalStore(clipLibrary.subscribe, clipLibrary.status);
  const group = SYLLABLE_GROUPS.find((g) => g.id === groupId);

  useEffect(() => {
    document.title = 'Bảng pinyin · Trúc Hán';
    window.scrollTo(0, 0);
    void clipLibrary.load();
    return () => player.stop();
  }, []);

  return (
    <>
      <Link to="/luyen" className={styles.back}>
        ← Luyện tập
      </Link>
      <h1 className={pageStyles.title}>Bảng pinyin</h1>
      <p className={pageStyles.intro}>
        Chạm một âm để nghe người đọc. So sánh với tiếng Việt chỉ gần đúng, hãy nghe theo mẫu.
      </p>
      <ToneGuide />
      {status === 'unavailable' && (
        <div className={styles.section} role="alert">
          <p>⚠️ Chưa mở được kho bản ghi. Kiểm tra mạng rồi thử lại.</p>
          <button type="button" className={buttons.button} onClick={() => void clipLibrary.load()}>
            Thử lại
          </button>
        </div>
      )}
      <div className={styles.groups} role="group" aria-label="Nhóm phụ âm đầu">
        {SYLLABLE_GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            className={`${styles.chip} ${g.id === groupId ? styles.on : ''}`}
            aria-pressed={g.id === groupId}
            onClick={() => setGroupId(g.id)}
          >
            <span lang="zh-Latn">{g.label}</span>
          </button>
        ))}
      </div>
      {group && (
        <>
          <p className={styles.hint}>💡 {group.hint}</p>
          {group.rows.map((row) => (
            <section key={row.initial} className={styles.section}>
              <h2 className={styles.initial}>{row.initial}</h2>
              <div className={styles.grid}>
                {row.syllables.map((plain) => (
                  <button
                    key={plain}
                    type="button"
                    lang="zh-Latn"
                    className={`${styles.chip} ${plain === syllable.selected ? styles.on : ''}`}
                    aria-pressed={plain === syllable.selected}
                    onClick={() => syllable.select(plain)}
                  >
                    {plain}
                  </button>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
      {syllable.selected && (
        <TonePanel
          {...syllable}
          selected={syllable.selected}
          colored={settings?.toneColors ?? true}
        />
      )}
    </>
  );
}

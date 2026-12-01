import { useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router';
import buttons from '../../app/button.module.css';
import { ALL_WORDS, UNITS } from '../../core/content/repo';
import { charGroups, lookupChar, type CharInfo } from '../../core/write/chars';
import { SoundButtons } from '../audio/SoundButtons';
import { useStrokeData } from './useStrokeData';
import styles from './write.module.css';
import { WritePractice } from './WritePractice';

/**
 * Chữ, pinyin, Hán Việt, nghĩa. Ở bước tự viết chữ vẫn hiện ở đây thì thành chép lại,
 * nên đầu trang chỉ ghi âm và nghĩa; chữ nằm trong ô viết ở hai bước đầu.
 */
function CharHeader({ info }: { info: CharInfo }) {
  const reading = [info.pinyin, info.hanViet].filter(Boolean).join(' · ');
  return (
    <div className={styles.info}>
      <div>
        <h1 className={styles.reading}>{reading}</h1>
        <p className={styles.meaning}>
          {info.from ? (
            <>
              trong từ <span lang="zh-Latn">{info.from.pinyin}</span>: {info.meaning}
            </>
          ) : (
            info.meaning
          )}
        </p>
      </div>
      {/* Chữ đứng trong từ ghép có thể đọc khác khi đứng riêng nên không phát. */}
      {!info.from && <SoundButtons key={info.char} text={info.char} />}
    </div>
  );
}

function Practice({ info, next }: { info: CharInfo; next: string | null }) {
  const { data, failed, retry } = useStrokeData(info.char);
  return (
    <>
      <CharHeader info={info} />
      {data && <WritePractice char={info.char} next={next} data={data} />}
      {!data && !failed && <p className={styles.notice}>Đang tải nét chữ…</p>}
      {failed && (
        <div className={styles.notice} role="alert">
          <p>⚠️ Chưa tải được nét chữ. Kiểm tra mạng rồi thử lại.</p>
          <button type="button" className={buttons.button} onClick={retry}>
            Thử lại
          </button>
        </div>
      )}
    </>
  );
}

/** Trang viết một chữ, toàn màn hình để tay không chạm nhầm thanh tab. */
export function CharPage() {
  const { char = '' } = useParams();
  const found = useMemo(() => lookupChar(charGroups(UNITS, ALL_WORDS), char), [char]);

  useEffect(() => {
    document.title = 'Viết chữ · Trúc Hán';
    window.scrollTo(0, 0);
  }, [char]);

  return (
    <div className={styles.screen}>
      <header className={styles.top}>
        <Link to="/luyen/viet" replace className={styles.back}>
          ← Danh sách chữ
        </Link>
      </header>
      {found ? (
        <Practice key={char} info={found.info} next={found.next} />
      ) : (
        <p className={styles.notice}>Không tìm thấy chữ này.</p>
      )}
    </div>
  );
}

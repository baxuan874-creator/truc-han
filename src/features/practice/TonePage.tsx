import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import pageStyles from '../../app/TabPage.module.css';
import { player } from '../../core/audio/player';
import { useVoiceProfile } from '../speak/useVoiceProfile';
import { Calibration } from './Calibration';
import styles from './practice.module.css';
import { ToneTrainer } from './ToneTrainer';

/** Luyện đọc thanh điệu: hiệu chỉnh giọng một lần, rồi đọc từng âm và xem đường cao độ. */
export function TonePage() {
  const { voice, save, saveFailed } = useVoiceProfile();
  const [calibrating, setCalibrating] = useState(false);

  useEffect(() => {
    document.title = 'Đọc thanh điệu · Trúc Hán';
    window.scrollTo(0, 0);
    return () => player.stop();
  }, []);

  return (
    <>
      <Link to="/luyen" className={styles.back}>
        ← Luyện tập
      </Link>
      <h1 className={pageStyles.title}>Đọc thanh điệu</h1>
      {saveFailed && (
        <p className={styles.problem} role="alert">
          ⚠️ Chưa lưu được kết quả hiệu chỉnh, đóng app sẽ mất.
        </p>
      )}
      {voice === undefined ? (
        <p className={pageStyles.intro}>Đang mở…</p>
      ) : calibrating ? (
        <Calibration
          onDone={(next) => {
            save(next);
            setCalibrating(false);
          }}
          onCancel={() => setCalibrating(false)}
        />
      ) : (
        <ToneTrainer voice={voice} onCalibrate={() => setCalibrating(true)} />
      )}
    </>
  );
}

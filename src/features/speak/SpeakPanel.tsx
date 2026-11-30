import { useMemo, useState } from 'react';
import buttons from '../../app/button.module.css';
import { player } from '../../core/audio/player';
import { expectedTones } from '../../core/pitch/expected';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import lesson from '../lesson/lesson.module.css';
import { PitchPanel } from './PitchPanel';
import { RECORD_PROBLEMS } from './recordText';
import styles from './speak.module.css';
import { useRecorder } from './useRecorder';
import { useVoiceProfile } from './useVoiceProfile';

export type SpeakProps = {
  zh: string;
  pinyin: string;
  meaning: string;
  settings: Settings;
  autoPlay: boolean; // tự đọc mẫu khi vừa hiện câu
  skipLabel: string;
  onSkip: () => void;
  onRate: (good: boolean) => void;
  note?: string; // vì sao câu này không chấm bằng máy
  onMachine?: () => void; // có thì cho quay lại chấm bằng máy
};

/** E12: nghe mẫu, ghi âm, nghe lại rồi tự đánh giá. */
export function SpeakPanel(props: SpeakProps) {
  const { zh, pinyin, meaning, settings, autoPlay, skipLabel, onSkip, onRate } = props;
  const { note, onMachine } = props;
  const { state, start, stop, playMine, stopMine, playFailed } = useRecorder();
  const [sampleFailed, setSampleFailed] = useState(false);
  // Đường cao độ chỉ đáng tin với 1–2 âm tiết; câu dài trả về null.
  const expected = useMemo(() => expectedTones(zh, pinyin), [zh, pinyin]);
  const { voice } = useVoiceProfile();
  const { status, problem } = state;
  const recording = status === 'recording';
  const ready = status === 'ready';

  const compare = () => {
    stopMine();
    setSampleFailed(false);
    player.speak(zh, 'normal', () => setSampleFailed(true), undefined, playMine);
  };

  const micLabel = {
    idle: '🎙 Nhấn để đọc',
    starting: 'Đang mở micro…',
    recording: '⏹ Đọc xong, nhấn để dừng',
    saving: 'Đang lưu bản ghi…',
    ready: '🎙 Đọc lại',
  }[status];

  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>Đọc theo mẫu</h1>
        {note && (
          <p className={styles.note} role="status">
            ℹ️ {note}
          </p>
        )}
        <div className={lesson.card}>
          <HanziText zh={zh} pinyin={pinyin} settings={settings} />
          <p className={lesson.translation}>{meaning}</p>
        </div>
        {/* Chạm nghe mẫu thì ngừng phát giọng mình để hai tiếng không chồng nhau. */}
        <div onClickCapture={stopMine}>
          <SoundButtons text={zh} large autoPlay={autoPlay} />
        </div>
        <button
          type="button"
          className={`${buttons.button} ${styles.mic} ${recording ? styles.live : ''}`}
          disabled={status === 'starting' || status === 'saving'}
          onClick={recording ? stop : start}
        >
          {micLabel}
        </button>
        {recording && (
          <p className={styles.note} role="status">
            🔴 Đang ghi âm (tối đa 15 giây)
          </p>
        )}
        {ready && (
          <div className={styles.replay}>
            <button type="button" className={buttons.button} onClick={playMine}>
              ▶ Giọng mình
            </button>
            <button type="button" className={buttons.button} onClick={compare}>
              🔁 Mẫu rồi mình
            </button>
          </div>
        )}
        {problem && (
          <p className={styles.problem} role="alert">
            ⚠️ {RECORD_PROBLEMS[problem]}
          </p>
        )}
        {(playFailed || sampleFailed) && (
          <p className={styles.problem} role="alert">
            ⚠️ Chưa phát được {playFailed ? 'bản ghi của bạn' : 'tiếng mẫu'}.
          </p>
        )}
        {state.clip && expected && voice !== undefined && (
          <PitchPanel clip={state.clip} expected={expected} voice={voice} />
        )}
        {ready && !expected && (
          <p className={styles.note}>Đường cao độ chỉ đo được với từ 1–2 âm tiết.</p>
        )}
        <p className={styles.note}>Bản ghi chỉ nằm trên máy này, sang câu khác là xóa.</p>
      </div>
      <div className={lesson.footer}>
        {ready ? (
          <>
            <p className={styles.note}>Nghe lại, bạn thấy mình đọc thế nào?</p>
            <div className={styles.rate}>
              <button type="button" className={buttons.button} onClick={() => onRate(false)}>
                ✗ Chưa giống
              </button>
              <button
                type="button"
                className={`${buttons.button} ${buttons.primary}`}
                onClick={() => onRate(true)}
              >
                ✓ Giống mẫu
              </button>
            </div>
          </>
        ) : null}
        <div className={styles.links}>
          {onMachine && (
            <button type="button" className={lesson.skip} onClick={onMachine}>
              Quay lại chấm bằng máy
            </button>
          )}
          <button type="button" className={lesson.skip} onClick={onSkip}>
            {skipLabel}
          </button>
        </div>
      </div>
    </>
  );
}

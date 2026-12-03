import { useEffect, useMemo, useState } from 'react';
import buttons from '../../app/button.module.css';
import { player } from '../../core/audio/player';
import { expectedTones } from '../../core/pitch/expected';
import type { Settings } from '../../core/settings/settings';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import lesson from '../lesson/lesson.module.css';
import { GradeBox } from './GradeBox';
import { isPass } from '../../core/speak/grade';
import { UNMEASURED } from './pitchText';
import { RECORD_PROBLEMS } from './recordText';
import styles from './speak.module.css';
import { useRecorder } from './useRecorder';
import { useToneGrade } from './useToneGrade';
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

/**
 * E12: nghe mẫu, ghi âm. Từ 1–2 âm tiết thì máy đo thanh ngầm và chấm; từ dài hơn
 * (hoặc đo không được) thì nghe lại rồi tự đánh giá.
 */
export function SpeakPanel(props: SpeakProps) {
  const { zh, pinyin, meaning, settings, autoPlay, skipLabel, onSkip, onRate } = props;
  const { note, onMachine } = props;
  const { state, start, stop, playMine, stopMine, playFailed } = useRecorder();
  const [sampleFailed, setSampleFailed] = useState(false);
  // Đo thanh chỉ đáng tin với 1–2 âm tiết; câu dài trả về null.
  const expected = useMemo(() => expectedTones(zh, pinyin), [zh, pinyin]);
  const { voice } = useVoiceProfile();
  const { status, problem } = state;
  const recording = status === 'recording';
  const ready = status === 'ready';
  const outcome = useToneGrade(state.clip, expected, voice);
  const grade = outcome && 'grade' in outcome ? outcome.grade : null;
  // Đạt một lần thì đọc lại chưa đạt vẫn tính là đạt (giống E13).
  const [passedBefore, setPassedBefore] = useState(false);
  useEffect(() => {
    if (grade && isPass(grade)) setPassedBefore(true);
  }, [grade]);
  const passed = passedBefore || (grade !== null && isPass(grade));
  // Máy chấm được thì dùng kết quả máy; chưa đo được (hoặc từ dài) thì tự đánh giá.
  const measuring = ready && expected !== null && outcome === undefined;
  const selfRate = ready && !measuring && !grade;

  const compare = () => {
    stopMine();
    setSampleFailed(false);
    player.speak(zh, 'normal', () => setSampleFailed(true), playMine);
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
        {measuring && <p className={styles.note}>Đang đo thanh điệu…</p>}
        {grade && <GradeBox grade={grade} />}
        {ready && expected && outcome && 'unmeasured' in outcome && (
          <p className={styles.note}>
            Máy chưa đo được: {outcome.unmeasured === 'failed' ? 'bản ghi bị lỗi.' : UNMEASURED[outcome.unmeasured]}{' '}
            Bạn tự nghe lại và đánh giá nhé.
          </p>
        )}
        {ready && expected && outcome === null && (
          <p className={styles.note}>Máy không mở được bản ghi để đo. Bạn tự nghe lại và đánh giá nhé.</p>
        )}
        {ready && !expected && (
          <p className={styles.note}>Từ này dài hơn 2 âm tiết nên máy chưa chấm thanh, bạn tự nghe so sánh nhé.</p>
        )}
        <p className={styles.note}>Bản ghi chỉ nằm trên máy này, sang câu khác là xóa.</p>
      </div>
      <div className={lesson.footer}>
        {selfRate && (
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
        )}
        {grade && status === 'ready' && (
          <>
            {!passed && (
              <button type="button" className={buttons.button} onClick={() => onRate(true)}>
                Máy chấm sai, mình đọc đúng
              </button>
            )}
            <button
              type="button"
              className={`${buttons.button} ${buttons.primary}`}
              onClick={() => onRate(passed)}
            >
              Tiếp tục
            </button>
          </>
        )}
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

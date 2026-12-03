import buttons from '../../app/button.module.css';
import type { AsrOutcome } from '../../core/audio/recognizer';
import { SoundButtons } from '../audio/SoundButtons';
import { HanziText } from '../lesson/HanziText';
import lesson from '../lesson/lesson.module.css';
import { AsrResult } from './AsrResult';
import { ASR_PRIVACY, ASR_PROBLEMS } from './asrText';
import type { SpeakProps } from './SpeakPanel';
import styles from './speak.module.css';
import { useRecognizer } from './useRecognizer';

type Props = Omit<SpeakProps, 'note' | 'onMachine'> & {
  report: (outcome: AsrOutcome) => void;
  onRecord: () => void; // chuyển sang ghi âm, tự nghe lại
};

/** E13: đọc câu, máy nhận dạng rồi so với mẫu. */
export function AsrPanel(props: Props) {
  const { zh, pinyin, meaning, settings, autoPlay, skipLabel, onSkip, onRate } = props;
  const recognition = useRecognizer(zh, pinyin, props.report);
  const { state, target, match, tried, passed, start, stop, interrupt } = recognition;
  const { status, problem } = state;
  const listening = status === 'listening';

  const micLabel = {
    idle: '🎙 Nhấn để đọc',
    starting: 'Đang mở micro…',
    listening: '⏹ Đọc xong, nhấn để dừng',
    thinking: 'Đang nhận dạng…',
    done: '🎙 Đọc lại',
  }[status];

  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>Đọc cho máy nghe</h1>
        <div className={lesson.card}>
          <HanziText zh={zh} pinyin={pinyin} settings={settings} />
          <p className={lesson.translation}>{meaning}</p>
        </div>
        {/* Chạm nghe mẫu thì ngừng nghe để máy không chấm tiếng mẫu. */}
        <div onClickCapture={interrupt}>
          <SoundButtons text={zh} large autoPlay={autoPlay} />
        </div>
        <button
          type="button"
          className={`${buttons.button} ${styles.mic} ${listening ? styles.live : ''}`}
          disabled={status === 'starting' || status === 'thinking'}
          onClick={listening ? stop : start}
        >
          {micLabel}
        </button>
        {listening && (
          <p className={styles.note} role="status">
            🔴 Máy đang nghe, hãy đọc cả câu
          </p>
        )}
        {status === 'done' && !match && <p className={styles.note}>Đang so với mẫu…</p>}
        {match && <AsrResult target={target} match={match} />}
        {problem && (
          <p className={styles.problem} role="alert">
            ⚠️ {ASR_PROBLEMS[problem]}
          </p>
        )}
        <p className={styles.note}>
          Máy chỉ cho biết có hiểu bạn không; thanh điệu chỉ chấm được với từ 1–2 âm tiết. {ASR_PRIVACY}
        </p>
      </div>
      <div className={lesson.footer}>
        {tried && status !== 'starting' && status !== 'listening' && (
          <>
            {!passed && (
              <button type="button" className={buttons.button} onClick={() => onRate(true)}>
                Máy nghe sai, mình đọc đúng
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
          <button type="button" className={lesson.skip} onClick={props.onRecord}>
            Chuyển sang ghi âm
          </button>
          <button type="button" className={lesson.skip} onClick={onSkip}>
            {skipLabel}
          </button>
        </div>
      </div>
    </>
  );
}

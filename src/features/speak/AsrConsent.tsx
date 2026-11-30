import buttons from '../../app/button.module.css';
import { HanziText } from '../lesson/HanziText';
import lesson from '../lesson/lesson.module.css';
import { ASR_PRIVACY } from './asrText';
import type { SpeakProps } from './SpeakPanel';
import styles from './speak.module.css';

type Props = Pick<
  SpeakProps,
  'zh' | 'pinyin' | 'meaning' | 'settings' | 'skipLabel' | 'onSkip'
> & { onChoose: (enabled: boolean) => void };

/** Hỏi một lần trước khi dùng nhận dạng giọng nói, vì âm thanh rời khỏi app. */
export function AsrConsent(props: Props) {
  const { zh, pinyin, meaning, settings, skipLabel, onSkip, onChoose } = props;
  return (
    <>
      <div className={lesson.body}>
        <h1 className={lesson.prompt}>Cho máy chấm câu đọc?</h1>
        <div className={lesson.card}>
          <HanziText zh={zh} pinyin={pinyin} settings={settings} />
          <p className={lesson.translation}>{meaning}</p>
        </div>
        <p>Máy nghe bạn đọc, chép lại thành chữ rồi so với câu mẫu.</p>
        <p>{ASR_PRIVACY}</p>
        <p className={styles.note}>
          Không bật thì bạn ghi âm và tự nghe so sánh như trước. Đổi lại lúc nào cũng được ở tab
          Tôi.
        </p>
      </div>
      <div className={lesson.footer}>
        <button type="button" className={buttons.button} onClick={() => onChoose(false)}>
          Không, chỉ ghi âm
        </button>
        <button
          type="button"
          className={`${buttons.button} ${buttons.primary}`}
          onClick={() => onChoose(true)}
        >
          Bật chấm bằng máy
        </button>
        <button type="button" className={lesson.skip} onClick={onSkip}>
          {skipLabel}
        </button>
      </div>
    </>
  );
}

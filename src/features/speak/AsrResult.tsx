import type { SpeechMatch, TargetUnit } from '../../core/pinyin/heard';
import { gradeSpeech } from '../../core/speak/grade';
import { GradeBox } from './GradeBox';
import styles from './speak.module.css';

type Props = { target: readonly TargetUnit[]; match: SpeechMatch };

/** Kết quả một lần đọc cho máy nghe: nhãn, lời khuyên, và máy nghe ra gì. */
export function AsrResult({ target, match }: Props) {
  return (
    <GradeBox grade={gradeSpeech(target, match)}>
      <p>
        Máy nghe ra:{' '}
        <span lang="zh-CN" className={styles.heard}>
          {match.text}
        </span>
      </p>
    </GradeBox>
  );
}

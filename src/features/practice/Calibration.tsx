import { useCallback, useState } from 'react';
import buttons from '../../app/button.module.css';
import { markTone, TONES } from '../../core/phonics/syllables';
import { contours } from '../../core/pitch/contour';
import { calibrate, type VoiceProfile } from '../../core/pitch/voice';
import { trackPitch } from '../../core/pitch/yin';
import { SoundButtons } from '../audio/SoundButtons';
import lesson from '../lesson/lesson.module.css';
import { UNMEASURED } from '../speak/pitchText';
import speak from '../speak/speak.module.css';
import { useDecoded } from '../speak/useDecoded';
import { useRecorder } from '../speak/useRecorder';
import styles from './practice.module.css';
import { RecordButton } from './RecordButton';

type Props = { onDone: (voice: VoiceProfile) => void; onCancel: () => void };

/** Đọc lần lượt bốn thanh của "ma" để đo giữa giọng và quãng giọng. */
export function Calibration({ onDone, onCancel }: Props) {
  const [takes, setTakes] = useState<number[][]>([]);
  const [failed, setFailed] = useState(false);
  const recorder = useRecorder();
  const run = useCallback(
    (samples: Float32Array, rate: number) => contours(trackPitch(samples, rate), 1),
    [],
  );
  const result = useDecoded(recorder.state.clip, run);
  const tone = TONES[takes.length] ?? 4;

  const next = () => {
    if (!result?.ok) return;
    const all = [...takes, result.voiced];
    recorder.reset();
    if (all.length < TONES.length) return setTakes(all);
    const voice = calibrate(all);
    if (voice) return onDone(voice);
    setTakes([]);
    setFailed(true);
  };

  return (
    <div className={styles.section}>
      {failed && (
        <p className={speak.problem} role="alert">
          ⚠️ Thanh 1 đo được chưa cao hơn thanh 3. Nghe mẫu rồi đọc lại cả 4 thanh.
        </p>
      )}
      <p>
        Bước {takes.length + 1}/4: đọc <strong lang="zh-Latn">{markTone('ma', tone)}</strong> (thanh{' '}
        {tone}) bằng giọng tự nhiên, kéo rõ.
      </p>
      <SoundButtons key={tone} text={`ma${tone}`} large />
      <RecordButton {...recorder} />
      {recorder.state.clip && (
        <div role="status">
          {result === undefined && <p>Đang đo…</p>}
          {result === null && <p>Chưa đo được: máy không mở được bản ghi để đo.</p>}
          {result && !result.ok && <p>Chưa đo được: {UNMEASURED[result.reason]}</p>}
        </div>
      )}
      {result?.ok && (
        <button type="button" className={`${buttons.button} ${buttons.primary}`} onClick={next}>
          {takes.length === 3 ? 'Xong' : 'Đo được rồi, sang thanh tiếp'}
        </button>
      )}
      <button type="button" className={lesson.skip} onClick={onCancel}>
        Thôi, để sau
      </button>
    </div>
  );
}

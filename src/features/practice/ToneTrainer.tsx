import { useMemo, useState } from 'react';
import buttons from '../../app/button.module.css';
import { player } from '../../core/audio/player';
import { audioKey, markTone, TONES, type Tone } from '../../core/phonics/syllables';
import { expectedTones } from '../../core/pitch/expected';
import type { VoiceProfile } from '../../core/pitch/voice';
import { SoundButtons } from '../audio/SoundButtons';
import { GradeBox } from '../speak/GradeBox';
import { UNMEASURED } from '../speak/pitchText';
import { useToneGrade } from '../speak/useToneGrade';
import speak from '../speak/speak.module.css';
import { useRecorder } from '../speak/useRecorder';
import styles from './practice.module.css';
import { RecordButton } from './RecordButton';

const SYLLABLES = ['ma', 'ba', 'yi', 'wu'];

type Props = { voice: VoiceProfile | null; onCalibrate: () => void };

/** Chọn âm và thanh, nghe mẫu, đọc rồi xem máy chấm. */
export function ToneTrainer({ voice, onCalibrate }: Props) {
  const [plain, setPlain] = useState('ma');
  const [tone, setTone] = useState<Tone>(1);
  const recorder = useRecorder();
  const { state, playMine, stopMine } = recorder;
  const marked = markTone(plain, tone);
  const expected = useMemo(() => expectedTones('', marked), [marked]);
  const outcome = useToneGrade(state.clip, expected, voice);

  // Đổi âm hoặc thanh thì bỏ bản ghi cũ để không so nhầm.
  const choose = (nextPlain: string, nextTone: Tone) => {
    recorder.reset();
    player.stop();
    setPlain(nextPlain);
    setTone(nextTone);
  };

  return (
    <div className={styles.section}>
      <p>
        {voice
          ? '✓ Đã hiệu chỉnh theo giọng của bạn.'
          : 'Nên hiệu chỉnh giọng trước (đọc 4 thanh, làm một lần) để máy biết giọng bạn cao thấp ra sao.'}
      </p>
      <button
        type="button"
        className={`${buttons.button} ${voice ? '' : buttons.primary}`}
        onClick={onCalibrate}
      >
        {voice ? 'Hiệu chỉnh lại' : 'Hiệu chỉnh giọng'}
      </button>
      <div className={styles.grid} role="group" aria-label="Âm tiết">
        {SYLLABLES.map((s) => (
          <button
            key={s}
            type="button"
            lang="zh-Latn"
            className={`${styles.chip} ${s === plain ? styles.on : ''}`}
            aria-pressed={s === plain}
            onClick={() => choose(s, tone)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className={styles.grid} role="group" aria-label="Thanh">
        {TONES.map((t) => (
          <button
            key={t}
            type="button"
            lang="zh-Latn"
            className={`${styles.chip} ${styles.tone} ${t === tone ? styles.on : ''}`}
            aria-pressed={t === tone}
            onClick={() => choose(plain, t)}
          >
            {markTone(plain, t)}
          </button>
        ))}
      </div>
      <div onClickCapture={stopMine}>
        <SoundButtons text={audioKey(plain, tone)} large />
      </div>
      <RecordButton {...recorder} />
      {state.clip && (
        <button type="button" className={buttons.button} onClick={playMine}>
          ▶ Giọng mình
        </button>
      )}
      {outcome === undefined && state.clip && <p className={speak.note}>Đang đo thanh điệu…</p>}
      {outcome === null && (
        <p className={speak.note}>Máy không mở được bản ghi để đo. Hãy thử đọc lại.</p>
      )}
      {outcome && 'grade' in outcome && <GradeBox grade={outcome.grade} />}
      {outcome && 'unmeasured' in outcome && (
        <p className={speak.note}>
          Máy chưa đo được: {outcome.unmeasured === 'failed' ? 'bản ghi bị lỗi.' : UNMEASURED[outcome.unmeasured]}
        </p>
      )}
      <p className={speak.note}>Bản ghi chỉ nằm trên máy này, không lưu lại.</p>
    </div>
  );
}

import { useCallback, useEffect, useRef } from 'react';
import { analyze, type SyllableResult } from '../../core/pitch/analyze';
import type { Expected } from '../../core/pitch/expected';
import type { VoiceProfile } from '../../core/pitch/voice';
import { PitchChart } from './PitchChart';
import styles from './pitch.module.css';
import { UNMEASURED } from './pitchText';
import { useDecoded } from './useDecoded';

type Props = {
  clip: Blob;
  expected: readonly Expected[];
  voice: VoiceProfile | null;
};

const MARK = { true: '✓', false: '✗', null: 'ℹ️' } as const;

function toneName({ tone, written }: SyllableResult): string {
  const name = (t: number) => (t === 5 ? 'thanh nhẹ' : `thanh ${t}`);
  return tone === written ? name(tone) : `viết ${name(written)}, đọc thành ${name(tone)}`;
}

/** Đường cao độ và gợi ý thanh của một bản ghi. */
export function PitchPanel({ clip, expected, voice }: Props) {
  const run = useCallback(
    (samples: Float32Array, rate: number) => analyze(samples, rate, expected, voice),
    [expected, voice],
  );
  const result = useDecoded(clip, run);
  const box = useRef<HTMLDivElement>(null);
  // Màn thấp thì biểu đồ nằm khuất sau thanh dưới, nên cuộn tới.
  useEffect(() => {
    if (result !== undefined) box.current?.scrollIntoView({ block: 'nearest' });
  }, [result]);

  return (
    <div ref={box} className={styles.panel} role="status">
      {result === undefined && <p>Đang đo cao độ…</p>}
      {result === null && <p>Chưa đo được: máy không mở được bản ghi để đo.</p>}
      {result && !result.ok && <p>Chưa đo được: {UNMEASURED[result.reason]}</p>}
      {result?.ok && (
        <>
          <PitchChart syllables={result.syllables} />
          <ul className={styles.advice}>
            {result.syllables.map((s, i) => (
              <li key={i}>
                <span aria-hidden="true">{MARK[`${s.advice.good}`]}</span>
                <span>
                  <strong lang="zh-Latn">{s.marked}</strong> ({toneName(s)}): {s.advice.text}
                </span>
              </li>
            ))}
          </ul>
          <p className={styles.hint}>
            Máy đo gần đúng, chỉ để tham khảo. Dáng mẫu là hình vẽ chuẩn của thanh, không phải đo từ
            tiếng mẫu.
            {!voice && ' Chưa hiệu chỉnh giọng (tab Luyện → Thanh điệu) nên độ cao thấp chưa chính xác.'}
          </p>
        </>
      )}
    </div>
  );
}

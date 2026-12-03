import { useCallback } from 'react';
import { gradeClip, type ToneOutcome } from '../../core/speak/grade';
import type { Expected } from '../../core/pitch/expected';
import type { VoiceProfile } from '../../core/pitch/voice';
import { useDecoded } from './useDecoded';

/**
 * Chấm thanh điệu của một bản ghi, ngầm trên máy.
 * undefined: đang đo; null: máy không mở được bản ghi.
 */
export function useToneGrade(
  clip: Blob | null,
  expected: readonly Expected[] | null,
  voice: VoiceProfile | null | undefined,
): ToneOutcome | null | undefined {
  const run = useCallback(
    (samples: Float32Array, rate: number) =>
      expected && voice !== undefined ? gradeClip(samples, rate, expected, voice) : null,
    [expected, voice],
  );
  const outcome = useDecoded(clip && expected && voice !== undefined ? clip : null, run);
  return clip && expected && voice !== undefined ? outcome : undefined;
}

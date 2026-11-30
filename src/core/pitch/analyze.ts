// Gộp các bước: mẫu âm thanh → đường cao độ → so với mẫu → lời khuyên.
import { contours, type Unmeasured } from './contour';
import type { Expected } from './expected';
import { advise, template, toLevels, type Advice } from './tones';
import type { VoiceProfile } from './voice';
import { trackPitch } from './yin';

export type SyllableResult = Expected & { mine: number[]; sample: number[]; advice: Advice };

export type PitchResult =
  | { ok: true; syllables: SyllableResult[] }
  | { ok: false; reason: Unmeasured };

export function analyze(
  samples: Float32Array,
  sampleRate: number,
  expected: readonly Expected[],
  voice: VoiceProfile | null,
): PitchResult {
  const found = contours(trackPitch(samples, sampleRate), expected.length === 2 ? 2 : 1);
  if (!found.ok) return found;
  const levels = toLevels(found.syllables, expected, voice);
  return {
    ok: true,
    syllables: expected.map((item, i) => ({
      ...item,
      mine: levels[i]!,
      sample: template(item.tone, item.final),
      advice: advise(levels[i]!, item, voice !== null),
    })),
  };
}

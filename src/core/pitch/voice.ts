// Hiệu chỉnh giọng: cao độ giữa và quãng giọng của người học, đo từ lượt đọc 4 thanh.
import { median } from './contour';

export type VoiceProfile = {
  center: number; // nửa cung (xem semitones), ứng với mức 3 trong thang 1–5
  range: number; // khoảng cách từ mức 1 tới mức 5, nửa cung
};

export const DEFAULT_RANGE = 8;
const MIN_RANGE = 5;
const MAX_RANGE = 16;

const percentile = (sorted: readonly number[], p: number): number =>
  sorted[Math.round((sorted.length - 1) * p)] ?? 0;

const mean = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / Math.max(1, values.length);

/**
 * takes: các khung có giọng của bốn lượt đọc, theo thứ tự thanh 1, 2, 3, 4.
 * Trả về null khi thanh 1 không cao hơn thanh 3 (đọc nhầm hoặc đo hỏng).
 */
export function calibrate(takes: readonly (readonly number[])[]): VoiceProfile | null {
  if (takes.length !== 4 || takes.some((t) => t.length === 0)) return null;
  if (mean(takes[0]!) - median(takes[2]!) < 2) return null;
  const all = takes.flat().sort((a, b) => a - b);
  const low = percentile(all, 0.05);
  const high = percentile(all, 0.95);
  const range = Math.min(MAX_RANGE, Math.max(MIN_RANGE, high - low));
  return { center: (low + high) / 2, range };
}

export function parseVoice(text: string | undefined): VoiceProfile | null {
  if (!text) return null;
  try {
    const { center, range } = JSON.parse(text) as Partial<VoiceProfile>;
    if (typeof center !== 'number' || typeof range !== 'number') return null;
    if (!Number.isFinite(center) || !(range >= MIN_RANGE && range <= MAX_RANGE)) return null;
    return { center, range };
  } catch {
    return null;
  }
}

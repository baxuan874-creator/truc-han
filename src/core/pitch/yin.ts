// Đo cao độ trên máy bằng thuật toán YIN: mỗi khung dài 40ms, bước 10ms.

export const HOP_SECONDS = 0.01;
const FRAME_SECONDS = 0.04;
const MIN_HZ = 70;
const MAX_HZ = 450;
/** YIN: độ "không tuần hoàn" thấp hơn mức này mới coi là có cao độ. */
const THRESHOLD = 0.15;
/** Khung nhỏ hơn chừng này so với chỗ to nhất thì coi là im lặng. */
const GATE = 0.08;
/** Cả bản ghi nhỏ hơn mức này thì coi như không có tiếng. */
const MIN_PEAK = 0.01;
const TARGET_RATE = 16_000;

export type Frame = { hz: number | null; energy: number };

/** Hạ tần số lấy mẫu (lấy trung bình từng cụm) cho tính nhanh. */
function downsample(samples: Float32Array, rate: number): { data: Float32Array; rate: number } {
  const step = Math.max(1, Math.floor(rate / TARGET_RATE));
  if (step === 1) return { data: samples, rate };
  const data = new Float32Array(Math.floor(samples.length / step));
  for (let i = 0; i < data.length; i++) {
    let sum = 0;
    for (let j = 0; j < step; j++) sum += samples[i * step + j] ?? 0;
    data[i] = sum / step;
  }
  return { data, rate: rate / step };
}

function frameHz(x: Float32Array, from: number, size: number, rate: number): number | null {
  const minLag = Math.floor(rate / MAX_HZ);
  const maxLag = Math.ceil(rate / MIN_HZ);
  const window = size - maxLag;
  const score = new Float64Array(maxLag + 1);
  let total = 0;
  score[0] = 1;
  for (let lag = 1; lag <= maxLag; lag++) {
    let diff = 0;
    for (let i = from; i < from + window; i++) {
      const d = x[i]! - x[i + lag]!;
      diff += d * d;
    }
    total += diff;
    score[lag] = total > 0 ? (diff * lag) / total : 1;
  }
  for (let lag = minLag; lag < maxLag; lag++) {
    if (score[lag]! >= THRESHOLD) continue;
    while (lag + 1 < maxLag && score[lag + 1]! < score[lag]!) lag++;
    // Nội suy parabol để chu kỳ không bị làm tròn theo mẫu.
    const a = score[lag - 1]!;
    const b = score[lag]!;
    const c = score[lag + 1]!;
    const bend = a - 2 * b + c;
    const shift = bend > 0 ? (a - c) / (2 * bend) : 0;
    return rate / (lag + shift);
  }
  return null;
}

/** Cao độ và độ to của từng khung. */
export function trackPitch(samples: Float32Array, sampleRate: number): Frame[] {
  const { data, rate } = downsample(samples, sampleRate);
  const size = Math.round(rate * FRAME_SECONDS);
  const hop = Math.round(rate * HOP_SECONDS);
  const starts: number[] = [];
  for (let from = 0; from + size <= data.length; from += hop) starts.push(from);
  const energies = starts.map((from) => {
    let sum = 0;
    for (let i = from; i < from + size; i++) sum += data[i]! * data[i]!;
    return Math.sqrt(sum / size);
  });
  const peak = energies.reduce((max, e) => Math.max(max, e), 0);
  const floor = Math.max(MIN_PEAK * GATE, peak * GATE);
  return starts.map((from, i) => {
    const energy = energies[i]!;
    const audible = peak >= MIN_PEAK && energy >= floor;
    return { energy, hz: audible ? frameHz(data, from, size, rate) : null };
  });
}

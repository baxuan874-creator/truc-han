// Dáng mẫu của từng thanh (thang 1–5, docs/04) và lời khuyên khi so với đường của người học.
// Chỉ là gợi ý gần đúng, không chấm điểm.
import type { Expected } from './expected';
import { DEFAULT_RANGE, type VoiceProfile } from './voice';
import { POINTS } from './contour';

/** Điểm mốc [vị trí 0–1, mức 1–5]. */
function shape(tone: number, final: boolean): [number, number][] {
  if (tone === 1) return [[0, 5], [1, 5]];
  if (tone === 2) return [[0, 3], [1, 5]];
  if (tone === 3) return final ? [[0, 2], [0.5, 1], [1, 4]] : [[0, 2], [1, 1]];
  if (tone === 4) return [[0, 5], [1, 1]];
  return [[0, 3], [1, 2]];
}

export function template(tone: number, final: boolean): number[] {
  const marks = shape(tone, final);
  return Array.from({ length: POINTS }, (_, i) => {
    const at = i / (POINTS - 1);
    const next = Math.max(1, marks.findIndex(([x]) => x >= at));
    const [x0, y0] = marks[next - 1]!;
    const [x1, y1] = marks[next]!;
    return y0 + ((y1 - y0) * (at - x0)) / (x1 - x0);
  });
}

const average = (values: readonly number[]): number =>
  values.reduce((sum, v) => sum + v, 0) / values.length;

/**
 * Đổi đường nửa cung sang thang 1–5. Có hiệu chỉnh thì giữ đúng độ cao;
 * chưa hiệu chỉnh thì chỉ so dáng: đặt đường cho cùng mức trung bình với mẫu.
 */
export function toLevels(
  syllables: readonly (readonly number[])[],
  expected: readonly Expected[],
  voice: VoiceProfile | null,
): number[][] {
  const step = (voice?.range ?? DEFAULT_RANGE) / 4;
  let center = voice?.center;
  let base = 3;
  if (center === undefined) {
    center = average(syllables.flat());
    base = average(expected.flatMap((e) => template(e.tone, e.final)));
  }
  return syllables.map((s) => s.map((st) => base + (st - center) / step));
}

export type Advice = { good: boolean | null; text: string }; // good null: chưa kết luận được

const ok = (text: string): Advice => ({ good: true, text });
const fix = (text: string): Advice => ({ good: false, text });
const unsure = (text: string): Advice => ({ good: null, text });

/** Số đo của một đường trong thang mức; bỏ 2 điểm mỗi đầu vì hay bị nhiễu. */
function measure(levels: readonly number[]) {
  const body = levels.slice(2, -2);
  const edge = Math.round(body.length * 0.2);
  const start = average(body.slice(0, edge));
  const end = average(body.slice(-edge));
  const low = Math.min(...body);
  const high = Math.max(...body);
  // Vị trí chỗ thấp nhất (0–1): thanh 3 thấp ở quãng giữa, thanh 2 thấp ngay đầu.
  const lowAt = body.indexOf(low) / (body.length - 1);
  return { start, end, low, high, lowAt, mean: average(body), delta: end - start };
}

/** Lời khuyên cho một âm tiết. Các ngưỡng tính bằng mức (1 mức ≈ 2 nửa cung). */
export function advise(
  levels: readonly number[],
  { tone, final }: Expected,
  calibrated: boolean,
): Advice {
  const m = measure(levels);
  const rise = m.end - m.low;
  const dips = (m.start - m.low >= 0.4 || m.lowAt >= 0.25) && rise >= 0.75;

  if (tone === 1) {
    if (m.delta > 1) return fix('Thanh 1 cần giữ đều, đừng đi lên.');
    if (m.delta < -1) return fix('Thanh 1 cần giữ đều đến hết, đừng để giọng rơi.');
    if (m.high - m.low > 2) return fix('Thanh 1 cần giữ đều hơn.');
    if (!calibrated) return ok('Giọng giữ đều, đúng dáng thanh 1. Chưa hiệu chỉnh nên chưa xét độ cao.');
    if (m.mean < 3.5) return fix('Đã đều, nhưng thanh 1 cần đọc cao hơn.');
    return ok('Cao và đều, giống dáng thanh 1.');
  }
  if (tone === 2) {
    if (m.delta < -0.5) return fix('Thanh 2 phải đi lên, đường của bạn đang đi xuống.');
    if (m.delta < 1) return fix('Thanh 2 cần đi lên mạnh hơn, như hỏi “hả?”.');
    const late = m.lowAt > 0.25 && m.start - m.low > 0.4;
    if (late || (calibrated && m.low < 1.75)) {
      return fix('Chỗ xuống đầu hơi sâu, dễ thành thanh 3. Hãy đi lên ngay.');
    }
    return ok('Đi lên rõ, giống dáng thanh 2.');
  }
  if (tone === 3) {
    if (!final) {
      if (m.delta > 0.75) return fix('Thanh 3 đứng trước âm khác chỉ xuống thấp, đừng nhấc lên.');
      if (calibrated && m.mean > 2.5) return fix('Thanh 3 cần xuống thấp hơn.');
      if (!calibrated) return unsure('Dáng không đi lên là được; muốn xét đủ thấp chưa thì hãy hiệu chỉnh giọng.');
      return ok('Xuống thấp, đúng thanh 3 trong từ.');
    }
    if (calibrated && m.low > 2.25) return fix('Thanh 3 cần xuống thấp hơn nữa trước khi nhấc lên.');
    if (dips) {
      if (m.start > 4 && m.start - m.low > 2.5) return fix('Thanh 3 bắt đầu thấp hơn, đừng bắt đầu từ trên cao.');
      return ok('Xuống thấp rồi nhấc lên, giống dáng thanh 3.');
    }
    if (m.delta > 1) return fix('Cần xuống thấp trước rồi mới lên, nếu không sẽ giống thanh 2.');
    if (!calibrated) return unsure('Chưa thấy nhấc lên ở cuối. Hiệu chỉnh giọng để phân biệt với thanh 4.');
    if (m.start > 3.5) return fix('Bắt đầu thấp hơn và đừng rơi mạnh như thanh 4.');
    return ok('Thấp đúng thanh 3. Đọc riêng thì cuối nhấc nhẹ lên.');
  }
  if (tone === 4) {
    if (m.delta > -0.5) return fix('Thanh 4 phải rơi từ cao xuống.');
    if (m.delta > -1.75) return fix('Thanh 4 cần rơi mạnh hơn.');
    if (rise > 1) return fix('Thanh 4 rơi dứt khoát, đừng nhấc lên ở cuối.');
    if (calibrated && m.start < 3.5) return fix('Thanh 4 cần bắt đầu cao hơn.');
    return ok('Rơi mạnh, giống dáng thanh 4.');
  }
  return unsure('Thanh nhẹ: đọc ngắn và lướt, không cần theo dáng cố định.');
}

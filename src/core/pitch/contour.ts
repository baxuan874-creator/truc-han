// Từ các khung cao độ lấy ra đường cao độ của từng âm tiết, đơn vị nửa cung.
import type { Frame } from './yin';

/** Số điểm của một đường sau khi co giãn thời gian. */
export const POINTS = 30;
/** Hở ngắn hơn chừng này (khung) vẫn là cùng một tiếng: thanh 3 hay bị đứt giọng ở chỗ thấp. */
const BRIDGE = 20;
const SMALL_GAP = 3;
/** Ít khung có giọng hơn chừng này thì chưa đo được. */
const MIN_VOICED = 12;

export type Unmeasured = 'quiet' | 'short' | 'unsteady' | 'split';

/** Đổi Hz sang nửa cung (so với 1 Hz; chỉ hiệu số giữa hai giá trị mới có nghĩa). */
export const semitones = (hz: number): number => 12 * Math.log2(hz);

export function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length === 0) return 0;
  return sorted.length % 2 ? sorted[mid]! : (sorted[mid - 1]! + sorted[mid]!) / 2;
}

type Point = { at: number; st: number; energy: number };
type Segment = Point[];

function segments(points: readonly Point[], gap: number): Segment[] {
  const result: Segment[] = [];
  for (const point of points) {
    const last = result[result.length - 1];
    if (last && point.at - last[last.length - 1]!.at <= gap + 1) last.push(point);
    else result.push([point]);
  }
  return result;
}

/** Sửa chỗ máy đo nhầm lên hoặc xuống một quãng tám, bỏ điểm lạc còn lại. */
function fixOctaves(points: readonly Point[]): Point[] {
  const result: Point[] = [];
  const middle = median(points.map((p) => p.st));
  let previous: Point | null = null;
  for (const point of points) {
    const near = previous && point.at - previous.at <= 5 ? previous.st : middle;
    let st = point.st;
    while (st - near > 8) st -= 12;
    while (near - st > 8) st += 12;
    if (Math.abs(st - near) > 6) continue;
    previous = { ...point, st };
    result.push(previous);
  }
  return result;
}

const smooth = (values: readonly number[]): number[] =>
  values.map((_, i) => median(values.slice(Math.max(0, i - 2), i + 3)));

/** Nội suy lấp chỗ hở rồi co giãn về đúng POINTS điểm. */
function resample(segment: Segment): number[] {
  const values = smooth(segment.map((p) => p.st));
  const first = segment[0]!.at;
  const span = segment[segment.length - 1]!.at - first;
  let j = 0;
  return Array.from({ length: POINTS }, (_, i) => {
    const at = first + (span * i) / (POINTS - 1);
    while (j < segment.length - 2 && segment[j + 1]!.at < at) j++;
    const a = segment[j]!;
    const b = segment[j + 1] ?? a;
    const t = b.at === a.at ? 0 : Math.min(1, Math.max(0, (at - a.at) / (b.at - a.at)));
    return values[j]! + ((values[j + 1] ?? values[j]!) - values[j]!) * t;
  });
}

/** Một tiếng liền hai âm tiết: cắt ở chỗ nhỏ tiếng nhất nằm giữa, phải trũng rõ. */
function cutAtDip(segment: Segment): [Segment, Segment] | null {
  const from = Math.max(MIN_VOICED / 2, Math.floor(segment.length * 0.25));
  const to = segment.length - from;
  let best = -1;
  for (let i = from; i < to; i++) {
    if (best < 0 || segment[i]!.energy < segment[best]!.energy) best = i;
  }
  if (best < 0) return null;
  const peak = (part: Segment) => part.reduce((max, p) => Math.max(max, p.energy), 0);
  const left = segment.slice(0, best);
  const right = segment.slice(best + 1);
  const lower = Math.min(peak(left), peak(right));
  return segment[best]!.energy < lower * 0.65 ? [left, right] : null;
}

export type Contours =
  | { ok: true; syllables: number[][]; voiced: number[] }
  | { ok: false; reason: Unmeasured };

/** Đường cao độ (nửa cung) của 1 hoặc 2 âm tiết. voiced: mọi khung đã dùng, để hiệu chỉnh. */
export function contours(frames: readonly Frame[], count: 1 | 2): Contours {
  const raw = frames.flatMap((f, at) =>
    f.hz === null ? [] : [{ at, st: semitones(f.hz), energy: f.energy }],
  );
  if (raw.length === 0) return { ok: false, reason: 'quiet' };
  const points = fixOctaves(raw);
  const size = (s: Segment) => s.reduce((sum, p) => sum + p.energy, 0);
  const biggest = (list: Segment[], n: number) =>
    [...list].sort((a, b) => size(b) - size(a)).slice(0, n)
      .sort((a, b) => a[0]!.at - b[0]!.at);

  let parts: Segment[];
  if (count === 1) {
    parts = biggest(segments(points, BRIDGE), 1);
  } else {
    const found = segments(points, SMALL_GAP).filter((s) => s.length >= MIN_VOICED / 2);
    if (found.length >= 2) {
      parts = biggest(found, 2);
    } else {
      const only = found[0];
      if (!only || only.length < MIN_VOICED) return { ok: false, reason: 'short' };
      const cut = cutAtDip(only);
      if (!cut) return { ok: false, reason: 'split' };
      parts = cut;
    }
  }
  const total = parts.reduce((sum, p) => sum + p.length, 0);
  if (total < MIN_VOICED * count || parts.length < count) return { ok: false, reason: 'short' };
  const syllables = parts.map(resample);
  // Nhảy quá mạnh giữa hai điểm liền nhau thường là tiếng ồn, không phải giọng đọc.
  const jumps = syllables.some((s) => s.some((v, i) => i > 0 && Math.abs(v - s[i - 1]!) > 5));
  if (jumps) return { ok: false, reason: 'unsteady' };
  return { ok: true, syllables, voiced: parts.flatMap((p) => p.map((x) => x.st)) };
}

// Máy chấm một lượt đọc: gộp kết quả thành Đạt / Gần đúng / Chưa đạt + một dòng lời khuyên.
// Hai nguồn: nhận dạng giọng nói (theo chữ, mọi độ dài) và đo thanh điệu ngầm (chỉ 1–2 âm tiết).
import type { SpeechMatch, TargetUnit } from '../pinyin/heard';
import { analyze, type PitchResult } from '../pitch/analyze';
import type { Unmeasured } from '../pitch/contour';
import type { Expected } from '../pitch/expected';
import type { VoiceProfile } from '../pitch/voice';

export type Level = 'ok' | 'close' | 'miss';
export type Grade = { level: Level; advice: string | null };

/** Chỉ Đạt mới tính là đạt; Gần đúng vào danh sách cần ôn như E13 từ trước. */
export const isPass = (grade: Grade): boolean => grade.level === 'ok';

const toneName = (tone: number) => (tone === 5 ? 'thanh nhẹ' : `thanh ${tone}`);

/** Chấm theo thanh điệu. Không có âm tiết nào sai là Đạt; sai hết là Chưa đạt; còn lại Gần đúng. */
export function gradeTones(result: Extract<PitchResult, { ok: true }>): Grade {
  const bad = result.syllables.filter((s) => s.advice.good === false);
  if (bad.length === 0) return { level: 'ok', advice: null };
  const first = bad[0]!;
  const spoken =
    first.tone === first.written ? '' : ` (đọc thành ${toneName(first.tone)} khi ghép)`;
  return {
    level: bad.length === result.syllables.length ? 'miss' : 'close',
    advice: `${first.marked}${spoken}: ${first.advice.text}`,
  };
}

export type ToneOutcome = { grade: Grade } | { unmeasured: Unmeasured | 'failed' };

/** Từ mẫu âm thanh của một bản ghi: chấm thanh, hoặc nói vì sao chưa đo được. */
export function gradeClip(
  samples: Float32Array,
  rate: number,
  expected: readonly Expected[],
  voice: VoiceProfile | null,
): ToneOutcome {
  const result = analyze(samples, rate, expected, voice);
  return result.ok ? { grade: gradeTones(result) } : { unmeasured: result.reason };
}

/** Chấm theo chữ máy nghe được. Câu dài không đo được thanh nên chỉ có dòng này. */
export function gradeSpeech(target: readonly TargetUnit[], match: SpeechMatch): Grade {
  if (match.verdict === 'ok') return { level: 'ok', advice: null };
  const missed = target.filter((_, i) => !match.hits[i]);
  if (match.verdict === 'miss') {
    return { level: 'miss', advice: 'Máy nghe khác mẫu nhiều. Đọc chậm và rõ từng chữ rồi thử lại.' };
  }
  if (missed.length === 0) {
    return { level: 'close', advice: 'Máy nghe thấy thêm chữ khác. Đọc gọn đúng câu mẫu thôi.' };
  }
  const list = missed.map((u) => `${u.char} ${u.marked}`.trim()).join(', ');
  return { level: 'close', advice: `Máy chưa nghe ra: ${list}. Đọc rõ những chữ này hơn.` };
}

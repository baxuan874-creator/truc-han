import { describe, expect, it } from 'vitest';
import type { SpeechMatch, TargetUnit } from '../pinyin/heard';
import type { PitchResult } from '../pitch/analyze';
import { semitones } from '../pitch/contour';
import type { Expected } from '../pitch/expected';
import type { VoiceProfile } from '../pitch/voice';
import { gradeClip, gradeSpeech, gradeTones, isPass } from './grade';

const RATE = 48_000;
const voice: VoiceProfile = { center: semitones(180), range: 8 };

/** Tiếng giả có hài âm, cao độ đi theo thang mức 1–5 của giọng ở trên. */
function tone(levels: readonly number[], seconds = 0.4): Float32Array {
  const data = new Float32Array(Math.round(RATE * seconds) + 2 * Math.round(RATE * 0.2));
  const pad = Math.round(RATE * 0.2);
  const n = data.length - 2 * pad;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const at = (i / (n - 1)) * (levels.length - 1);
    const j = Math.min(levels.length - 2, Math.floor(at));
    const level = levels[j]! + (levels[j + 1]! - levels[j]!) * (at - j);
    phase += (2 * Math.PI * 180 * 2 ** (((level - 3) * 2) / 12)) / RATE;
    const edge = Math.min(1, i / 480, (n - 1 - i) / 480);
    data[pad + i] = 0.3 * edge * (Math.sin(phase) + 0.5 * Math.sin(2 * phase)) * 0.66;
  }
  return data;
}

const one = (t: number): Expected[] => [{ marked: 'ma', tone: t, written: t, final: true }];
const syllable = (good: boolean | null, marked = 'mā', tone = 1, written = 1) =>
  ({
    marked,
    tone,
    written,
    final: true,
    mine: [],
    sample: [],
    advice: { good, text: 'lời khuyên' },
  }) satisfies Extract<PitchResult, { ok: true }>['syllables'][number];
const result = (...s: ReturnType<typeof syllable>[]) => ({ ok: true as const, syllables: s });

describe('gradeTones', () => {
  it('không âm tiết nào sai là Đạt, chưa kết luận được cũng không trừ', () => {
    expect(gradeTones(result(syllable(true), syllable(null)))).toEqual({ level: 'ok', advice: null });
  });
  it('sai một trong hai âm tiết là Gần đúng, kèm lời khuyên của âm sai', () => {
    const grade = gradeTones(result(syllable(true), syllable(false, 'mǎ', 3, 3)));
    expect(grade.level).toBe('close');
    expect(grade.advice).toBe('mǎ: lời khuyên');
  });
  it('sai hết là Chưa đạt', () => {
    expect(gradeTones(result(syllable(false))).level).toBe('miss');
    expect(gradeTones(result(syllable(false), syllable(false))).level).toBe('miss');
  });
  it('nhắc khi thanh đọc khác thanh viết (biến điệu)', () => {
    const grade = gradeTones(result(syllable(false, 'nǐ', 2, 3), syllable(true)));
    expect(grade.advice).toContain('đọc thành thanh 2');
  });
});

describe('gradeClip với tiếng giả', () => {
  it('thanh 1 đọc đều là Đạt', () => {
    const outcome = gradeClip(tone([5, 5, 5]), RATE, one(1), voice);
    expect(outcome).toEqual({ grade: { level: 'ok', advice: null } });
  });
  it('thanh 1 mà đọc đi xuống là Chưa đạt, có lời khuyên', () => {
    const outcome = gradeClip(tone([5, 3, 1]), RATE, one(1), voice);
    expect('grade' in outcome && outcome.grade.level).toBe('miss');
    expect('grade' in outcome && outcome.grade.advice).toBeTruthy();
  });
  it('thanh 4 đọc đúng là Đạt, đọc thành đi lên là không đạt', () => {
    const right = gradeClip(tone([5, 3, 1]), RATE, one(4), voice);
    expect('grade' in right && isPass(right.grade)).toBe(true);
    const wrong = gradeClip(tone([1, 3, 5]), RATE, one(4), voice);
    expect('grade' in wrong && isPass(wrong.grade)).toBe(false);
  });
  it('im lặng thì báo chưa đo được, không chấm bừa', () => {
    const outcome = gradeClip(new Float32Array(RATE), RATE, one(1), voice);
    expect(outcome).toEqual({ unmeasured: 'quiet' });
  });
});

const target: TargetUnit[] = [
  { char: '你', syllable: 'ni', marked: 'nǐ' },
  { char: '们', syllable: 'men', marked: 'men' },
];
const match = (verdict: SpeechMatch['verdict'], hits: boolean[]): SpeechMatch => ({
  text: '你',
  hits,
  matched: hits.filter(Boolean).length,
  extra: 0,
  verdict,
});

describe('gradeSpeech', () => {
  it('máy hiểu đúng là Đạt', () => {
    expect(gradeSpeech(target, match('ok', [true, true]))).toEqual({ level: 'ok', advice: null });
  });
  it('gần đúng nêu chữ nghe không ra', () => {
    const grade = gradeSpeech(target, match('close', [true, false]));
    expect(grade.level).toBe('close');
    expect(grade.advice).toContain('们 men');
  });
  it('gần đúng mà đủ chữ thì nói là thừa chữ', () => {
    expect(gradeSpeech(target, match('close', [true, true])).advice).toContain('thêm chữ');
  });
  it('nghe khác nhiều là Chưa đạt', () => {
    expect(gradeSpeech(target, match('miss', [false, false])).level).toBe('miss');
  });
});

import { describe, expect, it } from 'vitest';
import { analyze } from './analyze';
import { contours, semitones } from './contour';
import { expectedTones, type Expected } from './expected';
import { template } from './tones';
import { calibrate, parseVoice, type VoiceProfile } from './voice';
import { trackPitch } from './yin';

const RATE = 48_000;
const voice: VoiceProfile = { center: semitones(180), range: 8 };

/** Tiếng giả: có hài âm, cao độ đi theo thang mức 1–5 của giọng ở trên. */
function tone(levels: readonly number[], seconds = 0.4, base = 180, volume = 0.3): Float32Array {
  const data = new Float32Array(Math.round(RATE * seconds));
  let phase = 0;
  for (let i = 0; i < data.length; i++) {
    const at = (i / (data.length - 1)) * (levels.length - 1);
    const j = Math.min(levels.length - 2, Math.floor(at));
    const level = levels[j]! + (levels[j + 1]! - levels[j]!) * (at - j);
    phase += (2 * Math.PI * base * 2 ** (((level - 3) * 2) / 12)) / RATE;
    const edge = Math.min(1, i / 480, (data.length - 1 - i) / 480);
    data[i] = volume * edge * (Math.sin(phase) + 0.5 * Math.sin(2 * phase)) * 0.66;
  }
  return data;
}

const join = (...parts: Float32Array[]) => {
  const all = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const part of parts) {
    all.set(part, at);
    at += part.length;
  }
  return all;
};
const silence = (seconds: number) => new Float32Array(Math.round(RATE * seconds));
const one = (t: number): Expected[] => [{ marked: 'ma', tone: t, written: t, final: true }];
const judge = (samples: Float32Array, expected: Expected[], v: VoiceProfile | null = voice) => {
  const result = analyze(join(silence(0.2), samples, silence(0.2)), RATE, expected, v);
  if (!result.ok) throw new Error(result.reason);
  return result.syllables.map((s) => s.advice.good);
};

describe('đo cao độ', () => {
  it.each([90, 150, 220, 380])('đo đúng %i Hz', (hz) => {
    const found = trackPitch(tone([3, 3], 0.3, hz), RATE).flatMap((f) => f.hz ?? []);
    expect(found.length).toBeGreaterThan(15);
    for (const value of found) expect(Math.abs(semitones(value) - semitones(hz))).toBeLessThan(0.4);
  });

  it('im lặng và tiếng ồn thì chưa đo được', () => {
    expect(contours(trackPitch(silence(1), RATE), 1)).toEqual({ ok: false, reason: 'quiet' });
    let seed = 7;
    const noise = silence(1).map(() => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647 - 0.5) * 0.4;
    });
    expect(contours(trackPitch(noise, RATE), 1).ok).toBe(false);
  });

  it('tiếng quá ngắn thì chưa đo được', () => {
    expect(contours(trackPitch(tone([3, 3], 0.08), RATE), 1)).toEqual({ ok: false, reason: 'short' });
  });
});

describe('gợi ý thanh', () => {
  const samples = [1, 2, 3, 4].map((t) => tone(template(t, true)));

  it.each([1, 2, 3, 4])('đọc đúng thanh %i thì khen, đọc thanh khác thì nhắc', (t) => {
    samples.forEach((sample, i) => expect(judge(sample, one(t))).toEqual([i + 1 === t]));
  });

  it('chưa hiệu chỉnh vẫn nhận ra dáng thanh 1, 2, 4', () => {
    for (const t of [1, 2, 4]) expect(judge(samples[t - 1]!, one(t), null)).toEqual([true]);
    expect(judge(samples[2]!, one(3), null)).toEqual([true]);
  });

  it('thanh 4 rơi yếu và thanh 1 đọc thấp bị nhắc', () => {
    expect(judge(tone([4, 3]), one(4))).toEqual([false]);
    expect(judge(tone([2, 2]), one(1))).toEqual([false]);
  });

  it('thanh 3 đứt giọng ở chỗ thấp vẫn là một âm tiết', () => {
    const broken = join(tone([2, 1], 0.2), silence(0.12), tone([1.2, 4], 0.2));
    expect(judge(broken, one(3))).toEqual([true]);
  });

  it('tách được hai âm tiết cách nhau', () => {
    const word = expectedTones('老师', 'lǎoshī')!;
    const sound = join(tone([2, 1], 0.3), silence(0.08), tone([5, 5], 0.3));
    expect(judge(sound, word)).toEqual([true, true]);
  });

  it('hai âm tiết dính liền, không có chỗ trũng thì nói chưa tách được', () => {
    const word = expectedTones('妈妈', 'māma')!;
    const result = analyze(join(silence(0.1), tone([4, 4], 0.7), silence(0.1)), RATE, word, voice);
    expect(result).toEqual({ ok: false, reason: 'split' });
  });
});

describe('thanh cần đọc', () => {
  const tones = (zh: string, pinyin: string) => expectedTones(zh, pinyin)?.map((e) => e.tone);

  it('tính biến điệu 3+3, 不, 一', () => {
    expect(tones('你好', 'nǐ hǎo')).toEqual([2, 3]);
    expect(tones('不是', 'bù shì')).toEqual([2, 4]);
    expect(tones('一个', 'yī gè')).toEqual([2, 4]);
    expect(tones('一天', 'yī tiān')).toEqual([4, 1]);
    expect(tones('谢谢', 'xièxie')).toEqual([4, 5]);
  });

  it('âm uốn lưỡi 儿 tính chung một âm tiết', () => {
    expect(tones('哪儿', 'nǎr')).toEqual([3]);
  });

  it('câu dài không đo', () => {
    expect(expectedTones('您呢朋友', 'nín ne péngyou')).toBeNull();
  });
});

describe('hiệu chỉnh giọng', () => {
  const takes = [1, 2, 3, 4].map((t) => {
    const found = contours(trackPitch(tone(template(t, true)), RATE), 1);
    if (!found.ok) throw new Error(found.reason);
    return found.voiced;
  });

  it('lấy được giữa giọng và quãng giọng', () => {
    const profile = calibrate(takes)!;
    expect(Math.abs(profile.center - voice.center)).toBeLessThan(0.7);
    expect(Math.abs(profile.range - voice.range)).toBeLessThan(1.5);
    expect(parseVoice(JSON.stringify(profile))).toEqual(profile);
  });

  it('thanh 1 không cao hơn thanh 3 thì không nhận', () => {
    expect(calibrate([takes[2]!, takes[1]!, takes[0]!, takes[3]!])).toBeNull();
    expect(parseVoice('hỏng')).toBeNull();
  });
});

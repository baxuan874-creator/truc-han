// Luật cho từng câu: chữ khớp danh sách từ, giản thể, pinyin khớp từng từ.
import type { Sentence } from '../../src/core/content/types';
import { splitSyllables, stripTones, toneOf } from '../../src/core/pinyin/pinyin';
import { traditionalChars } from './hanzi';
import type { Report } from './report';

/** Từ (hoặc tên riêng) → các cách đọc được phép. */
export type Readings = Map<string, string[]>;

const PUNCTUATION = /[\s，。！？、；：“”‘’（）《》…—,.!?;:'"()-]/g;

export function checkSentence(sentence: Sentence, readings: Readings, report: Report): void {
  const where = `Câu ${sentence.id} "${sentence.zh}"`;
  if (sentence.zh.replace(PUNCTUATION, '') !== sentence.tokens.join('')) {
    report.errors.push(`${where}: tokens ghép lại không khớp câu`);
  }
  const traditional = traditionalChars(sentence.zh);
  if (traditional.length > 0) {
    report.errors.push(`${where}: có chữ phồn thể ${traditional.join(' ')}`);
  }
  const unknown = sentence.tokens.filter((t) => !readings.has(t));
  if (unknown.length > 0) {
    report.errors.push(`${where}: từ chưa học tới bài này: ${unknown.join(', ')}`);
    return;
  }
  checkPinyin(sentence, readings, where, report);
}

function checkPinyin(sentence: Sentence, readings: Readings, where: string, report: Report): void {
  const actual = splitSyllables(sentence.pinyin);
  if (!actual) {
    report.errors.push(`${where}: pinyin "${sentence.pinyin}" không hợp lệ`);
    return;
  }
  let position = 0;
  for (const token of sentence.tokens) {
    // Từ đồng hình có nhiều cách đọc: chọn cách khớp nhất.
    const options = (readings.get(token) ?? []).map((reading) => {
      const expected = splitSyllables(reading) ?? [];
      const got = actual.slice(position, position + expected.length);
      const letters =
        got.length === expected.length &&
        expected.every((s, i) => stripTones(s) === stripTones(got[i] ?? ''));
      const next = actual[position + expected.length];
      // Biến điệu: 不 đọc bú khi đứng trước thanh 4.
      const sandhi = token === '不' && next !== undefined && toneOf(next) === 4;
      const tones = expected.every((s, i) => toneOf(got[i] ?? '') === (sandhi ? 2 : toneOf(s)));
      return { reading, size: expected.length, letters, tones };
    });
    const best = options.find((o) => o.letters && o.tones) ?? options.find((o) => o.letters);
    if (!best) {
      report.errors.push(`${where}: pinyin không khớp từ "${token}"`);
      return;
    }
    if (!best.tones) {
      report.warnings.push(`${where}: thanh điệu của "${token}" khác "${best.reading}", cần soát`);
    }
    position += best.size;
  }
  if (position !== actual.length) report.errors.push(`${where}: pinyin thừa âm tiết`);
}

// Luật cho danh sách từ: mã, pinyin, chữ giản thể, đúng cấp theo đề cương.
import { compactPinyin, toNumbered } from '../../src/core/pinyin/pinyin';
import { traditionalChars } from './hanzi';
import type { Content } from './load';
import { checkUnique, type Report } from './report';

export function checkWords({ words, syllabus }: Content, report: Report): void {
  checkUnique(words.map((w) => w.id), 'mã từ', report);
  for (const word of words) {
    const where = `Từ ${word.id}`;
    const numbered = toNumbered(word.pinyin);
    if (!numbered) {
      report.errors.push(`${where}: pinyin "${word.pinyin}" không hợp lệ`);
    } else if (word.id !== `w:${word.hanzi}|${numbered}`) {
      report.errors.push(`${where}: mã phải là "w:${word.hanzi}|${numbered}"`);
    }
    const traditional = traditionalChars(word.hanzi);
    if (traditional.length > 0) {
      report.errors.push(`${where}: có chữ phồn thể ${traditional.join(' ')}`);
    }
    const entries = syllabus.get(word.level);
    if (!entries) {
      report.errors.push(`${where}: chưa có file content/syllabus/hsk${word.level}.tsv`);
      continue;
    }
    const matches = entries.filter((e) => e.word === word.hanzi);
    if (matches.length === 0) {
      report.errors.push(`${where}: "${word.hanzi}" không có trong đề cương cấp ${word.level}`);
    } else if (!matches.some((e) => compactPinyin(e.pinyin) === compactPinyin(word.pinyin))) {
      const expected = matches.map((e) => e.pinyin).join(' / ');
      report.errors.push(`${where}: pinyin "${word.pinyin}" khác đề cương "${expected}"`);
    }
  }
}

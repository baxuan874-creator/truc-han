import { describe, expect, it } from 'vitest';
import type { Sentence, Word } from '../content/types';
import { tokenRange } from '../lesson/blank';
import {
  canOrderChinese,
  canDictate,
  canOrderVietnamese,
  cloze,
  dictation,
  orderChinese,
  orderVietnamese,
} from './sentenceExercises';
import { vietnameseTiles } from './vietnamese';

const word = (hanzi: string, vi: string, pos = 'danh từ'): Word => ({
  id: `w:${hanzi}`,
  hanzi,
  pinyin: 'a',
  pos: [pos],
  vi: [vi],
  level: 1,
  status: 'draft',
});
const sentence = (zh: string, tokens: string[], vi: string): Sentence => ({
  id: `s:${zh}`,
  zh,
  tokens,
  pinyin: 'a',
  vi,
  source: 'thử',
  status: 'draft',
});

const known = [
  word('你', 'bạn'),
  word('您', 'ông, bà'),
  word('好', 'khỏe'),
  word('很', 'rất', 'phó từ'),
  word('我', 'tôi'),
  word('也', 'cũng', 'phó từ'),
];
const fine = sentence('我很好。', ['我', '很', '好'], 'Tôi khỏe.');
const others = [fine, sentence('你也好', ['你', '也', '好'], 'Bạn cũng rất vui.')];
const seeds = Array.from({ length: 30 }, (_, i) => `hat-${i}`);

describe('chọn câu', () => {
  it('bỏ câu một mảnh hoặc có dấu phẩy', () => {
    expect(canOrderChinese(fine)).toBe(true);
    expect(canOrderChinese(sentence('好！', ['好'], 'Tốt!'))).toBe(false);
    expect(canOrderChinese(sentence('你，好', ['你', '好'], 'a b'))).toBe(false);
    expect(canOrderVietnamese(fine)).toBe(true);
    expect(canOrderVietnamese(sentence('好', ['好'], 'Tôi khỏe, còn bạn?'))).toBe(false);
  });

  it('tách câu tiếng Việt thành mảnh, bỏ dấu câu', () => {
    expect(vietnameseTiles('Còn thầy/cô thì sao ạ?')).toEqual([
      'còn', 'thầy/cô', 'thì', 'sao', 'ạ',
    ]);
  });
});

describe('mảnh gây nhiễu', () => {
  it.each(seeds)('E05 %s: không dùng từ dễ thay thế', (seed) => {
    const polite = sentence('您好', ['您', '好'], 'Chào ông ạ!');
    expect(orderChinese(polite, known, seed).tiles).not.toContain('你');
  });

  it.each(seeds)('E06 %s: không thêm nghĩa của từ có trong câu', (seed) => {
    const { tiles } = orderVietnamese(fine, others, known, seed);
    expect(tiles).not.toContain('rất');
    expect(tiles.length).toBe(4);
  });

  it.each(seeds)('E06 %s: không dùng "chào" vì "chào tạm biệt" cũng đúng', (seed) => {
    const bye = sentence('再见', ['再见'], 'Tạm biệt!');
    const hello = sentence('你好', ['你', '好'], 'Chào bạn!');
    expect(orderVietnamese(bye, [bye, hello], known, seed).tiles).not.toContain('chào');
  });
});

describe('điền chỗ trống', () => {
  it('ưu tiên che từ ngữ pháp', () => {
    expect(cloze(fine, known, known, 'x')?.wordId).toBe('w:很');
  });

  it('không có từ mới trong câu thì không tạo', () => {
    expect(cloze(fine, [], known, 'x')).toBeNull();
  });

  it('tìm đúng chỗ của từ, kể cả sau dấu câu và từ lặp', () => {
    expect(tokenRange('老师，您好！', ['老师', '您', '好'], 1)).toEqual({ start: 3, end: 4 });
    expect(tokenRange('好，好', ['好', '好'], 1)).toEqual({ start: 2, end: 3 });
    expect(tokenRange('你好', ['我'], 0)).toBeNull();
  });
});

describe('nghe rồi xếp câu (E09)', () => {
  const he: Word = { ...word('他', 'anh ấy'), pinyin: 'tā' };
  const she: Word = { ...word('她', 'cô ấy'), pinyin: 'tā' };
  const asked = sentence('他很好', ['他', '很', '好'], 'a');

  it('nhận cả câu có dấu phẩy, bỏ câu một mảnh', () => {
    expect(canDictate(sentence('你，好', ['你', '好'], 'a'))).toBe(true);
    expect(canDictate(sentence('好！', ['好'], 'a'))).toBe(false);
  });

  it.each(seeds)('%s: mảnh nhiễu không đọc giống mảnh đúng', (seed) => {
    const made = dictation(asked, [he, she, ...known], seed);
    expect(made.id).toBe(`E09:${asked.id}`);
    expect(made.type).toBe('E09');
    expect(made.answer).toEqual(asked.tokens);
    expect(made.tiles).not.toContain('她');
  });
});

import { describe, expect, it } from 'vitest';
import { canType, checkPinyin, hasThirdPair, numberedAnswer } from './typed';

const teacher = { hanzi: '老师', pinyin: 'lǎoshī' };
const thanks = { hanzi: '谢谢', pinyin: 'xièxie' };
const welcome = { hanzi: '不客气', pinyin: 'bú kèqi' };

describe('chấm pinyin gõ tay', () => {
  it('đúng chữ cái và số thanh', () => {
    expect(checkPinyin(teacher, 'lao3shi1')).toBe('ok');
    expect(checkPinyin(teacher, ' LAO3 shi1 ')).toBe('ok');
  });

  it('thiếu, sai hoặc đặt nhầm chỗ số thanh', () => {
    for (const typed of ['laoshi', 'lao2shi1', 'lao3shi', 'la3oshi1', 'lao3shi11', 'laoshi31']) {
      expect(checkPinyin(teacher, typed)).toBe('tones');
    }
  });

  it('sai chữ cái', () => {
    for (const typed of ['', 'lao3si1', 'lao3', 'lao3shi1a']) {
      expect(checkPinyin(teacher, typed)).toBe('letters');
    }
  });

  it('thanh nhẹ ghi 5, 0 hoặc bỏ trống; ghi thanh khác là sai', () => {
    for (const typed of ['xie4xie', 'xie4xie5', 'xie4xie0']) {
      expect(checkPinyin(thanks, typed)).toBe('ok');
    }
    expect(checkPinyin(thanks, 'xie4xie4')).toBe('tones');
  });

  it('不 ghi thanh gốc hay thanh đọc đều được', () => {
    expect(checkPinyin(welcome, 'bu2ke4qi')).toBe('ok');
    expect(checkPinyin(welcome, 'bu4ke4qi5')).toBe('ok');
    expect(checkPinyin(welcome, 'bu1ke4qi5')).toBe('tones');
  });

  it('gõ ü bằng ü, v hoặc u:', () => {
    const woman = { hanzi: '女', pinyin: 'nǚ' };
    for (const typed of ['nü3', 'nv3', 'nu:3']) expect(checkPinyin(woman, typed)).toBe('ok');
    expect(checkPinyin(woman, 'nu3')).toBe('letters');
  });

  it('hai thanh 3 vẫn ghi 3', () => {
    const hello = { hanzi: '你好', pinyin: 'nǐ hǎo' };
    expect(checkPinyin(hello, 'ni3hao3')).toBe('ok');
    expect(checkPinyin(hello, 'ni2hao3')).toBe('tones');
    expect(hasThirdPair(hello.pinyin)).toBe(true);
    expect(hasThirdPair(teacher.pinyin)).toBe(false);
  });

  it('viết đáp án dạng số; pinyin hỏng thì không chấm', () => {
    expect(numberedAnswer('xièxie')).toBe('xie4 xie5');
    expect(canType(teacher)).toBe(true);
    expect(canType({ hanzi: '？', pinyin: '???' })).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import { compactPinyin, splitSyllables, stripTones, toNumbered } from './pinyin';

describe('pinyin', () => {
  it('tách âm tiết', () => {
    expect(splitSyllables('nǐ hǎo')).toEqual(['nǐ', 'hǎo']);
    expect(splitSyllables('lǎoshī')).toEqual(['lǎo', 'shī']);
    expect(splitSyllables('zàijiàn')).toEqual(['zài', 'jiàn']);
    expect(splitSyllables("nǚ'ér")).toEqual(['nǚ', 'ér']);
    expect(splitSyllables('fāngàn')).toEqual(['fān', 'gàn']);
    expect(splitSyllables('yíhuìr')).toEqual(['yí', 'huì', 'r']);
  });

  it('báo pinyin sai', () => {
    expect(splitSyllables('hxo')).toBeNull();
    expect(splitSyllables('hǎǒ')).toBeNull();
    expect(splitSyllables('')).toBeNull();
  });

  it('đổi sang dạng số, thanh nhẹ là 5', () => {
    expect(toNumbered('lǎoshī')).toBe('lao3shi1');
    expect(toNumbered('xièxie')).toBe('xie4xie5');
    expect(toNumbered('bú kèqi')).toBe('bu2ke4qi5');
    expect(toNumbered('nǚ')).toBe('nü3');
  });

  it('bỏ dấu và rút gọn', () => {
    expect(stripTones('Nǚ')).toBe('nü');
    expect(compactPinyin('Lǎoshī, nín hǎo!')).toBe('lǎoshīnínhǎo');
  });
});

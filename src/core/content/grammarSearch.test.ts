import { describe, expect, it } from 'vitest';
import { plain, searchGrammar } from './grammarSearch';
import { GRAMMAR_ENTRIES } from './repo';

const ids = (level: number | null, query: string) =>
  searchGrammar(GRAMMAR_ENTRIES, level, query).map((e) => e.point.id);

describe('tìm ngữ pháp', () => {
  it('bỏ dấu tiếng Việt và dấu pinyin', () => {
    expect(plain('Đã Chào Hỏi')).toBe('da chao hoi');
    expect(plain('Nǐ ne')).toBe('ni ne');
  });

  it('lọc theo cấp', () => {
    expect(ids(1, '').length).toBe(GRAMMAR_ENTRIES.filter((e) => e.point.level === 1).length);
    expect(ids(7, '')).toEqual([]);
  });

  it('tìm bằng chữ Hán hoặc tiếng Việt không dấu', () => {
    expect(ids(null, '呢')).toContain('g:hsk1-ne');
    expect(ids(null, 'chao hoi')).toContain('g:hsk1-chao-hoi');
    expect(ids(null, 'khong co chu nay')).toEqual([]);
  });
});

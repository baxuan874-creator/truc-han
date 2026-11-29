import { describe, expect, it } from 'vitest';
import type { Word } from '../content/types';
import { spreadTypes } from './order';
import { testWord } from './testData';
import { choiceFor, listenFor, matchFor } from './wordExercises';

const words = Array.from({ length: 8 }, (_, i) => testWord(i));
const [first, second] = words as [Word, Word];
// Đồng nghĩa với từ đầu (khác phần trong ngoặc, khác chữ hoa) và đồng hình với từ thứ hai.
const synonym: Word = { ...testWord(8), vi: ['khác', 'Nghĩa0 (chú thích)'] };
const homograph: Word = { ...testWord(9), hanzi: second.hanzi };
const seeds = Array.from({ length: 30 }, (_, i) => `hat-${i}`);

describe('chọn đáp án', () => {
  it.each(seeds)('%s: không đưa từ đồng nghĩa hoặc đồng hình gây hai đáp án', (seed) => {
    const meaning = choiceFor('E02', first, [[synonym, ...words.slice(1)]], seed);
    expect(meaning?.options).not.toContain(synonym.id);
    const hanzi = choiceFor('E03', second, [[homograph, ...words]], seed);
    expect(hanzi?.options).not.toContain(homograph.id);
  });

  it('lấy nhóm ưu tiên trước, thiếu mới lấy nhóm sau', () => {
    const made = choiceFor('E02', first, [words.slice(0, 3), words.slice(3)], 'x');
    expect(made?.options.length).toBe(4);
    for (const word of words.slice(0, 3)) expect(made?.options).toContain(word.id);
  });

  it('không đủ hai lựa chọn thì không tạo', () => {
    expect(choiceFor('E02', first, [[first, synonym]], 'x')).toBeNull();
  });
});

describe('nghe một từ (E08)', () => {
  // Khác chữ, khác nghĩa nhưng đọc giống từ thứ hai (như 他 và 她).
  const homophone: Word = { ...testWord(10), pinyin: second.pinyin };
  const particle: Word = testWord(11, 'trợ từ');

  it.each(seeds)('%s: không có hai lựa chọn đọc giống nhau hoặc đồng nghĩa', (seed) => {
    for (const ask of ['meaning', 'hanzi'] as const) {
      const made = listenFor(ask, second, [[homophone, particle, ...words]], seed);
      expect(made?.options).toContain(second.id);
      expect(made?.options).not.toContain(homophone.id);
      expect(made?.options).not.toContain(particle.id);
      const same = listenFor(ask, first, [[synonym, ...words]], seed);
      expect(same?.options).not.toContain(synonym.id);
    }
  });

  it('không hỏi nghe riêng trợ từ', () => {
    expect(listenFor('meaning', particle, [words], 'x')).toBeNull();
  });
});

describe('ghép cặp', () => {
  it('lấy theo thứ tự ưu tiên, bỏ từ trùng nghĩa', () => {
    const made = matchFor('E04:1', [first, synonym, ...words.slice(1)], 'x');
    expect([...(made?.wordIds ?? [])].sort()).toEqual(
      words.slice(0, 4).map((w) => w.id).sort(),
    );
  });
});

describe('xen dạng câu', () => {
  const types = (list: string) => spreadTypes([...list].map((type) => ({ type }))).map((e) => e.type);

  it('tách chuỗi 3 câu cùng dạng', () => {
    expect(types('aaabb').join('')).toBe('aabab');
  });

  it('chỉ còn một dạng thì giữ nguyên', () => {
    expect(types('aaaa').join('')).toBe('aaaa');
  });
});

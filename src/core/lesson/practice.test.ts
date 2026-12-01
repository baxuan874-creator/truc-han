import { describe, expect, it } from 'vitest';
import { testWord } from '../generator/testData';
import { isGraded, type Exercise } from './exercise';
import { typeIn } from './grade';
import { mistakesOf } from './mistakes';
import { advance, assess, startSession } from './session';
import { summarize } from './summary';

const word = testWord(0); // bā
const list: Exercise[] = [
  { id: 'E14:a', type: 'E14', char: 'a', wordId: word.id },
  { id: `E15:${word.id}`, type: 'E15', wordId: word.id },
];

describe('câu tô chữ và gõ pinyin trong bài', () => {
  it('tô chữ không tính điểm; gõ pinyin có tính', () => {
    expect(list.map(isGraded)).toEqual([false, true]);
  });

  it('tô chữ chưa đạt thì từ vào danh sách cần ôn, không vào sổ lỗi', () => {
    let s = startSession('l', list);
    s = assess(s, list, false, 1000);
    expect(s.missedWords).toEqual([word.id]);
    expect(summarize(s, list).written).toEqual({ good: 0, total: 1 });
    expect(mistakesOf(list, s)).toEqual([]);
    expect(advance(s, list, 0)).toBe(s); // câu luyện không đi bằng advance
  });

  it('gõ đúng và sai', () => {
    const start = assess(startSession('l', list), list, true, 0);
    const right = typeIn(start, list, word, 'ba1');
    expect(right.result).toEqual({ choice: 'ba1', correct: true });
    expect(summarize(right, list).written).toEqual({ good: 1, total: 1 });
    const wrong = typeIn(start, list, word, 'ba2');
    expect(wrong.result?.correct).toBe(false);
    expect(wrong.missedWords).toEqual([word.id]);
    expect(mistakesOf(list, wrong)).toEqual([{ id: word.id, type: 'word' }]);
    expect(typeIn(right, list, word, 'ba2')).toBe(right); // đã chấm rồi
    expect(typeIn(start, list, word, '')).toBe(start);
  });
});

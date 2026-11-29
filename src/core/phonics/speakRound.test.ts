import { describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { SPEAK_ROUND, speakRound } from './speakRound';

describe('lượt đọc theo', () => {
  const { words, sentences } = testLesson(10, 0);

  it('đủ số câu, không trùng, cùng seed cùng lượt', () => {
    const round = speakRound(words, sentences, 'a');
    expect(round.length).toBe(SPEAK_ROUND);
    expect(new Set(round.map((item) => item.id)).size).toBe(SPEAK_ROUND);
    expect(speakRound(words, sentences, 'a')).toEqual(round);
  });

  it('không có câu thì đọc toàn từ', () => {
    const round = speakRound(words, [], 'a');
    expect(round.length).toBe(SPEAK_ROUND);
    expect(round.every((item) => words.some((w) => w.id === item.id))).toBe(true);
  });
});

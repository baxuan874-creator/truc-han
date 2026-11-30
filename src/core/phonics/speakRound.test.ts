import { describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { machineRound, SPEAK_ROUND, speakRound } from './speakRound';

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

  it('lượt đọc cho máy nghe chỉ gồm câu, không quá số câu của lượt', () => {
    const many = testLesson(10, 12).sentences;
    const round = machineRound(many, 'a');
    expect(round.length).toBe(Math.min(SPEAK_ROUND, many.length));
    expect(round.every((item) => many.some((s) => s.id === item.id))).toBe(true);
    expect(machineRound([], 'a')).toEqual([]);
  });
});

import { describe, expect, it } from 'vitest';
import { findStory } from '../content/repo';
import { addScores, dialogueOptions, dialogueScore, progressOf } from './play';

const story = findStory('hsk1-u01-t1')!;
const places = story.lines.filter((line) => line.choice);

describe('chọn lời thoại', () => {
  it('mỗi chỗ chọn có đúng một đáp án đúng, thứ tự cố định', () => {
    for (const line of places) {
      const options = dialogueOptions(line);
      expect(options).toHaveLength(line.choice!.wrong.length + 1);
      expect(options.filter((o) => o.correct).map((o) => o.zh)).toEqual([line.zh]);
      expect(options).toEqual(dialogueOptions(line));
    }
  });

  it('đáp án đúng không phải lúc nào cũng ở một vị trí', () => {
    const spots = places.map((line) => dialogueOptions(line).findIndex((o) => o.correct));
    expect(new Set(spots).size).toBeGreaterThan(1);
  });

  it('câu thường không có lựa chọn', () => {
    expect(dialogueOptions(story.lines.find((line) => !line.choice)!)).toEqual([]);
  });
});

describe('diễn biến truyện', () => {
  it('dừng trước từng chỗ chọn rồi đi tiếp tới hết', () => {
    const results: boolean[] = [];
    for (const line of places) {
      const now = progressOf(story, results);
      expect(now.pending?.id).toBe(line.id);
      expect(now.shown).toEqual(story.lines.slice(0, story.lines.indexOf(line)));
      expect(now.step).toBe(results.length + 1);
      expect(now.steps).toBe(places.length);
      results.push(true);
    }
    const end = progressOf(story, results);
    expect(end.pending).toBeNull();
    expect(end.shown).toEqual(story.lines);
  });

  it('gộp điểm chọn lời thoại và câu hỏi', () => {
    expect(dialogueScore([true, false, true])).toEqual({ correct: 2, total: 3 });
    expect(addScores({ correct: 2, total: 3 }, { correct: 3, total: 3 })).toEqual({
      correct: 5,
      total: 6,
    });
  });
});

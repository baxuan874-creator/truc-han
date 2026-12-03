import { describe, expect, it } from 'vitest';
import type { Sentence, UnitFile } from '../content/types';
import { buildPath } from '../path/path';
import { VIEW } from './layout';
import { learnedSentences, nextActivity, reactionAt, sentenceAt, TRUC, walkTarget } from './truc';
import { dropsOn, totalDrops } from './water';

const sentence = (id: string): Sentence => ({
  id,
  zh: '你好！',
  tokens: ['你好'],
  pinyin: 'Nǐ hǎo!',
  vi: 'Chào bạn!',
  source: 'test',
  status: 'draft',
});
const unit = (id: string, word: string): UnitFile => ({
  id,
  level: 1,
  title: id,
  mission: '',
  lessons: [{ id: `${id}-l1`, title: '', newWords: [word], grammar: [], sentences: [`${id}-s`] }],
  sentences: [sentence(`${id}-s`)],
});
const units = [unit('u1', 'a'), unit('u2', 'b')];

describe('tưới nước', () => {
  it('chỉ đếm lần đúng của ngày đó, theo unit của từ', () => {
    const day = '2026-12-03';
    const drops = dropsOn(
      units,
      [
        { wordId: 'a', day, correct: true },
        { wordId: 'a', day, correct: true },
        { wordId: 'b', day, correct: false },
        { wordId: 'b', day: '2026-12-02', correct: true },
        { wordId: 'mất', day, correct: true },
      ],
      day,
    );
    expect(drops).toEqual({ u1: 2 });
    expect(totalDrops(drops)).toBe(2);
  });
});

describe('Trúc trong vườn', () => {
  it('tối ngủ là chính, sáng không ngủ', () => {
    expect(nextActivity('evening', 0.5)).toBe('sleep');
    for (let i = 0; i < 20; i++) expect(nextActivity('morning', i / 20)).not.toBe('sleep');
  });

  it('đi trong khung đang nhìn, không ra khỏi cảnh', () => {
    for (const left of [0, 200, 600]) {
      for (const roll of [0, 0.3, 0.7, 0.999]) {
        const x = walkTarget(TRUC.start, left, 800, roll);
        expect(x).toBeGreaterThanOrEqual(Math.min(left, 800 - TRUC.size));
        expect(x).toBeLessThanOrEqual(Math.min(left + VIEW, 800) - TRUC.size);
      }
    }
    expect(Math.abs(walkTarget(128, 0, VIEW, 0.5) - 128)).toBeGreaterThanOrEqual(TRUC.minStep);
  });

  it('chỉ nói câu của bài đã học, đi vòng', () => {
    const path = buildPath(units, [], [{ id: 'a#read' }]);
    const said = learnedSentences(units, path);
    expect(said.map((s) => s.id)).toEqual(['u1-s']);
    expect(sentenceAt(said, 5, 3)?.id).toBe('u1-s');
    expect(sentenceAt([], 0, 0)).toBeNull();
  });

  it('đang ngủ mà chạm thì tỉnh dậy', () => {
    expect(reactionAt(0, true).say).toContain('dậy');
    expect(reactionAt(0, false)).toEqual(reactionAt(3, false));
  });
});

import { describe, expect, it } from 'vitest';
import { findLesson, UNITS } from '../content/repo';
import { alignRuby } from './ruby';

describe('pinyin trên chữ', () => {
  it('ghép từng chữ, giữ dấu câu', () => {
    expect(alignRuby('你好！', 'Nǐ hǎo!')).toEqual([
      { char: '你', syllable: 'nǐ', tone: 3 },
      { char: '好', syllable: 'hǎo', tone: 3 },
      { char: '！', syllable: null, tone: 0 },
    ]);
  });

  it('không khớp số âm tiết thì trả null', () => {
    expect(alignRuby('你好', 'nǐ')).toBeNull();
  });

  it('ghép được mọi từ và câu đang có', () => {
    const failed = UNITS.flatMap((unit) =>
      unit.lessons.flatMap((lesson) => {
        const data = findLesson(lesson.id);
        const items = [
          ...(data?.words.map((w) => [w.hanzi, w.pinyin] as const) ?? []),
          ...(data?.sentences.map((s) => [s.zh, s.pinyin] as const) ?? []),
        ];
        return items.filter(([zh, py]) => !alignRuby(zh, py)).map(([zh]) => zh);
      }),
    );
    expect(failed).toEqual([]);
  });
});

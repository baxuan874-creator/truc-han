import { describe, expect, it } from 'vitest';
import { findStory, STORIES, UNITS, wordsKnownAt } from '../content/repo';
import type { Story, Unit } from '../content/types';
import { buildPath } from '../path/path';
import { optionOrder, scoreOf } from './quiz';
import { countReadable, storyUnlocked } from './readable';
import { formatResult, parseResult } from './result';
import { piecesOf } from './tokens';

const story = findStory('hsk1-u01-t1')!;
const words = wordsKnownAt(story.unitId);

describe('tách câu thành từ', () => {
  it('giữ đúng thứ tự từ và dấu câu, ghép lại thành câu gốc', () => {
    for (const line of story.lines) {
      const pieces = piecesOf(line, words, []);
      expect(pieces.map((p) => p.text).join('')).toBe(line.zh);
    }
  });

  it('mỗi từ có đoạn pinyin và nghĩa riêng', () => {
    const line = story.lines[0]!; // 老师，您好！
    const tokens = piecesOf(line, words, []).flatMap((p) => (p.kind === 'token' ? [p] : []));
    expect(tokens.map((t) => t.text)).toEqual(['老师', '您', '好']);
    expect(tokens.map((t) => t.pinyin)).toEqual(['lǎoshī', 'nín', 'hǎo']);
    expect(tokens.every((t) => t.word)).toBe(true);
    expect(tokens[0]?.ruby?.map((r) => r.char)).toEqual(['老', '师']);
  });

  it('tên riêng tra được dù không có trong danh sách từ', () => {
    const line = { zh: '小明好！', tokens: ['小明', '好'], pinyin: 'Xiǎomíng hǎo!' };
    const pieces = piecesOf(line, words, [{ zh: '小明', pinyin: 'Xiǎomíng', vi: 'Tiểu Minh' }]);
    expect(pieces[0]).toMatchObject({ kind: 'token', text: '小明', name: { vi: 'Tiểu Minh' } });
  });
});

describe('câu hỏi hiểu bài', () => {
  const q = story.questions[0]!;

  it('thứ tự đáp án cố định và đủ mọi đáp án', () => {
    const order = optionOrder(story.id, q);
    expect(order).toEqual(optionOrder(story.id, q));
    expect([...order].sort()).toEqual(q.options.map((_, i) => i));
  });

  it('tính điểm, câu chưa trả lời là sai', () => {
    const right = story.questions.map((x) => x.answer);
    expect(scoreOf(story.questions, right)).toEqual({ correct: right.length, total: right.length });
    expect(scoreOf(story.questions, [right[0]!, null, null])).toEqual({
      correct: 1,
      total: right.length,
    });
  });
});

describe('mở truyện', () => {
  const unit = UNITS.find((u) => u.id === story.unitId)!;
  const cards = unit.lessons.flatMap((l) => l.newWords).map((id) => ({ id: `${id}#read` }));

  it('chỉ mở khi đã học xong mọi bài của unit (không cần qua kiểm tra)', () => {
    expect(storyUnlocked(buildPath(UNITS, [], []), story)).toBe(false);
    expect(storyUnlocked(buildPath(UNITS, [], cards), story)).toBe(true);
    expect(storyUnlocked(buildPath(UNITS, [], cards), { unitId: 'khong-co' })).toBe(false);
  });

  it('đếm truyện đã mở để giao nhiệm vụ', () => {
    const ids = new Set(cards.map((c) => c.id));
    expect(countReadable(UNITS, STORIES, new Set())).toBe(0);
    expect(countReadable(UNITS, STORIES, ids)).toBe(1);
    const lone = { ...story, unitId: 'khong-co' } as Story;
    expect(countReadable(UNITS as readonly Unit[], [lone], ids)).toBe(0);
  });
});

describe('lưu kết quả', () => {
  it('ghi rồi đọc lại đúng, chữ hỏng thì bỏ', () => {
    const result = { day: '2026-12-02', correct: 2, total: 3 };
    expect(parseResult(formatResult(result))).toEqual(result);
    expect(parseResult('abc')).toBeNull();
    expect(parseResult('2026-12-02|4|3')).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { testLesson } from '../generator/testData';
import { mistakesOf } from '../lesson/mistakes';
import { answer, arrange, matchTriple } from '../lesson/grade';
import { startSession } from '../lesson/session';
import type { Exercise } from '../lesson/exercise';
import { addClear, addMiss, isOpen, isReady, NOTE, type NoteEntry } from './entry';
import { parseNote } from './parse';
import { buildRound, listeningIds, type Content } from './round';

const data = testLesson(6, 4);
const content: Content = {
  words: data.known,
  home: (id) => (data.known.some((w) => w.id === id) ? { ...data, words: data.known } : null),
};
const withSentences: Content = {
  words: data.known,
  home: (id) =>
    content.home(id) ?? (data.sentences.some((s) => s.id === id) ? data : null),
};
const [first, second] = data.words;
const word = (id: string, more: Partial<NoteEntry> = {}): NoteEntry => ({
  ...addMiss(undefined, { id, type: 'word' }, '2026-12-01'),
  ...more,
});

describe('mục sổ lỗi', () => {
  it('sai nhiều lần trong ngày chỉ đếm một, sang ngày khác mới cộng', () => {
    const mistake = { id: 'w', type: 'word' as const };
    const once = addMiss(undefined, mistake, '2026-12-01');
    expect(addMiss(once, mistake, '2026-12-01').misses).toBe(1);
    expect(addMiss(once, mistake, '2026-12-02').misses).toBe(2);
  });

  it('đúng ở đủ số ngày khác nhau thì ra khỏi sổ; sai lại thì đếm lại', () => {
    let entry = word('w');
    entry = addClear(entry, '2026-12-01');
    expect(addClear(entry, '2026-12-01').clears).toBe(1);
    expect(isReady(entry, '2026-12-01')).toBe(false);
    expect(isReady(entry, '2026-12-02')).toBe(true);
    const done = addClear(entry, '2026-12-02');
    expect(isOpen(done)).toBe(false);
    expect(isOpen(addMiss(done, done, '2026-12-09'))).toBe(true);
  });

  it('đọc từ file sao lưu', () => {
    const entry = word('w');
    expect(parseNote(JSON.parse(JSON.stringify(entry)))).toEqual(entry);
    expect(parseNote({ ...entry, type: 'E01' })).toBeNull();
    expect(parseNote({ ...entry, lastMiss: 'x' })).toBeNull();
  });
});

describe('lỗi của một lượt làm bài', () => {
  const [a, b] = data.words as [(typeof data.words)[number], (typeof data.words)[number]];
  const exercises: Exercise[] = [
    { id: 'c', type: 'E02', wordId: a.id, options: [a.id, b.id] },
    { id: 't', type: 'E05', sentenceId: 's:0', tiles: ['x', 'y'], answer: ['y', 'x'], wordIds: [a.id, b.id] },
    {
      id: 'm',
      type: 'E04',
      wordIds: [a.id, b.id],
      pinyinOrder: [a.id, b.id],
      meaningOrder: [a.id, b.id],
    },
  ];

  it('không sai thì không ghi', () => {
    expect(mistakesOf(exercises, startSession('l', exercises))).toEqual([]);
  });

  it('câu xếp sai ghi câu, không ghi từng từ', () => {
    const start = { ...startSession('l', exercises), queue: ['t'] };
    const done = arrange(start, exercises, [0, 1]);
    expect(mistakesOf(exercises, done)).toEqual([{ id: 's:0', type: 'E05' }]);
  });

  it('câu chọn sai và ghép nhầm ghi từ, không ghi trùng', () => {
    let session = answer(startSession('l', exercises), exercises, b.id);
    session = { ...session, queue: ['m'], result: null };
    session = matchTriple(session, exercises, { hanzi: a.id, pinyin: b.id, meaning: a.id });
    expect(mistakesOf(exercises, session)).toEqual([{ id: a.id, type: 'word' }]);
  });
});

describe('lượt ôn từ lỗi', () => {
  it('bỏ mục đã ôn hôm nay, đã sửa xong, hoặc không còn trong nội dung', () => {
    const entries = [
      word(first!.id, { lastClear: '2026-12-01', clears: 1 }),
      word(second!.id, { clears: NOTE.clearDays }),
      word('w:khong-con'),
    ];
    expect(buildRound(entries, content, '2026-12-01', false)).toEqual([]);
    expect(buildRound(entries, content, '2026-12-02', false)).toHaveLength(1);
  });

  it('giới hạn số câu, mục sai nhiều được chọn trước', () => {
    const many = data.known.map((w) => word(w.id));
    const extra = testLesson(14, 0);
    const big: Content = { words: extra.known, home: () => extra };
    const entries = extra.known.map((w, i) => word(w.id, { misses: i === 13 ? 5 : 1 }));
    const round = buildRound(entries, big, '2026-12-02', false);
    expect(round).toHaveLength(NOTE.roundSize);
    expect(round.some((i) => i.entry.id === extra.known[13]!.id)).toBe(true);
    expect(buildRound(many, content, '2026-12-02', false)).toHaveLength(many.length);
  });

  it('câu hỏi đổi dạng theo số lần, đáp án luôn nằm trong lựa chọn', () => {
    const types = [1, 2, 3, 4].map((misses) => {
      const [item] = buildRound([word(first!.id, { misses })], content, '2026-12-02', false);
      const e = item!.exercise;
      if ('options' in e) expect(e.options).toContain(first!.id);
      return e.type;
    });
    expect(new Set(types).size).toBeGreaterThan(2);
  });

  it('từ hay quên được xem lại, ví dụ khác câu đang hỏi', () => {
    const entry = word(first!.id, { misses: NOTE.oftenMisses + 2 });
    const [item] = buildRound([entry], content, '2026-12-02', false);
    expect(item!.relearn).not.toBeNull();
    expect(item!.relearn!.example?.id).not.toBe(item!.sentence?.id);
    expect(buildRound([word(first!.id)], content, '2026-12-02', false)[0]!.relearn).toBeNull();
  });

  it('câu sai được hỏi lại đúng dạng; tắt nghe thì không có câu nghe', () => {
    const entries: NoteEntry[] = [
      addMiss(undefined, { id: 's:0', type: 'E09' }, '2026-12-01'),
      addMiss(undefined, { id: 's:1', type: 'E05' }, '2026-12-01'),
      ...data.words.map((w) => word(w.id, { misses: 3 })),
    ];
    const on = buildRound(entries, withSentences, '2026-12-02', false);
    expect(on.find((i) => i.entry.id === 's:0')?.exercise.type).toBe('E09');
    expect(on.find((i) => i.entry.id === 's:1')?.exercise.type).toBe('E05');
    expect(listeningIds(on).has('s:0')).toBe(true);
    const off = buildRound(entries, withSentences, '2026-12-02', true);
    expect(listeningIds(off).size).toBe(0);
    // Câu đã nằm trong sổ không bị dùng làm đề điền từ.
    const cloze = on.filter((i) => i.exercise.type === 'E07').map((i) => i.sentence?.id);
    expect(cloze).not.toContain('s:0');
    expect(new Set(cloze).size).toBe(cloze.length);
  });
});

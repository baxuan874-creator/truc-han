import { describe, expect, it } from 'vitest';
import { soundOf } from '../audio/sound';
import { findLesson, UNITS, type LessonData } from '../content/repo';
import type { Word } from '../content/types';
import { isGraded, isSpeaking, type Exercise } from '../lesson/exercise';
import { buildLesson } from './lessonBuilder';
import { RULES } from './rules';
import { testLesson } from './testData';

const real = UNITS.flatMap((unit) => unit.lessons).map((lesson): [string, LessonData] => {
  const data = findLesson(lesson.id);
  if (!data) throw new Error(`Không thấy bài ${lesson.id}`);
  return [lesson.id, data];
});
// Cỡ bài theo lộ trình: 6–10 từ mới, có và không có từ cũ.
const made = [6, 7, 8, 10].flatMap((n) =>
  [0, 2, 12].map((old): [string, LessonData] => [`giả ${n} từ mới, ${old} từ cũ`, testLesson(n, old)]),
);

/** Mã các từ được luyện trong một câu có chấm điểm. */
const wordsIn = (e: Exercise): string[] => {
  if (e.type === 'E01' || e.type === 'NP') return [];
  return 'wordIds' in e ? e.wordIds : [e.wordId];
};

describe('nội dung thật', () => {
  it('có bài để học, đủ từ', () => {
    expect(real.length).toBeGreaterThan(0);
    for (const [, data] of real) expect(data.words.length).toBe(data.lesson.newWords.length);
  });
});

describe.each([...real, ...made])('quy tắc sinh bài: %s', (_, data) => {
  const exercises = buildLesson(data);
  const graded = exercises.filter(isGraded);
  const fresh = new Set(data.words.map((w) => w.id));

  it('cùng nội dung cho cùng bài, mã câu không trùng', () => {
    expect(buildLesson(data)).toEqual(exercises);
    expect(new Set(exercises.map((e) => e.id)).size).toBe(exercises.length);
  });

  it(`có ${RULES.minGraded}–${RULES.maxGraded} câu chấm điểm`, () => {
    expect(graded.length).toBeGreaterThanOrEqual(RULES.minGraded);
    expect(graded.length).toBeLessThanOrEqual(RULES.maxGraded);
  });

  it('không quá 2 câu cùng dạng liên tiếp', () => {
    const types = exercises.map((e) => e.type);
    for (let i = 2; i < types.length; i++) {
      expect(new Set(types.slice(i - 2, i + 1)).size).toBeGreaterThan(1);
    }
  });

  it('mỗi từ mới: giới thiệu một lần, trước khi hỏi, được luyện ít nhất 2 lần', () => {
    for (const id of fresh) {
      const cards = exercises.filter((e) => e.type === 'E01' && e.wordId === id);
      expect(cards.length).toBe(1);
      const card = exercises.findIndex((e) => e.id === `E01:${id}`);
      const first = exercises.findIndex((e) => wordsIn(e).includes(id));
      expect(first).toBeGreaterThan(card);
      expect(graded.filter((e) => wordsIn(e).includes(id)).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('có câu viết (E05), câu tạo từ dễ đến khó và nằm cuối phần chấm điểm', () => {
    const order = ['E07', 'E06', 'E09', 'E05'];
    const types = exercises.filter((e) => !isSpeaking(e)).map((e) => e.type);
    const start = types.findIndex((t) => order.includes(t));
    const tail = types.slice(start);
    expect(tail).toContain('E05');
    expect(tail).toEqual([...tail].sort((a, b) => order.indexOf(a) - order.indexOf(b)));
  });

  it('có câu nghe từ (E08) và nghe xếp câu (E09)', () => {
    const count = (type: string) => exercises.filter((e) => e.type === type).length;
    expect(count('E08')).toBeGreaterThanOrEqual(1);
    expect(count('E08')).toBeLessThanOrEqual(RULES.listenWords);
    expect(count('E09')).toBeGreaterThanOrEqual(1);
  });

  it('kết thúc bằng câu nói: đọc theo một từ (E12), đọc một câu cho máy nghe (E13)', () => {
    const speaking = exercises.slice(-RULES.speakItems);
    expect(speaking.map((e) => e.type)).toEqual(['E12', 'E13']);
    expect(exercises.filter(isSpeaking).length).toBe(RULES.speakItems);
    for (const e of speaking) {
      if (!isSpeaking(e)) continue;
      expect(e.kind).toBe(e.type === 'E13' ? 'sentence' : 'word');
      const pool: readonly { id: string }[] = e.kind === 'word' ? data.words : data.sentences;
      expect(pool.some((item) => item.id === e.targetId)).toBe(true);
      expect(e.wordIds.every((id) => fresh.has(id))).toBe(true);
    }
  });

  it('mỗi câu tiếng Trung chỉ dùng một lần', () => {
    const used = exercises.flatMap((e) => ('sentenceId' in e ? [e.sentenceId] : []));
    expect(new Set(used).size).toBe(used.length);
  });

  it('ôn từ cũ ở đầu bài, tối đa 3 câu', () => {
    const first = exercises.findIndex((e) => e.type === 'E01');
    const review = exercises.slice(0, first);
    const oldCount = data.known.length - fresh.size;
    if (oldCount === 0) expect(review.length).toBe(0);
    expect(review.length).toBeLessThanOrEqual(RULES.reviewWords);
    for (const e of review) {
      expect(['E02', 'E03']).toContain(e.type);
      expect(wordsIn(e).some((id) => fresh.has(id))).toBe(false);
    }
  });

  it('đáp án hợp lệ', () => {
    const hanziOf = new Map(data.known.map((w) => [w.id, w.hanzi]));
    const soundById = new Map(data.known.map((w) => [w.id, soundOf(w.pinyin)]));
    for (const e of exercises) {
      if (e.type === 'E08') {
        const sounds = e.options.map((id) => soundById.get(id));
        expect(new Set(sounds).size).toBe(sounds.length);
      }
      if (e.type === 'E02' || e.type === 'E03' || e.type === 'E07' || e.type === 'E08') {
        expect(e.options).toContain(e.wordId);
        expect(new Set(e.options).size).toBe(e.options.length);
        expect(e.options.length).toBeGreaterThanOrEqual(2);
        expect(e.options.length).toBeLessThanOrEqual(RULES.options);
      }
      if (e.type === 'E04') {
        const ids = [...e.wordIds].sort();
        expect(ids.length).toBeGreaterThanOrEqual(2);
        expect(ids.length).toBeLessThanOrEqual(RULES.pairs);
        expect([...e.pinyinOrder].sort()).toEqual(ids);
        expect([...e.meaningOrder].sort()).toEqual(ids);
        expect(e.pinyinOrder).not.toEqual(e.wordIds);
        expect(e.meaningOrder).not.toEqual(e.wordIds);
      }
      if (e.type === 'E07') {
        const sentence = data.sentences.find((s) => s.id === e.sentenceId);
        expect(hanziOf.get(e.wordId)).toBe(sentence?.tokens[e.blank]);
      }
      if ('tiles' in e) {
        const left = [...e.tiles];
        for (const tile of e.answer) {
          expect(left).toContain(tile);
          left.splice(left.indexOf(tile), 1);
        }
        // E18 có thể chỉ sai thứ tự nên không bắt buộc có mảnh gây nhiễu.
        if (e.type !== 'E18') expect(left.length).toBeGreaterThan(0);
        expect(left.some((tile) => e.answer.includes(tile))).toBe(false);
        expect(e.tiles.slice(0, e.answer.length)).not.toEqual(e.answer);
      }
    }
  });
});

describe('bài thiếu dữ liệu', () => {
  it('không có câu vẫn tạo được phần luyện từ', () => {
    const data = { ...testLesson(6, 0), sentences: [] };
    const types = buildLesson(data).map((e) => e.type);
    expect(types).toContain('E04');
    expect(types).toContain('E08');
    expect(types.some((t) => ['E05', 'E06', 'E07', 'E09'].includes(t))).toBe(false);
  });

  it('một từ duy nhất thì không tạo câu chọn đáp án hỏng', () => {
    const data = { ...testLesson(1, 0), sentences: [] };
    expect(buildLesson(data).map((e) => e.type)).toEqual(['E01', 'E14', 'E15', 'E12']);
  });
});

describe('câu viết trong bài', () => {
  const ofType = <T extends Exercise['type']>(list: Exercise[], type: T) =>
    list.filter((e): e is Extract<Exercise, { type: T }> => e.type === type);

  it('tô tối đa 2 chữ mới, sau thẻ giới thiệu của từ đó', () => {
    const data = testLesson(6, 12);
    const exercises = buildLesson(data);
    const writing = ofType(exercises, 'E14');
    expect(writing).toHaveLength(RULES.writeChars);
    for (const e of writing) {
      expect(data.words.map((w) => w.id)).toContain(e.wordId);
      expect(exercises.indexOf(e)).toBeGreaterThan(
        exercises.findIndex((x) => x.id === `E01:${e.wordId}`),
      );
    }
  });

  it('không tô lại chữ của bài trước hay từ ghi không cần viết', () => {
    const base = testLesson(3, 1);
    const [first, second, third] = base.words as [Word, Word, Word];
    const old = base.known[0] as Word;
    const words = [
      { ...first, hanzi: `${old.hanzi}${old.hanzi}` },
      { ...second, mustWrite: false },
      third,
    ];
    const writing = ofType(buildLesson({ ...base, words, known: [old, ...words] }), 'E14');
    expect(writing.map((e) => e.char)).toEqual([third.hanzi]);
  });

  it('bài còn chỗ thì có 1 câu gõ pinyin hỏi từ mới', () => {
    const data = testLesson(6, 12);
    const typing = ofType(buildLesson(data), 'E15');
    expect(typing).toHaveLength(RULES.typeWords);
    expect(data.words.map((w) => w.id)).toContain(typing[0]?.wordId);
  });

  it('bài kín chỗ thì không thêm câu gõ', () => {
    const data = testLesson(10, 0);
    expect(ofType(buildLesson(data), 'E15')).toHaveLength(0);
  });
});

describe('ôn nhanh đầu bài', () => {
  const data = testLesson(6, 12);
  const old = data.known.slice(0, 12).map((w) => w.id);
  const head = (due: string[]) =>
    wordsIn(buildLesson(data, due)[0] as Exercise).concat(
      buildLesson(data, due).slice(1, RULES.reviewWords).flatMap(wordsIn),
    );

  it('hỏi từ đến hạn trước, đúng thứ tự', () => {
    const due = [old[7], old[2], old[9]] as string[];
    expect(head(due)).toEqual(due);
  });

  it('thiếu từ đến hạn thì lấy thêm từ cũ khác; bỏ qua từ không phải từ cũ', () => {
    const fresh = data.words[0]?.id ?? '';
    const picked = head([fresh, 'w:khong-co', old[5] as string]);
    expect(picked[0]).toBe(old[5]);
    expect(picked).toHaveLength(RULES.reviewWords);
    expect(picked).not.toContain(fresh);
    expect(new Set(picked).size).toBe(RULES.reviewWords);
  });

  it('không có từ đến hạn thì bài như cũ', () => {
    expect(buildLesson(data, [])).toEqual(buildLesson(data));
  });
});


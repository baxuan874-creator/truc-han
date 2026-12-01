import { describe, expect, it } from 'vitest';
import type { Unit, Word } from '../content/types';
import { canWrite, charGroups, charsOf, lookupChar } from './chars';
import { hanChars, strokeFile, writingChars } from './files';
import { BASIC_STROKES, GUIDE_CHARS } from './guide';
import { askHint, isFinished, isGood, quizStatus, startQuiz, strokeRight, strokeWrong } from './quiz';
import { loadStrokeData, parseStrokeData, strokeUrl } from './strokeData';

const word = (hanzi: string, pinyin: string, hanViet?: string): Word => ({
  id: `w:${hanzi}`,
  hanzi,
  pinyin,
  ...(hanViet ? { hanViet } : {}),
  pos: ['danh từ'],
  vi: [`(chú thích) nghĩa ${hanzi}`],
  level: 1,
  status: 'draft',
});
const unit = (id: string, lessons: string[][]): Unit => ({
  id,
  level: 1,
  title: id,
  mission: id,
  lessons: lessons.map((words, i) => ({
    id: `${id}-l${i + 1}`,
    title: `Bài ${i + 1}`,
    newWords: words.map((w) => `w:${w}`),
    grammar: [],
    sentences: [],
  })),
});
const words = [
  word('老师', 'lǎoshī', 'lão sư'),
  word('好', 'hǎo', 'hảo'),
  word('你好', 'nǐ hǎo', 'nhĩ'),
  word('老', 'lǎo', 'lão'),
];
const units = [unit('u1', [['老师', '你好']]), unit('u2', [['好', '老']])];

describe('chữ cần dữ liệu nét', () => {
  it('chỉ lấy chữ Hán', () => {
    expect(hanChars('你好！a1，')).toEqual(['你', '好']);
  });

  it('đặt tên file theo mã Unicode', () => {
    expect(strokeFile('好')).toBe('strokes/597d.json');
    expect(strokeUrl('./', '好')).toBe('./strokes/597d.json');
  });

  it('gồm chữ trong bài và chữ mẫu, không trùng', () => {
    const chars = writingChars(units, words);
    expect(chars.slice(0, 5)).toEqual(['老', '师', '你', '好', GUIDE_CHARS[0]?.char]);
    expect(new Set(chars).size).toBe(chars.length);
  });
});

describe('danh sách chữ luyện viết', () => {
  const groups = charGroups(units, words);

  it('mỗi chữ hiện một lần, ở bài đầu tiên; bài không có chữ mới thì ẩn', () => {
    expect(groups.map((g) => g.chars.map((c) => c.char))).toEqual([['老', '师', '你', '好']]);
  });

  it('chữ tự đứng thành từ thì lấy thông tin của từ đó', () => {
    expect(lookupChar(groups, '好')?.info).toEqual({
      char: '好',
      pinyin: 'hǎo',
      hanViet: 'hảo',
      meaning: 'nghĩa 好',
      from: null,
    });
  });

  it('chữ chỉ có trong từ ghép thì lấy âm tiết tương ứng', () => {
    expect(lookupChar(groups, '师')?.info).toMatchObject({
      pinyin: 'shī',
      hanViet: 'sư',
      from: { hanzi: '老师', pinyin: 'lǎoshī' },
    });
  });

  it('âm Hán Việt không khớp số chữ thì bỏ trống', () => {
    expect(lookupChar(groups, '你')?.info.hanViet).toBeNull();
  });

  it('biết chữ tiếp theo, chữ cuối thì hết', () => {
    expect(lookupChar(groups, '老')?.next).toBe('师');
    expect(lookupChar(groups, '好')?.next).toBeNull();
  });

  it('chữ mẫu mở được, chữ lạ thì không', () => {
    expect(lookupChar(groups, '十')?.info.pinyin).toBe('shí');
    expect(lookupChar(groups, '龘')).toBeNull();
  });

  it('có đủ 8 nét cơ bản', () => {
    expect(new Set(BASIC_STROKES.map((s) => s.hanzi)).size).toBe(8);
  });
});

describe('lượt viết một chữ', () => {
  it('đếm nét đúng tới khi xong', () => {
    let quiz = startQuiz(2);
    expect(quizStatus(quiz).text).toBe('Viết nét 1/2.');
    quiz = strokeRight(quiz, 1);
    expect(quizStatus(quiz).text).toContain('nét 2/2');
    expect(isFinished(quiz)).toBe(false);
    quiz = strokeRight(quiz, 0);
    expect(isFinished(quiz)).toBe(true);
    expect(quizStatus(quiz).text).toBe('✓ Viết xong chữ: không sai lần nào.');
  });

  it('báo gợi ý sau 3 lần sai cùng một nét, đúng rồi thì đếm lại', () => {
    let quiz = strokeWrong(strokeWrong(startQuiz(2)));
    expect(quizStatus(quiz).text).not.toContain('gợi ý');
    quiz = strokeWrong(quiz);
    expect(quizStatus(quiz)).toMatchObject({ tone: 'wrong' });
    expect(quizStatus(quiz).text).toContain('gợi ý');
    quiz = strokeRight(quiz, 1);
    expect(quiz.misses).toBe(0);
    expect(quiz.mistakes).toBe(3);
  });

  it('kết quả ghi số lần sai và số lần bấm gợi ý', () => {
    const quiz = strokeRight(askHint(strokeWrong(startQuiz(1))), 0);
    expect(quizStatus(quiz).text).toBe('✓ Viết xong chữ: sai 1 lần, bấm gợi ý 1 lần.');
    expect(askHint(quiz).hints).toBe(1);
  });
});

describe('dữ liệu nét', () => {
  const good = { strokes: ['M 0 0 Z'], medians: [[[0, 0]]] };

  it('nhận đúng dạng, bỏ dạng sai', () => {
    expect(parseStrokeData(good)).toEqual(good);
    expect(parseStrokeData({ strokes: [], medians: [] })).toBeNull();
    expect(parseStrokeData({ strokes: ['a', 'b'], medians: [[]] })).toBeNull();
    expect(parseStrokeData(null)).toBeNull();
  });

  it('báo lỗi khi tải hỏng', async () => {
    const reply = (body: unknown, status = 200) => async () =>
      new Response(JSON.stringify(body), { status });
    await expect(loadStrokeData('a', reply(good))).resolves.toEqual(good);
    await expect(loadStrokeData('a', reply(good, 404))).rejects.toThrow('404');
    await expect(loadStrokeData('a', reply({}))).rejects.toThrow('sai dạng');
  });
});

describe('chữ viết đạt', () => {
  const run = (wrongs: number[], hints = 0) => {
    let quiz = startQuiz(wrongs.length);
    for (const [i, n] of wrongs.entries()) {
      for (let k = 0; k < n; k++) quiz = strokeWrong(quiz);
      quiz = strokeRight(quiz, wrongs.length - i - 1);
    }
    for (let k = 0; k < hints; k++) quiz = askHint({ ...quiz, done: 0 });
    return quiz;
  };

  it('đạt khi ít sai, không gợi ý', () => {
    expect(isGood(run([0, 1, 1]))).toBe(true);
    expect(isGood(run([0, 0, 0]))).toBe(true);
  });

  it('không đạt khi quá nhiều lần sai, một nét sai 3 lần, hoặc có bấm gợi ý', () => {
    expect(isGood(run([1, 1, 1, 1]))).toBe(false);
    expect(isGood(run([3, 0]))).toBe(false);
    expect(isGood(run([0, 0], 1))).toBe(false);
    expect(isGood(startQuiz(2))).toBe(false);
  });

  it('từ ghi không cần viết thì bỏ; chữ lặp chỉ viết một lần', () => {
    expect(canWrite({ ...word('好', 'hǎo'), mustWrite: false })).toBe(false);
    expect(canWrite(word('好', 'hǎo'))).toBe(true);
    expect(charsOf(word('谢谢', 'xièxie'))).toEqual(['谢']);
  });
});

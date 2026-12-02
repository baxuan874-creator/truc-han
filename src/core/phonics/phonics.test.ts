import { describe, expect, it } from 'vitest';
import { isSyllableKey } from '../audio/clips';
import type { Word } from '../content/types';
import { splitSyllables, toneOf } from '../pinyin/pinyin';
import { buildDrill, DRILL_SIZE, pairDrill, toneDrill, wordQuestion } from './drills';
import { PAIR_GROUPS } from './pairs';
import { MAX_RETRIES } from '../lesson/retry';
import { accuracyOf, choose, currentQuestion, nextQuestion, startRun } from './run';
import { ALL_SYLLABLES, audioKey, markTone, SYLLABLE_GROUPS, TONES } from './syllables';

const word = (hanzi: string, pinyin: string): Word => ({
  id: `w:${hanzi}`,
  hanzi,
  pinyin,
  pos: [],
  vi: ['nghĩa'],
  level: 1,
  status: 'draft',
});

const WORDS = [
  word('老师', 'lǎoshī'),
  word('再见', 'zàijiàn'),
  word('谢谢', 'xièxie'),
  word('他们', 'tāmen'),
  word('同学', 'tóngxué'),
  word('可以', 'kěyǐ'),
  word('不客气', 'bú kèqi'),
  word('好', 'hǎo'),
];

const ALL = SYLLABLE_GROUPS.flatMap((g) => g.rows.flatMap((r) => r.syllables));

describe('bảng âm tiết', () => {
  it('không trùng, mỗi âm là một âm tiết pinyin', () => {
    expect(new Set(ALL).size).toBe(ALL.length);
    for (const plain of ALL) {
      for (const tone of TONES) {
        const marked = markTone(plain, tone);
        expect(marked, plain).not.toBe(plain);
        expect(splitSyllables(marked), marked).toEqual([marked]);
        expect(toneOf(marked)).toBe(tone);
        expect(isSyllableKey(audioKey(plain, tone)), plain).toBe(true);
      }
    }
  });

  it('đặt dấu đúng chỗ', () => {
    const cases: [string, number, string][] = [
      ['hao', 3, 'hǎo'],
      ['liu', 2, 'liú'],
      ['gui', 4, 'guì'],
      ['dou', 1, 'dōu'],
      ['xiong', 2, 'xióng'],
      ['lüe', 4, 'lüè'],
      ['nü', 3, 'nǚ'],
      ['ma', 5, 'ma'],
    ];
    for (const [plain, tone, marked] of cases) expect(markTone(plain, tone)).toBe(marked);
  });

  it('tên tiếng: ü ghi là v, jù ghi là ju4', () => {
    expect(audioKey('lüe', 4)).toBe('lve4');
    expect(audioKey('ju', 4)).toBe('ju4');
    expect(audioKey('ju', 3)).toBe('ju3');
  });
});

describe('E10 hỏi cả từ', () => {
  it('bốn lựa chọn khác nhau, có đáp án, không tạo 3+3', () => {
    const made = wordQuestion(WORDS[0]!, 's');
    expect(made?.answer).toBe('lǎoshī');
    expect(made?.sound).toBe('老师');
    const labels = made?.options.map((o) => o.label) ?? [];
    expect(new Set(labels).size).toBe(4);
    expect(labels).toContain('lǎoshī');
    for (let i = 0; i < 50; i++) {
      for (const option of wordQuestion(WORDS[0]!, `s${i}`)?.options ?? []) {
        expect(option.label).not.toBe('lǎoshǐ');
      }
    }
  });

  it('thanh nhẹ giữ nguyên', () => {
    for (const option of wordQuestion(WORDS[2]!, 's')?.options ?? []) {
      expect(option.label.endsWith('xie')).toBe(true);
    }
  });

  it('bỏ từ biến điệu và từ một chữ', () => {
    for (const bad of WORDS.slice(5)) expect(wordQuestion(bad, 's'), bad.hanzi).toBeNull();
  });
});

describe('lượt luyện', () => {
  it('E10: 10 câu, âm tiết trước, từ sau; cùng seed cùng bài', () => {
    const made = toneDrill(WORDS, 'a');
    expect(made).toHaveLength(DRILL_SIZE);
    expect(made.filter((q) => q.word)).toHaveLength(4);
    expect(made.slice(0, 6).every((q) => !q.word)).toBe(true);
    expect(new Set(made.map((q) => q.id)).size).toBe(DRILL_SIZE);
    expect(new Set(made.slice(0, 6).map((q) => toneOf(q.answer))).size).toBe(4);
    expect(toneDrill(WORDS, 'a')).toEqual(made);
    expect(toneDrill([], 'a')).toHaveLength(DRILL_SIZE);
  });

  it('E11: mọi nhóm đủ 10 câu, đáp án chia đều hai bên', () => {
    for (const group of PAIR_GROUPS) {
      const made = pairDrill(group, 'b');
      expect(made, group.id).toHaveLength(DRILL_SIZE);
      expect(new Set(made.map((q) => q.id)).size).toBe(DRILL_SIZE);
      const first = made.filter((q) => q.options[0]?.label === q.answer);
      expect(first).toHaveLength(DRILL_SIZE / 2);
      for (const q of made) {
        expect(q.options.find((o) => o.label === q.answer)?.sound).toBe(q.sound);
      }
    }
  });

  it('cặp âm chỉ dùng âm có trong bảng', () => {
    for (const group of PAIR_GROUPS) {
      for (const pair of group.pairs) for (const plain of pair) expect(ALL).toContain(plain);
    }
  });

  it('mã lạ thì không có bài', () => {
    expect(buildDrill('khong-co', WORDS, 's')).toBeNull();
    expect(buildDrill('thanh-dieu', WORDS, 's')?.questions).toHaveLength(DRILL_SIZE);
  });

  it('câu sai chỉ quay lại một số lần rồi lượt kết thúc', () => {
    const questions = pairDrill(PAIR_GROUPS[0]!, 'c').slice(0, 1);
    const wrong = questions[0]!.options.find((o) => o.label !== questions[0]!.answer)!.label;
    let run = startRun(1);
    for (let i = 0; i <= MAX_RETRIES; i++) {
      expect(run.queue).toEqual([0]);
      run = nextQuestion(choose(run, questions, wrong), questions);
    }
    expect(run.queue).toEqual([]);
    expect(run.gaveUp).toEqual([0]);
    expect(accuracyOf(run, 1)).toBe(0);
  });

  it('câu sai quay lại cuối, điểm tính theo lần đầu', () => {
    const questions = pairDrill(PAIR_GROUPS[0]!, 'c').slice(0, 2);
    const wrongOf = (i: number) =>
      questions[i]!.options.find((o) => o.label !== questions[i]!.answer)!.label;
    let run = startRun(2);
    expect(nextQuestion(run, questions)).toBe(run);
    expect(choose(run, questions, 'không có')).toBe(run);
    run = choose(run, questions, wrongOf(0));
    expect(choose(run, questions, questions[0]!.answer)).toBe(run);
    run = nextQuestion(run, questions);
    expect(run.queue).toEqual([1, 0]);
    for (const i of [1, 0]) {
      expect(currentQuestion(run, questions)).toBe(questions[i]);
      run = nextQuestion(choose(run, questions, questions[i]!.answer), questions);
    }
    expect(currentQuestion(run, questions)).toBeNull();
    expect(accuracyOf(run, 2)).toBe(50);
  });
});

describe('danh sách âm tiết dùng để tạo tiếng', () => {
  it('content/syllabus/syllables.json khớp bảng âm tiết', async () => {
    const { readFileSync } = await import('node:fs');
    const file = JSON.parse(readFileSync('content/syllabus/syllables.json', 'utf-8')) as {
      syllables: string[];
    };
    expect(file.syllables).toEqual([...ALL_SYLLABLES]);
  });
});

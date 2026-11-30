import { describe, expect, it } from 'vitest';
import { numberToHanzi, spellNumbers } from './digits';
import { matchSpeech, targetUnits, type ToPinyin } from './heard';
import { loadToPinyin } from './toPinyin';

/** Bảng nhỏ thay cho thư viện, để kiểm thử riêng phần so. */
const TABLE: Record<string, string> = {
  你: 'ni',
  您: 'nin',
  好: 'hao',
  号: 'hao',
  老: 'lao',
  师: 'shi',
  是: 'shi',
  啊: 'a',
  两: 'liang',
  二: 'er',
  个: 'ge',
  女: 'nv',
};
const fake: ToPinyin = (text) => [...text].map((c) => TABLE[c] ?? '?');
const target = targetUnits('老师，您好！', 'Lǎoshī, nín hǎo!');
const check = (...heard: string[]) => matchSpeech(target, heard, fake);

describe('so câu máy nghe được', () => {
  it('câu mẫu bỏ dấu câu, pinyin bỏ thanh', () => {
    expect(target.map((u) => u.char).join('')).toBe('老师您好');
    expect(target.map((u) => u.syllable)).toEqual(['lao', 'shi', 'nin', 'hao']);
    expect(target[3]?.marked).toBe('hǎo');
  });

  it('đúng cả câu, bỏ qua dấu câu', () => {
    expect(check('老师您好。')).toMatchObject({ verdict: 'ok', matched: 4, extra: 0 });
  });

  it('chữ đồng âm hoặc khác thanh vẫn tính đúng', () => {
    expect(check('老是您号').verdict).toBe('ok');
  });

  it('khác âm thì chỉ đúng chỗ nghe không ra', () => {
    const near = check('老师你好');
    expect(near.verdict).toBe('close');
    expect(near.hits).toEqual([true, true, false, true]);
  });

  it('thừa một tiếng vẫn đạt, thừa nhiều thì chỉ gần đúng', () => {
    expect(check('老师您好啊').verdict).toBe('ok');
    expect(check('你好老师您好').verdict).toBe('close');
  });

  it('nghe khác hẳn, hoặc không có gì', () => {
    expect(check('你').verdict).toBe('miss');
    expect(check()).toMatchObject({ verdict: 'miss', matched: 0, text: '' });
  });

  it('chọn cách hiểu khớp nhất', () => {
    expect(check('你好', '老师您好')).toMatchObject({ text: '老师您好', verdict: 'ok' });
  });

  it('chữ số 2 khớp 两, chữ 二 thì không', () => {
    const two = targetUnits('两个', 'liǎng ge');
    expect(matchSpeech(two, ['2个'], fake).verdict).toBe('ok');
    expect(matchSpeech(two, ['二个'], fake).matched).toBe(1);
  });

  it('không đổi được pinyin thì so theo chữ', () => {
    expect(matchSpeech(target, ['老是您好'], () => []).matched).toBe(3);
  });

  it('ü viết kiểu v vẫn khớp', () => {
    expect(matchSpeech(targetUnits('女', 'nǚ'), ['女'], () => []).matched).toBe(1);
    expect(matchSpeech([{ char: '钕', syllable: 'nü', marked: 'nǚ' }], ['女'], fake).matched).toBe(1);
  });

  it('dùng thư viện thật: chữ đồng âm khớp nhau', async () => {
    const real = await loadToPinyin();
    expect(real('你好')).toEqual(['ni', 'hao']);
    expect(matchSpeech(targetUnits('他很好。', 'Tā hěn hǎo.'), ['她很好'], real).verdict).toBe('ok');
    expect(matchSpeech(targetUnits('女', 'nǚ'), ['钕'], real).matched).toBe(1);
  });
});

describe('đổi chữ số sang chữ Hán', () => {
  it('số nguyên', () => {
    const cases: [number, string][] = [
      [0, '零'],
      [5, '五'],
      [10, '十'],
      [15, '十五'],
      [20, '二十'],
      [101, '一百零一'],
      [110, '一百一十'],
      [1005, '一千零五'],
      [2030, '二千零三十'],
    ];
    for (const [n, text] of cases) expect(numberToHanzi(n)).toBe(text);
  });

  it('giờ, năm, số điện thoại', () => {
    const text = (s: string) => spellNumbers(s).map((c) => c.char).join('');
    expect(text('现在3:00')).toBe('现在三点');
    expect(text('3:05')).toBe('三点零五分');
    expect(text('2026年')).toBe('二零二六年');
    expect(text('013')).toBe('零一三');
    expect(text('１２个')).toBe('十二个');
  });
});

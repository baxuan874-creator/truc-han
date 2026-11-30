// Máy nhận dạng hay viết số bằng chữ số (5, 10:00); đổi lại thành chữ Hán để so.

export type HeardChar = { char: string; fromDigit: boolean };

const DIGITS = '零一二三四五六七八九';
const PLACES: readonly [number, string][] = [
  [1000, '千'],
  [100, '百'],
  [10, '十'],
  [1, ''],
];

const oneByOne = (digits: string) => [...digits].map((d) => DIGITS[Number(d)]).join('');

/** Số nguyên từ 0 đến 9999: 15 → 十五, 105 → 一百零五. */
export function numberToHanzi(n: number): string {
  if (n === 0) return '零';
  let out = '';
  let gap = false; // có hàng bằng 0 ở giữa
  for (const [value, name] of PLACES) {
    const digit = Math.floor(n / value) % 10;
    if (digit === 0) {
      gap = out !== '';
      continue;
    }
    out += `${gap ? '零' : ''}${DIGITS[digit]}${name}`;
    gap = false;
  }
  return n >= 10 && n < 20 ? out.slice(1) : out;
}

function spell(digits: string, minutes: string | undefined, next: string): string {
  if (minutes !== undefined) {
    const m = Number(minutes);
    const tail = m === 0 ? '' : `${m < 10 ? '零' : ''}${numberToHanzi(m)}分`;
    return `${numberToHanzi(Number(digits) % 10_000)}点${tail}`;
  }
  // Năm, số điện thoại đọc từng chữ số.
  const separate =
    digits.length > 4 ||
    (digits.length > 1 && digits.startsWith('0')) ||
    (digits.length === 4 && next === '年');
  return separate ? oneByOne(digits) : numberToHanzi(Number(digits));
}

/** Tách thành từng chữ, đánh dấu chữ vốn là chữ số. */
export function spellNumbers(text: string): HeardChar[] {
  // NFKC đổi chữ số toàn chiều rộng và dấu "：" về dạng thường.
  const plain = text.normalize('NFKC');
  const result: HeardChar[] = [];
  const add = (part: string, fromDigit: boolean) => {
    for (const char of part) result.push({ char, fromDigit });
  };
  let last = 0;
  for (const found of plain.matchAll(/(\d+)(?::(\d{2}))?/g)) {
    const end = found.index + found[0].length;
    add(plain.slice(last, found.index), false);
    add(spell(found[1] ?? '', found[2], plain[end] ?? ''), true);
    last = end;
  }
  add(plain.slice(last), false);
  return result;
}

// Bài giả cho T05: giới thiệu hai từ rồi hỏi lại hai từ đó. T08 thay bằng bộ sinh theo quy tắc.
import type { Word } from '../content/types';
import type { Exercise } from '../lesson/exercise';

const OPTION_COUNT = 4;
const GROUP_SIZE = 2;

/** Số giả ngẫu nhiên cố định theo chuỗi, để học tiếp vẫn thấy đúng thứ tự cũ. */
function hash(text: string): number {
  let value = 2166136261;
  for (const char of text) {
    value = Math.imul(value ^ (char.codePointAt(0) ?? 0), 16777619);
  }
  // Trộn thêm để các chuỗi gần giống nhau không ra thứ tự giống nhau.
  value = Math.imul(value ^ (value >>> 16), 2246822507);
  return (value ^ (value >>> 13)) >>> 0;
}

function shuffle(ids: string[], seed: string): string[] {
  return [...ids].sort((a, b) => hash(`${seed}/${a}`) - hash(`${seed}/${b}`));
}

function optionsFor(word: Word, words: readonly Word[], seed: string): string[] {
  const meanings = new Set([word.vi[0]]);
  const others: string[] = [];
  const byId = new Map(words.map((w) => [w.id, w]));
  for (const id of shuffle([...byId.keys()], `${seed}/chon`)) {
    const other = byId.get(id);
    // Hai lựa chọn không được trùng nghĩa.
    if (!other || others.length >= OPTION_COUNT - 1 || meanings.has(other.vi[0])) continue;
    meanings.add(other.vi[0]);
    others.push(id);
  }
  return shuffle([word.id, ...others], `${seed}/xep`);
}

export function buildDemoLesson(lessonId: string, words: readonly Word[]): Exercise[] {
  const result: Exercise[] = [];
  for (let start = 0; start < words.length; start += GROUP_SIZE) {
    const group = words.slice(start, start + GROUP_SIZE);
    for (const word of group) {
      result.push({ id: `E01:${word.id}`, type: 'E01', wordId: word.id });
    }
    for (const word of group) {
      const id = `choice:${word.id}`;
      const options = optionsFor(word, words, `${lessonId}/${word.id}`);
      if (options.length > 1) result.push({ id, type: 'choice', wordId: word.id, options });
    }
  }
  return result;
}

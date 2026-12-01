// Danh sách chữ để luyện viết, xếp theo bài học; mỗi chữ hiện ở bài đầu tiên dạy nó.
import { shortMeaning } from '../content/meaning';
import type { Unit, Word } from '../content/types';
import { alignRuby } from '../pinyin/ruby';
import { hanChars } from './files';
import { GUIDE_CHARS } from './guide';

export type CharInfo = {
  char: string;
  pinyin: string;
  hanViet: string | null;
  meaning: string;
  /** null: chữ tự đứng thành một từ. Khác null: pinyin, nghĩa lấy theo từ này. */
  from: { hanzi: string; pinyin: string } | null;
};

export type CharGroup = {
  lessonId: string;
  unitTitle: string;
  lessonTitle: string;
  chars: CharInfo[];
};

const meaningOf = (word: Word) => shortMeaning(word.vi[0] ?? '');

/** Chữ cần viết của một từ, mỗi chữ một lần (谢谢 chỉ viết 谢). */
export const charsOf = (word: Word): string[] => [...new Set(hanChars(word.hanzi))];

/** Từ được đưa vào phần viết, trừ khi nội dung ghi rõ không cần viết tay. */
export const canWrite = (word: Word): boolean =>
  word.mustWrite !== false && charsOf(word).length > 0;

/** Thông tin hiển thị của một chữ lấy theo một từ chứa nó. */
export function describeChar(char: string, word: Word): CharInfo {
  if (word.hanzi === char) {
    return {
      char,
      pinyin: word.pinyin,
      hanViet: word.hanViet ?? null,
      meaning: meaningOf(word),
      from: null,
    };
  }
  const chars = [...word.hanzi];
  const index = chars.indexOf(char);
  const sounds = word.hanViet?.trim().split(/\s+/);
  return {
    char,
    pinyin: alignRuby(word.hanzi, word.pinyin)?.[index]?.syllable ?? '',
    // Số âm Hán Việt không khớp số chữ thì không đoán.
    hanViet: (sounds?.length === chars.length ? sounds[index] : null) ?? null,
    meaning: meaningOf(word),
    from: { hanzi: word.hanzi, pinyin: word.pinyin },
  };
}

export function charGroups(units: readonly Unit[], words: readonly Word[]): CharGroup[] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const wordsOf = (ids: readonly string[]) => ids.flatMap((id) => byId.get(id) ?? []);
  const taught = wordsOf(units.flatMap((u) => u.lessons).flatMap((l) => l.newWords));
  const alone = new Map(taught.map((w) => [w.hanzi, w]));
  const seen = new Set<string>();

  return units.flatMap((unit) =>
    unit.lessons.flatMap((lesson) => {
      const chars = wordsOf(lesson.newWords).flatMap((word) =>
        hanChars(word.hanzi).flatMap((char) => {
          if (seen.has(char)) return [];
          seen.add(char);
          return [describeChar(char, alone.get(char) ?? word)];
        }),
      );
      if (chars.length === 0) return [];
      return [{ lessonId: lesson.id, unitTitle: unit.title, lessonTitle: lesson.title, chars }];
    }),
  );
}

/**
 * Thông tin một chữ và chữ tiếp theo trong danh sách bài học.
 * Chữ chỉ có ở phần hướng dẫn thì không có chữ tiếp; chữ lạ thì trả null.
 */
export function lookupChar(
  groups: readonly CharGroup[],
  char: string,
): { info: CharInfo; next: string | null } | null {
  const all = groups.flatMap((g) => g.chars);
  const index = all.findIndex((c) => c.char === char);
  const info = all[index];
  if (info) return { info, next: all[index + 1]?.char ?? null };
  const sample = GUIDE_CHARS.find((c) => c.char === char);
  return sample ? { info: { ...sample, from: null }, next: null } : null;
}

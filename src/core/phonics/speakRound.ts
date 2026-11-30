// Lượt luyện nói ở tab Luyện. Đọc theo: nửa đầu đọc từ, nửa sau đọc câu.
import type { Sentence, Word } from '../content/types';
import { shuffle } from '../generator/random';
import { clearAlone } from '../generator/wordExercises';

export const SPEAK_ROUND = 8;

export type SpeakItem = { id: string; zh: string; pinyin: string; meaning: string };

const mixed = <T extends { id: string }>(items: readonly T[], seed: string): T[] => {
  const byId = new Map(items.map((item) => [item.id, item]));
  return shuffle([...byId.keys()], seed).flatMap((id) => byId.get(id) ?? []);
};

const sentenceItem = (s: Sentence): SpeakItem => ({
  id: s.id,
  zh: s.zh,
  pinyin: s.pinyin,
  meaning: s.vi,
});

/** Lượt đọc cho máy nghe chỉ gồm câu, vì máy khó nhận ra từ đọc lẻ. */
export function machineRound(sentences: readonly Sentence[], seed: string): SpeakItem[] {
  return mixed(sentences, `${seed}/may`).slice(0, SPEAK_ROUND).map(sentenceItem);
}

/** Thiếu câu thì thêm từ cho đủ lượt. Cùng một seed cho ra cùng một lượt. */
export function speakRound(
  words: readonly Word[],
  sentences: readonly Sentence[],
  seed: string,
): SpeakItem[] {
  const picked = mixed(sentences, `${seed}/cau`).slice(0, SPEAK_ROUND / 2);
  const single = mixed(words.filter(clearAlone), `${seed}/tu`).slice(
    0,
    SPEAK_ROUND - picked.length,
  );
  return [
    ...single.map((w) => ({ id: w.id, zh: w.hanzi, pinyin: w.pinyin, meaning: w.vi[0] ?? '' })),
    ...picked.map(sentenceItem),
  ];
}

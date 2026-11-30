// Sinh câu nói: E12 đọc theo một từ mới, E13 đọc một câu có từ mới cho máy nghe.
// Bài không có câu thì đọc theo từ.
import type { LessonData } from '../content/repo';
import type { SpeakExercise } from '../lesson/exercise';
import { shuffle } from './random';
import { RULES } from './rules';
import { clearAlone } from './wordExercises';

/** Câu dài hơn chừng này mảnh khó đọc một hơi, chỉ dùng khi không còn câu khác. */
const EASY_TOKENS = 6;

const mixed = <T extends { id: string }>(items: readonly T[], seed: string): T[] => {
  const byId = new Map(items.map((item) => [item.id, item]));
  return shuffle([...byId.keys()], seed).flatMap((id) => byId.get(id) ?? []);
};

export function speakingFor(data: LessonData): SpeakExercise[] {
  const { lesson, words, sentences } = data;
  const seed = `${lesson.id}/noi`;
  const newIn = (tokens: readonly string[]) =>
    words.filter((w) => tokens.includes(w.hanzi)).map((w) => w.id);
  /** Nhỏ hơn thì được chọn trước: câu vừa sức và có từ mới. */
  const rank = (tokens: readonly string[]) =>
    (newIn(tokens).length === 0 ? 2 : 0) +
    (tokens.length < 2 || tokens.length > EASY_TOKENS ? 1 : 0);

  const sentence = mixed(sentences, seed).sort((a, b) => rank(a.tokens) - rank(b.tokens))[0];
  const wordCount = RULES.speakItems - (sentence ? 1 : 0);
  const result: SpeakExercise[] = mixed(words.filter(clearAlone), seed)
    .slice(0, wordCount)
    .map((w) => ({ id: `E12:${w.id}`, type: 'E12', kind: 'word', targetId: w.id, wordIds: [w.id] }));
  if (sentence) {
    result.push({
      // Giữ tiền tố mã cũ để bài đang làm dở từ bản trước không bị mất.
      id: `E12:${sentence.id}`,
      type: 'E13',
      kind: 'sentence',
      targetId: sentence.id,
      wordIds: newIn(sentence.tokens),
    });
  }
  return result;
}

// Chọn câu cho E05–E07: mỗi câu dùng một lần, ưu tiên câu giúp luyện từ mới còn ít gặp.
import type { LessonData } from '../content/repo';
import type { Sentence } from '../content/types';
import type { ClozeExercise, TileExercise } from '../lesson/exercise';
import type { Practice } from './practice';
import { shuffle } from './random';
import {
  canOrderChinese,
  canOrderVietnamese,
  cloze,
  orderChinese,
  orderVietnamese,
} from './sentenceExercises';

export type SentenceType = 'E05' | 'E06' | 'E07';
export type SentenceExercise = TileExercise | ClozeExercise;

type Candidate = {
  exercise: SentenceExercise;
  practised: string[]; // từ mới được luyện qua câu này
  rank: number; // nhỏ hơn thì được chọn trước
};

/** Trả hàm lấy thêm một câu thuộc dạng yêu cầu; hết câu phù hợp thì trả null. */
export function sentencePicker(data: LessonData, practice: Practice) {
  const { lesson, words, sentences, known } = data;
  const newIds = new Set(words.map((w) => w.id));
  const byId = new Map(sentences.map((s) => [s.id, s]));
  const mixed = shuffle([...byId.keys()], `${lesson.id}/cau`).flatMap((id) => byId.get(id) ?? []);
  const used = new Set<string>();

  const candidate = (type: SentenceType, s: Sentence): Candidate | null => {
    const seed = `${lesson.id}/${type}/${s.id}`;
    if (type === 'E07') {
      const made = cloze(s, words, known, seed);
      if (!made) return null;
      const { rank, ...exercise } = made;
      return { exercise, practised: [exercise.wordId], rank };
    }
    if (type === 'E05' ? !canOrderChinese(s) : !canOrderVietnamese(s)) return null;
    const exercise =
      type === 'E05' ? orderChinese(s, known, seed) : orderVietnamese(s, sentences, known, seed);
    return {
      exercise,
      practised: exercise.wordIds.filter((id) => newIds.has(id)),
      // E05 ưu tiên câu từ 3 mảnh để việc xếp có ý nghĩa.
      rank: type === 'E05' && s.tokens.length < 3 ? 1 : 0,
    };
  };

  /** Điểm càng cao khi câu có nhiều từ mới còn ít được luyện. */
  const gain = (c: Candidate) =>
    c.practised.reduce((sum, id) => sum + 1 / (1 + practice.count(id)) ** 2, 0);

  return (type: SentenceType): SentenceExercise | null => {
    const best = mixed
      .filter((s) => !used.has(s.id))
      .flatMap((s) => candidate(type, s) ?? [])
      .sort((a, b) => a.rank - b.rank || gain(b) - gain(a))[0];
    if (!best) return null;
    used.add(best.exercise.sentenceId);
    practice.add(best.practised);
    return best.exercise;
  };
}

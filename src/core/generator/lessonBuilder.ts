// Bộ sinh bài tập (docs/01, 02, 03). Cùng một nội dung luôn cho ra cùng một bài.
// Thứ tự: ôn nhanh từ cũ → giới thiệu và nhận biết → ghép cặp → tạo câu.
import type { LessonData } from '../content/repo';
import type { Word } from '../content/types';
import type { ChoiceExercise, Exercise } from '../lesson/exercise';
import { spreadTypes } from './order';
import { trackPractice, type Practice } from './practice';
import { shuffle } from './random';
import { RULES } from './rules';
import { sentencePicker, type SentenceExercise, type SentenceType } from './sentencePicker';
import { choiceFor, matchFor } from './wordExercises';

/** Thứ tự chọn câu: E05 (viết) trước để bài nào cũng có. */
const PICK_ORDER: readonly SentenceType[] = ['E05', 'E07', 'E06'];
/** Thứ tự làm câu, từ dễ đến khó: chọn từ → ghép nghĩa → tự xếp câu tiếng Trung. */
const PLAY_ORDER: readonly SentenceType[] = ['E07', 'E06', 'E05'];

type ChoiceType = ChoiceExercise['type'];
/** Từ đứng đầu cặp hỏi E02 trước, từ thứ hai hỏi E03 trước. */
const firstType = (index: number): ChoiceType => (index % 2 === 0 ? 'E02' : 'E03');
const otherType = (type: ChoiceType): ChoiceType => (type === 'E02' ? 'E03' : 'E02');
const compact = <T>(items: (T | null)[]): T[] => items.filter((item): item is T => item !== null);

/** Ôn nhanh từ của các bài trước, chọn cố định theo bài. T16 sẽ thay bằng thẻ đến hạn. */
function reviewOf(lessonId: string, old: readonly Word[], limit: number): Exercise[] {
  const byId = new Map(old.map((w) => [w.id, w]));
  const picked = shuffle([...byId.keys()], `${lessonId}/on`)
    .flatMap((id) => byId.get(id) ?? [])
    .slice(0, limit);
  return compact(
    picked.map((word, i) => choiceFor(firstType(i), word, [old], `${lessonId}/on/${word.id}`)),
  );
}

/** Giới thiệu từng nhóm từ rồi hỏi ngay. Đáp án gây nhiễu ưu tiên từ đã gặp. */
function introduce(data: LessonData, old: Word[], practice: Practice): Exercise[] {
  const { lesson, words } = data;
  const result: Exercise[] = [];
  for (let start = 0; start < words.length; start += RULES.wordsPerStep) {
    const end = start + RULES.wordsPerStep;
    const group = words.slice(start, end);
    const pools = [[...old, ...words.slice(0, end)], words.slice(end)];
    for (const word of group) result.push({ id: `E01:${word.id}`, type: 'E01', wordId: word.id });
    group.forEach((word, i) => {
      const type = firstType(start + i);
      const asked = choiceFor(type, word, pools, `${lesson.id}/${type}/${word.id}`);
      if (!asked) return;
      result.push(asked);
      practice.add([word.id]);
    });
  }
  return result;
}

export function buildLesson(data: LessonData): Exercise[] {
  const { lesson, words, known } = data;
  const practice = trackPractice();
  const pick = sentencePicker(data, practice);

  const match = (n: number) => {
    const seed = `${lesson.id}/ghep${n}`;
    const made = matchFor(`E04:${n}`, practice.leastFirst(words, seed), seed);
    if (made) practice.add(made.wordIds);
    return made;
  };

  const fresh = new Set(words.map((w) => w.id));
  const old = known.filter((w) => !fresh.has(w.id));
  const intro = introduce(data, old, practice);

  // Phần bắt buộc: mỗi dạng câu một lần và một câu ghép cặp.
  const sentences: SentenceExercise[] = compact(PICK_ORDER.map(pick));
  const firstMatch = match(1);
  // Còn chỗ thì thêm lần lượt: ôn từ cũ, câu, ghép cặp, hỏi lại từ mới.
  const asked = intro.filter((e) => e.type !== 'E01').length;
  let room = RULES.maxGraded - asked - sentences.length - (firstMatch ? 1 : 0);

  const review = reviewOf(lesson.id, old, Math.max(0, Math.min(RULES.reviewWords, room)));
  room -= review.length;

  for (const type of PICK_ORDER) {
    if (room <= 0) break;
    const more = pick(type);
    if (!more) continue;
    sentences.push(more);
    room--;
  }

  const secondMatch = room > 0 && words.length > RULES.pairs ? match(2) : null;
  if (secondMatch) room--;

  const again = compact(
    practice
      .leastFirst(words, `${lesson.id}/lai`)
      .slice(0, Math.max(0, room))
      .map((word) => {
        const type = otherType(firstType(words.indexOf(word)));
        const seed = `${lesson.id}/${type}/${word.id}`;
        return choiceFor(type, word, [known, words], seed);
      }),
  );

  return [
    ...review,
    ...intro,
    ...compact([firstMatch]),
    ...spreadTypes(again),
    ...compact([secondMatch]),
    ...PLAY_ORDER.flatMap((type) => sentences.filter((e) => e.type === type)),
  ];
}

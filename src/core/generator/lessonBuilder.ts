// Bộ sinh bài tập (docs/01, 02, 03). Cùng một nội dung luôn cho ra cùng một bài.
// Thứ tự: ôn nhanh từ cũ → giới thiệu và nhận biết → tô chữ → ghép cặp, nghe từ, gõ pinyin
// → thẻ ngữ pháp, sửa câu sai → tạo câu → đọc theo.
import type { LessonData } from '../content/repo';
import type { Word } from '../content/types';
import type { ChoiceExercise, Exercise, ListenExercise } from '../lesson/exercise';
import { fixesFor, grammarCards } from './grammarExercises';
import { spreadTypes } from './order';
import { trackPractice, type Practice } from './practice';
import { shuffle } from './random';
import { RULES } from './rules';
import { sentencePicker, type SentenceExercise, type SentenceType } from './sentencePicker';
import { speakingFor } from './speakExercises';
import { choiceFor, listenFor, matchFor } from './wordExercises';
import { typingFor, writingFor } from './writeExercises';

/** Thứ tự chọn câu: E05 (viết) trước để bài nào cũng có. */
const PICK_ORDER: readonly SentenceType[] = ['E05', 'E07', 'E09', 'E06'];
/** Thứ tự làm câu, từ dễ đến khó: chọn từ → ghép nghĩa → chính tả → tự xếp câu. */
const PLAY_ORDER: readonly SentenceType[] = ['E07', 'E06', 'E09', 'E05'];

type ChoiceType = ChoiceExercise['type'];
/** Từ đứng đầu cặp hỏi E02 trước, từ thứ hai hỏi E03 trước. */
const firstType = (index: number): ChoiceType => (index % 2 === 0 ? 'E02' : 'E03');
const otherType = (type: ChoiceType): ChoiceType => (type === 'E02' ? 'E03' : 'E02');
const compact = <T>(items: (T | null)[]): T[] => items.filter((item): item is T => item !== null);

/**
 * Ôn nhanh từ của các bài trước. Từ có thẻ đến hạn (due) được hỏi trước;
 * còn chỗ thì lấy thêm từ cũ khác, chọn cố định theo bài.
 */
function reviewOf(
  lessonId: string,
  old: readonly Word[],
  due: readonly string[],
  limit: number,
): Exercise[] {
  const byId = new Map(old.map((w) => [w.id, w]));
  const rest = shuffle([...byId.keys()], `${lessonId}/on`);
  const picked = [...new Set([...due, ...rest])]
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

/** due: mã từ có thẻ đến hạn, từ hẹn lâu nhất đứng trước. */
export function buildLesson(data: LessonData, due: readonly string[] = []): Exercise[] {
  const { lesson, words, known } = data;
  const practice = trackPractice();
  const grammar = data.grammar ?? [];
  const fixes = fixesFor(grammar, data.sentences, known, lesson.id).slice(0, RULES.fixItems);
  // Câu đã dành cho E18 không dùng lại ở dạng xếp câu khác.
  const pick = sentencePicker(data, practice, fixes.map((e) => e.sentenceId));

  const match = (n: number) => {
    const seed = `${lesson.id}/ghep${n}`;
    const made = matchFor(`E04:${n}`, practice.leastFirst(words, seed), seed);
    if (made) practice.add(made.wordIds);
    return made;
  };

  const fresh = new Set(words.map((w) => w.id));
  const old = known.filter((w) => !fresh.has(w.id));
  const intro = introduce(data, old, practice);

  const listening: ListenExercise[] = [];
  /** Thêm một câu nghe, ưu tiên từ ít được luyện; câu đầu hỏi nghĩa, câu sau hỏi chữ. */
  const listen = () => {
    const seed = `${lesson.id}/nghe${listening.length}`;
    const ask = listening.length % 2 === 0 ? 'meaning' : 'hanzi';
    for (const word of practice.leastFirst(words, seed)) {
      if (listening.some((e) => e.wordId === word.id)) continue;
      const made = listenFor(ask, word, [known, words], `${seed}/${word.id}`);
      if (!made) continue;
      listening.push(made);
      practice.add([word.id]);
      return true;
    }
    return false;
  };

  // Phần bắt buộc: mỗi dạng câu một lần, một câu ghép cặp và một câu nghe từ.
  const sentences: SentenceExercise[] = compact(PICK_ORDER.map(pick));
  const firstMatch = match(1);
  listen();
  // Bài có ngữ pháp luôn có một câu sửa câu sai.
  const fixing = fixes.slice(0, 1);
  fixing.forEach((e) => practice.add(e.wordIds.filter((id) => fresh.has(id))));
  // Còn chỗ thì thêm lần lượt: gõ pinyin, ôn từ cũ, nghe từ, câu, ghép cặp, hỏi lại từ mới.
  const asked = intro.filter((e) => e.type !== 'E01').length;
  const required = sentences.length + (firstMatch ? 1 : 0) + listening.length + fixing.length;
  let room = RULES.maxGraded - asked - required;

  const typing = typingFor(
    practice.leastFirst(words, `${lesson.id}/go`),
    Math.min(RULES.typeWords, room),
  );
  for (const e of typing) practice.add([e.wordId]);
  room -= typing.length;

  const reviewRoom = Math.max(0, Math.min(RULES.reviewWords, room));
  const review = reviewOf(lesson.id, old, due, reviewRoom);
  room -= review.length;

  while (room > 0 && listening.length < RULES.listenWords && listen()) room--;

  for (const type of PICK_ORDER) {
    if (room <= 0) break;
    const more = pick(type);
    if (!more) continue;
    sentences.push(more);
    room--;
  }

  const more = fixes[1];
  if (room > 0 && more) {
    fixing.push(more);
    practice.add(more.wordIds.filter((id) => fresh.has(id)));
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
    ...writingFor(data),
    ...compact([firstMatch]),
    ...spreadTypes<Exercise>([...listening, ...typing, ...again]),
    ...compact([secondMatch]),
    ...grammarCards(grammar),
    ...fixing,
    ...PLAY_ORDER.flatMap((type) => sentences.filter((e) => e.type === type)),
    ...speakingFor(data),
  ];
}

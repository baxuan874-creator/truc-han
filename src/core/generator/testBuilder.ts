// Sinh bài kiểm tra unit: câu hỏi rải đều từ của unit, trộn các dạng, không có thẻ giới thiệu
// và câu nói. Mỗi lần làm lại (attempt) ra đề khác.
import type { LessonData } from '../content/repo';
import type { Word } from '../content/types';
import type { ChoiceExercise, Exercise } from '../lesson/exercise';
import { spreadTypes } from './order';
import { trackPractice } from './practice';
import { shuffle } from './random';
import { sentencePicker, type SentenceType } from './sentencePicker';
import { TEST_RULES } from './testRules';
import { choiceFor, listenFor, matchFor } from './wordExercises';

const PICK_ORDER: readonly SentenceType[] = ['E05', 'E09', 'E07', 'E06'];
const CHOICES: readonly ChoiceExercise['type'][] = ['E02', 'E03'];

/** data: cả unit (findUnit). attempt: số lần đã làm xong bài kiểm tra này. */
export function buildTest(data: LessonData, attempt: number): Exercise[] {
  const { words, known } = data;
  const seed = `kt:${data.unit.id}/${attempt}`;
  const seeded = { ...data, lesson: { ...data.lesson, id: seed } };
  const practice = trackPractice();
  const result: Exercise[] = [];
  const full = () => result.length >= TEST_RULES.questions;

  const match = matchFor('E04:kt', practice.leastFirst(words, `${seed}/ghep`), `${seed}/ghep`);
  if (match) {
    result.push(match);
    practice.add(match.wordIds);
  }

  // Lấy xoay vòng từng dạng, để unit ít câu thì dạng nào cũng còn phần.
  const pick = sentencePicker(seeded, practice);
  for (let round = 0; round < Math.max(...Object.values(TEST_RULES.sentences)); round++) {
    for (const type of PICK_ORDER) {
      if (round >= TEST_RULES.sentences[type] || full()) continue;
      const made = pick(type);
      if (made) result.push(made);
    }
  }

  const heard = new Set<string>();
  for (const word of practice.leastFirst(words, `${seed}/nghe`)) {
    if (heard.size >= TEST_RULES.listenWords || full()) break;
    const ask = heard.size % 2 === 0 ? 'meaning' : 'hanzi';
    const made = listenFor(ask, word, [known], `${seed}/nghe/${word.id}`);
    if (!made) continue;
    result.push(made);
    heard.add(word.id);
    practice.add([word.id]);
  }

  // Phần còn lại: hỏi từ, từ ít được hỏi đứng trước; mỗi từ tối đa mỗi dạng một lần.
  const asked = new Set<string>();
  const ask = (word: Word, index: number): boolean => {
    for (const offset of [0, 1]) {
      const type = CHOICES[(index + offset) % CHOICES.length] ?? 'E02';
      if (asked.has(`${type}:${word.id}`)) continue;
      const made = choiceFor(type, word, [known], `${seed}/${type}/${word.id}`);
      if (!made) continue;
      asked.add(made.id);
      result.push(made);
      practice.add([word.id]);
      return true;
    }
    return false;
  };
  for (let index = 0; !full(); index++) {
    const added = practice
      .leastFirst(words, `${seed}/tu${index}`)
      .some((word) => ask(word, index + attempt));
    if (!added) break; // unit quá ít từ thì đề ngắn hơn
  }

  const byId = new Map(result.map((e) => [e.id, e]));
  const mixed = shuffle([...byId.keys()], `${seed}/xep`).flatMap((id) => byId.get(id) ?? []);
  return spreadTypes(mixed);
}

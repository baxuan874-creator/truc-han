// Luật cho truyện: chỉ dùng từ đã học tới hết unit của truyện, chỗ chọn lời thoại và câu hỏi hợp lệ.
import type { Story, StoryLine, UnitFile } from '../../src/core/content/types';
import { checkUnique, type Report } from './report';
import { checkSentence, type Readings } from './sentenceRules';
import { checkTranslation, type Glosses } from './translationRules';

const MAX_QUESTIONS = 4;
const MAX_OPTIONS = 4;
const MAX_WRONG = 3;

const bare = (zh: string) => zh.replace(/[\s，。！？、；：,.!?;:]/g, '');

/** Lời thoại sai cũng phải đúng tiếng Trung và chỉ dùng từ đã học, để người học đọc được. */
function checkChoice(line: StoryLine, known: Readings, glosses: Glosses, report: Report): void {
  const choice = line.choice;
  if (!choice) return;
  const error = (message: string) => report.errors.push(`Câu ${line.id}: ${message}`);
  if (choice.wrong.length > MAX_WRONG) error(`quá ${MAX_WRONG} lời thoại sai`);
  const seen = new Set([bare(line.zh)]);
  choice.wrong.forEach((wrong, index) => {
    if (seen.has(bare(wrong.zh))) error(`lời thoại "${wrong.zh}" trùng với một lựa chọn khác`);
    seen.add(bare(wrong.zh));
    const sentence = {
      ...wrong,
      id: `${line.id}/sai${index + 1}`,
      source: line.source,
      status: line.status,
    };
    checkTranslation(sentence, glosses, report);
    checkSentence(sentence, known, report);
  });
}

function checkQuestions(story: Story, report: Report): void {
  const error = (message: string) => report.errors.push(`Truyện ${story.id}: ${message}`);
  checkUnique(story.questions.map((q) => `${story.id}/${q.id}`), 'mã câu hỏi', report);
  if (story.questions.length > MAX_QUESTIONS) error(`quá ${MAX_QUESTIONS} câu hỏi`);
  for (const q of story.questions) {
    if (q.options.length > MAX_OPTIONS) error(`câu hỏi ${q.id} có quá ${MAX_OPTIONS} đáp án`);
    if (new Set(q.options.map((o) => o.trim())).size !== q.options.length) {
      error(`câu hỏi ${q.id} có hai đáp án giống nhau`);
    }
    if (q.answer < 0 || q.answer >= q.options.length) {
      error(`câu hỏi ${q.id}: answer ${q.answer} nằm ngoài danh sách đáp án`);
    }
  }
}

/** readings: mọi từ đã học tới hết unit của truyện (chưa gồm tên riêng). */
function checkStory(
  story: Story,
  unit: UnitFile,
  readings: Readings,
  glosses: Glosses,
  report: Report,
): void {
  const error = (message: string) => report.errors.push(`Truyện ${story.id}: ${message}`);
  if (!new RegExp(`^${unit.id}-t\\d+$`).test(story.id)) error(`mã truyện phải có dạng ${unit.id}-t1`);
  const names = [...(unit.names ?? []), ...(story.names ?? [])];
  const known: Readings = new Map(readings);
  for (const name of names) known.set(name.zh, [...(known.get(name.zh) ?? []), name.pinyin]);
  const lineId = new RegExp(`^s:${story.id}-\\d{2}$`);
  for (const line of story.lines) {
    if (!lineId.test(line.id)) error(`mã câu ${line.id} phải có dạng s:${story.id}-01`);
    checkTranslation(line, glosses, report);
    checkSentence(line, known, report);
    checkChoice(line, known, glosses, report);
  }
  if (!story.lines.some((line) => line.choice)) error('cần ít nhất 1 chỗ chọn lời thoại');
  checkQuestions(story, report);
}

/** Truyện của một unit; gọi sau khi unit đã được kiểm tra (state.readings đã gồm từ của unit). */
export function checkStoriesOf(
  unit: UnitFile,
  stories: readonly Story[],
  state: { readings: Readings; glosses: Glosses },
  report: Report,
): void {
  const mine = stories.filter((s) => s.unitId === unit.id);
  if (mine.length > 1) report.errors.push(`${unit.id}: có ${mine.length} truyện, tối đa 1`);
  if (unit.storyId && !mine.some((s) => s.id === unit.storyId)) {
    report.errors.push(`${unit.id}: storyId "${unit.storyId}" không có file trong content/stories`);
  }
  for (const story of mine) {
    if (unit.storyId !== story.id) report.errors.push(`${unit.id}: thiếu storyId "${story.id}"`);
    checkStory(story, unit, state.readings, state.glosses, report);
  }
}

/** Truyện trỏ tới unit không tồn tại. */
export function checkOrphanStories(
  units: readonly UnitFile[],
  stories: readonly Story[],
  report: Report,
): void {
  for (const story of stories) {
    if (!units.some((u) => u.id === story.unitId)) {
      report.errors.push(`Truyện ${story.id}: unit "${story.unitId}" không tồn tại`);
    }
  }
}

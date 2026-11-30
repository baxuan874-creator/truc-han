import { describe, expect, it } from 'vitest';
import { buildLesson } from '../generator/lessonBuilder';
import { testLesson } from '../generator/testData';
import { reviewedWords } from './reviewed';
import { startSession } from './session';

describe('từ cũ đã ôn trong bài', () => {
  it('chỉ lấy câu hỏi từ cũ, sai lần đầu thì tính là quên', () => {
    const data = testLesson(6, 12);
    const due = data.known.slice(0, 3).map((w) => w.id);
    const exercises = buildLesson(data, due);
    const session = { ...startSession(data.lesson.id, exercises), missed: [exercises[1]?.id ?? ''] };
    expect(reviewedWords(data, exercises, session)).toEqual(
      due.map((wordId, i) => ({ wordId, correct: i !== 1 })),
    );
  });
});

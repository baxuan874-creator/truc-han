// Đọc bản lưu bài đang làm dở.
import { isRecord } from '../settings/settings';
import type { Exercise } from './exercise';
import type { Result, Session } from './session';
import { signatureOf } from './signature';

const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0;
const isMapOf = <T>(
  value: unknown,
  check: (item: unknown) => item is T,
): value is Record<string, T> => isRecord(value) && Object.values(value).every(check);
const isFlag = (value: unknown): value is boolean => typeof value === 'boolean';

/** Đọc bản lưu giữa chừng; hỏng, đã xong hoặc không khớp bài hiện tại thì trả null. */
export function parseSession(
  text: string,
  lessonId: string,
  exercises: readonly Exercise[],
): Session | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw)) return null;
  const { signature, queue, missed, missedWords, match, result, step, elapsedMs } = raw;
  // Bản lưu của phiên bản app cũ chưa có các mục này.
  const skipped = raw['skipped'] ?? [];
  const retries = raw['retries'] ?? {};
  const gaveUp = raw['gaveUp'] ?? [];
  const rated = raw['rated'] ?? {};
  const pairSlips = raw['pairSlips'] ?? [];
  if (raw['lessonId'] !== lessonId || signature !== signatureOf(exercises)) return null;
  if (!isTextList(queue) || !isTextList(missed) || !isTextList(missedWords)) return null;
  if (!isTextList(skipped) || !isTextList(gaveUp) || !isTextList(pairSlips)) return null;
  if (!isMapOf(retries, isCount) || !isMapOf(rated, isFlag)) return null;
  if (!isCount(step) || !isCount(elapsedMs) || !isRecord(match)) return null;
  const { done, wrong } = match;
  if (!isTextList(done) || !isTextList(wrong)) return null;
  const known = new Set(exercises.map((e) => e.id));
  if (queue.length === 0 || !queue.every((id) => known.has(id))) return null;

  let saved: Result | null = null;
  if (isRecord(result)) {
    const { choice, correct } = result;
    if (typeof choice !== 'string' || typeof correct !== 'boolean') return null;
    saved = { choice, correct };
  }
  return {
    lessonId,
    signature,
    queue,
    missed,
    missedWords,
    retries,
    gaveUp,
    rated,
    pairSlips,
    skipped,
    match: { done, wrong },
    result: saved,
    step,
    elapsedMs,
  };
}

// Đọc mục sổ lỗi, câu sai từ file sao lưu; sai kiểu thì trả null.
import { isRecord } from '../settings/settings';
import { isDay } from '../srs/day';
import { NOTE_TYPES, type Mistake, type NoteEntry } from './entry';

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

export function parseMistake(raw: unknown): Mistake | null {
  if (!isRecord(raw)) return null;
  const { id, type } = raw;
  const known = NOTE_TYPES.find((t) => t === type);
  return known && typeof id === 'string' && id !== '' ? { id, type: known } : null;
}

export function parseNote(raw: unknown): NoteEntry | null {
  if (!isRecord(raw)) return null;
  const { id, type, misses, lastMiss, clears, lastClear } = raw;
  const known = NOTE_TYPES.find((t) => t === type);
  if (!known || typeof id !== 'string' || id === '') return null;
  if (!isCount(misses) || !isCount(clears) || !isDay(lastMiss)) return null;
  if (!(lastClear === null || isDay(lastClear))) return null;
  return { id, type: known, misses, lastMiss, clears, lastClear };
}

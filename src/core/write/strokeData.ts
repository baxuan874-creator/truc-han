// Tải dữ liệu nét của một chữ (đóng gói sẵn trong app nên dùng được khi offline).
import { strokeFile } from './files';

export type StrokeData = { strokes: string[]; medians: number[][][]; radStrokes?: number[] };

/** Kiểm tra đúng dạng hanzi-writer cần; sai dạng thì trả null. */
export function parseStrokeData(value: unknown): StrokeData | null {
  if (typeof value !== 'object' || value === null) return null;
  const { strokes, medians } = value as Partial<StrokeData>;
  if (!Array.isArray(strokes) || !Array.isArray(medians)) return null;
  if (strokes.length === 0 || strokes.length !== medians.length) return null;
  if (!strokes.every((s) => typeof s === 'string') || !medians.every(Array.isArray)) return null;
  return value as StrokeData;
}

export async function loadStrokeData(
  url: string,
  fetcher: (url: string) => Promise<Response> = (u) => fetch(u),
): Promise<StrokeData> {
  const response = await fetcher(url);
  if (!response.ok) throw new Error(`Không tải được ${url}: ${response.status}`);
  const data = parseStrokeData(await response.json());
  if (!data) throw new Error(`Dữ liệu nét sai dạng: ${url}`);
  return data;
}

export const strokeUrl = (base: string, char: string): string => `${base}${strokeFile(char)}`;

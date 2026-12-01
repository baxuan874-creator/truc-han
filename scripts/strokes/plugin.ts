/// <reference types="node" />
// Bước đóng gói: chép dữ liệu nét của những chữ có trong bài học từ thư viện
// hanzi-writer-data vào app (dist/strokes/). Thiếu chữ nào thì build dừng.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';
import { strokeFile, writingChars } from '../../src/core/write/files';

const readJson = (path: string): unknown => JSON.parse(readFileSync(path, 'utf8'));

const jsonIn = (dir: string): unknown[] =>
  readdirSync(dir)
    .filter((name) => name.endsWith('.json'))
    .map((name) => readJson(join(dir, name)));

/** Các file nét cần đưa vào app, tính từ gốc kho. */
export function strokeAssets(root: string): { fileName: string; source: string }[] {
  const units = jsonIn(join(root, 'content/units')) as Parameters<typeof writingChars>[0];
  const words = jsonIn(join(root, 'content/words')).flat() as Parameters<typeof writingChars>[1];
  const data = join(root, 'node_modules/hanzi-writer-data');
  const chars = writingChars(units, words);
  const missing = chars.filter((char) => !existsSync(join(data, `${char}.json`)));
  if (missing.length > 0) {
    throw new Error(`hanzi-writer-data không có nét của chữ: ${missing.join(' ')}`);
  }
  return chars.map((char) => ({
    fileName: strokeFile(char),
    source: readFileSync(join(data, `${char}.json`), 'utf8'),
  }));
}

export function strokeData(): Plugin {
  let root = '';
  return {
    name: 'truc-han-strokes',
    apply: 'build',
    configResolved(config) {
      root = config.root;
    },
    generateBundle() {
      for (const asset of strokeAssets(root)) this.emitFile({ type: 'asset', ...asset });
    },
  };
}

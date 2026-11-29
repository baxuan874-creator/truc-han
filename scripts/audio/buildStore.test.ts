/// <reference types="node" />
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildStore, syllableName, wordName } from './buildStore';

describe('kho âm thanh', () => {
  it('chỉ nhận tên đúng mẫu', () => {
    expect(wordName('cmn-老师.mp3')).toBe('老师');
    expect(wordName('cmn-从_到_.mp3')).toBeNull();
    expect(wordName('_temp.txt')).toBeNull();
    expect(syllableName('cmn-hao3.mp3')).toBe('hao3');
    expect(syllableName('cmn-_m2.mp3')).toBe('_m2');
    expect(syllableName('cmn-hao.mp3')).toBeNull();
  });

  it('chép file, ghi danh mục và ghi công; thiếu file thì dừng', () => {
    const root = mkdtempSync(join(tmpdir(), 'audio-'));
    try {
      const source = join(root, 'source');
      const out = join(root, 'out');
      mkdirSync(join(source, '64k', 'hsk'), { recursive: true });
      mkdirSync(join(source, '64k', 'syllabs'), { recursive: true });
      for (const file of ['cmn-好.mp3', 'cmn-从_到_.mp3']) {
        writeFileSync(join(source, '64k', 'hsk', file), 'x');
      }
      writeFileSync(join(source, '64k', 'syllabs', 'cmn-hao3.mp3'), 'x');

      expect(() => buildStore(source, out)).toThrow('Thiếu file');
      const done = buildStore(source, out, { words: 1, syllables: 1 });
      expect(done).toEqual({ words: 1, syllables: 1 });
      expect(JSON.parse(readFileSync(join(out, 'index.json'), 'utf8'))).toEqual({
        version: 1,
        words: ['好'],
        syllables: ['hao3'],
      });
      expect(existsSync(join(out, 'words', '好.mp3'))).toBe(true);
      expect(existsSync(join(out, 'syllables', 'hao3.mp3'))).toBe(true);
      expect(readFileSync(join(out, 'index.html'), 'utf8')).toContain('Yue Tan');
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

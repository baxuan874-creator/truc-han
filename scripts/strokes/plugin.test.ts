/// <reference types="node" />
// Cổng chất lượng: mọi chữ trong bài học phải có dữ liệu nét.
import { describe, expect, it } from 'vitest';
import { parseStrokeData } from '../../src/core/write/strokeData';
import { strokeAssets } from './plugin';

const root = process.cwd(); // Vitest chạy từ gốc kho

describe('dữ liệu nét đóng gói vào app', () => {
  it('đủ cho mọi chữ và đúng dạng', () => {
    const assets = strokeAssets(root);
    expect(assets.map((a) => a.fileName)).toContain('strokes/597d.json'); // 好
    for (const { fileName, source } of assets) {
      expect(parseStrokeData(JSON.parse(source)), fileName).not.toBeNull();
    }
  });
});

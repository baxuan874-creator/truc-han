// Cổng chất lượng: nội dung thật trong content/ phải đạt, nếu không Actions đỏ.
import { describe, expect, it } from 'vitest';
import { contentFiles } from './files';
import { loadContent } from './load';
import { validateContent } from './validate';

describe('nội dung trong content/', () => {
  it('đạt mọi luật kiểm tra', () => {
    const { content, errors } = loadContent(contentFiles);
    if (errors.length === 0) {
      const report = validateContent(content);
      errors.push(...report.errors);
      for (const warning of report.warnings) console.warn(`CẢNH BÁO: ${warning}`);
    }
    if (errors.length > 0) {
      throw new Error(`Nội dung có ${errors.length} lỗi:\n- ${errors.join('\n- ')}`);
    }
    expect(content.units.length).toBeGreaterThan(0);
    expect(content.words.length).toBeGreaterThan(0);
  });
});

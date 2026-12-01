import { describe, expect, it } from 'vitest';
import type { Unit } from '../content/types';
import { buildPath, findNode, needsReview, type PathUnit } from './path';
import { addOutcome, isPass, needed, parseProgress, testId, type Progress } from './progress';

const unit = (id: string, count: number): Unit => ({
  id,
  level: 1,
  title: id,
  mission: id,
  lessons: Array.from({ length: count }, (_, i) => ({
    id: `${id}-l${i + 1}`,
    title: 'Thử',
    newWords: [`w:${id}-${i}a`, `w:${id}-${i}b`],
    grammar: [],
    sentences: [],
  })),
});
const units = [unit('u1', 2), unit('u2', 1)];

const row = (id: string, passed = true): Progress =>
  addOutcome(undefined, { id, correct: 1, total: 1, passed, weak: [] }, '2026-12-01');
const read = (...ids: string[]) => ids.map((id) => ({ id: `${id}#read` }));
const statuses = (path: PathUnit[]) => path.flatMap((u) => u.nodes.map((n) => n.status));

describe('điểm đạt', () => {
  it('đúng từ 80% mới đạt, không làm tròn lên', () => {
    expect(isPass(16, 20)).toBe(true);
    expect(isPass(15, 20)).toBe(false);
    expect(isPass(11, 13)).toBe(true);
    expect(isPass(15, 19)).toBe(false);
    expect(isPass(0, 0)).toBe(false);
    expect(needed(20)).toBe(16);
    expect(needed(13)).toBe(11);
  });

  it('giữ điểm cao nhất và ngày đạt đầu tiên', () => {
    const base = { id: 't', total: 20, weak: [] };
    const first = addOutcome(undefined, { ...base, correct: 17, passed: true }, '2026-12-01');
    const second = addOutcome(first, { ...base, correct: 5, passed: false }, '2026-12-02');
    expect(second).toMatchObject({
      times: 2,
      best: 85,
      passedDay: '2026-12-01',
      lastDay: '2026-12-02',
    });
  });

  it('đọc dòng sao lưu, từ chối dòng sai', () => {
    const good: Progress = { ...row('u1-l1'), weak: [{ id: 'w:a', type: 'word' }] };
    expect(parseProgress(good)).toEqual(good);
    for (const bad of [
      null,
      { ...good, id: '' },
      { ...good, best: -1 },
      { ...good, lastDay: 'hôm qua' },
      { ...good, passedDay: 3 },
      { ...good, weak: [{ id: 'w:a', type: 'E99' }] },
    ]) {
      expect(parseProgress(bad)).toBeNull();
    }
  });
});

describe('mở khóa', () => {
  it('máy mới chỉ mở bài đầu', () => {
    expect(statuses(buildPath(units, [], []))).toEqual([
      'current',
      'locked',
      'locked',
      'locked',
      'locked',
    ]);
  });

  it('xong bài thì mở bài sau', () => {
    const path = buildPath(units, [row('u1-l1')], []);
    expect(statuses(path).slice(0, 3)).toEqual(['done', 'current', 'locked']);
  });

  it('bài học trước bản này được nhận ra qua thẻ đủ mọi từ', () => {
    const part = buildPath(units, [], read('w:u1-0a'));
    expect(statuses(part)[0]).toBe('current');
    const all = buildPath(units, [], read('w:u1-0a', 'w:u1-0b', 'w:u1-1a', 'w:u1-1b'));
    expect(statuses(all).slice(0, 4)).toEqual(['done', 'done', 'current', 'locked']);
  });

  it('kiểm tra trượt thì unit sau còn khóa, có bài ôn phần yếu', () => {
    const weak = [{ id: 'w:u1-0a', type: 'word' as const }];
    const failed = { ...row(testId('u1'), false), weak };
    const path = buildPath(units, [row('u1-l1'), row('u1-l2'), failed], []);
    expect(statuses(path)).toEqual(['done', 'done', 'current', 'locked', 'locked']);
    expect(needsReview(path[0]?.test)).toBe(true);
  });

  it('đạt thì mở unit sau và hết phải ôn', () => {
    const rows = [row('u1-l1'), row('u1-l2'), row(testId('u1'))];
    const path = buildPath(units, rows, []);
    expect(statuses(path)).toEqual(['done', 'done', 'done', 'current', 'locked']);
    expect(findNode(path, 'u2-l1')?.status).toBe('current');
    expect(needsReview(path[0]?.test)).toBe(false);
  });

  it('bài đã học vẫn mở dù có chặng trước chưa xong', () => {
    const path = buildPath(units, [row('u2-l1')], []);
    expect(statuses(path)).toEqual(['current', 'locked', 'locked', 'done', 'locked']);
  });
});

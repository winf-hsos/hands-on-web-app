import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deflateRawSync } from 'node:zlib';
import { merge, encode, decode, completionPercent } from '../src/client/progress.js';
import { isCode, findCode } from '../src/client/codes.js';

const directory = {
  items: [{ id: 'cs', code: 4000 }, { id: 'ds', code: 4001 }, { id: 'ai', code: 4187 }],
  paths: [{ id: 'python', code: 7924 }],
  courses: [{ id: 'dup', code: 3307 }, { id: 'aai', code: 1422 }],
  projects: [{ id: 'lifi', code: 5010 }],
};
const empty = () => ({ v: 1, items: {}, courses: [] });
const mixed = {
  v: 1,
  items: {
    cs: { done: '2026-11-02' },
    ds: { test: { 1: 1, 2: 0 }, testDay: { 1: '2026-12-01', 2: '2026-12-03' } },
    ai: { seen: '2026-11-03', quiz: { a: 1, b: 0 } },
  },
  courses: ['dup', 'aai'],
};

test('a classroom code finds one exact document across all types', () => {
  for (const doc of Object.values(directory).flat()) assert.equal(findCode(directory, String(doc.code)), doc);
  assert.equal(isCode('4188'), true);
  assert.equal(findCode(directory, '4188'), undefined);
  for (const q of ['418', '04187', '4187x', 'AI']) assert.equal(isCode(q), false);
});

test('the progress ring counts only the current area', () => {
  assert.equal(completionPercent(mixed, ['ai']), 0);
  assert.equal(completionPercent(mixed, ['ai', 'cs']), 50);
  assert.equal(completionPercent(mixed, []), 0);
});

test('file and QR transfers retain partial tests, quizzes and modules across areas', async () => {
  const link = await encode(mixed, directory);
  for (const data of [await decode(link, directory), JSON.parse(JSON.stringify(mixed))]) {
    const restored = merge(empty(), data);
    merge(restored, data);
    assert.deepEqual(JSON.parse(JSON.stringify(restored)), mixed);
  }
});

test('old links still work and retired codes are ignored', async () => {
  const previous = { v: 1, i: [[4187, 0, 1, { a: 1 }], [9999, 0, null, null]], c: [1422, 9999] };
  const link = deflateRawSync(JSON.stringify(previous)).toString('base64url');
  assert.deepEqual(await decode(link, directory), {
    v: 1, items: { ai: { seen: '2026-01-01', done: '2026-01-02', quiz: { a: 1 } } }, courses: ['aai'],
  });
});

test('test merges prefer the newer day and keep local ties and undated answers', () => {
  const local = structuredClone(mixed);
  local.items.ds.test[3] = 0;
  const incoming = { test: { 1: 0, 2: 1, 3: 1, 4: 0 }, testDay: { 1: '2026-12-02', 2: '2026-12-03' } };
  merge(local, { ...empty(), items: { ds: incoming } });
  merge(local, mixed);
  assert.deepEqual(local.items.ds.test, { 1: 0, 2: 0, 3: 0, 4: 0 });
  assert.equal(local.items.ds.testDay[1], '2026-12-02');
});

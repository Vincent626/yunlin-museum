import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { TOWNS_20 } from '../src/data/yunlin.js';
import { townPreview } from '../src/utils/townShare.js';

test('every town has its own preview text and image', () => {
  const titles = new Set();
  for (const t of TOWNS_20) {
    const p = townPreview(t.id, 'https://x');
    assert.ok(p.title.includes(t.name));
    assert.doesNotMatch(p.description, /[「」→]/);
    assert.ok(existsSync(`public/og/${t.id}.jpg`), t.id);
    titles.add(p.title);
  }
  assert.equal(titles.size, 20);
});

test('an unknown town keeps the normal page', () => {
  for (const id of [null, '', 'nope', 'constructor']) assert.equal(townPreview(id, 'https://x'), null);
});

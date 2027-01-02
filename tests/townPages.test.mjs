import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { TOWNS_20 } from '../src/data/yunlin.js';
import { PHOTO_CREDIT, TOWN_GUIDES } from '../src/data/townGuides.js';
import { indexPage, townPage } from '../scripts/town-pages.mjs';

const sitemap = readFileSync('public/sitemap.xml', 'utf8');

test('every town has a guide page with credited photos, a way in, and a sitemap entry', () => {
  const titles = new Set();
  assert.equal(Object.keys(TOWN_GUIDES).length, 20);
  for (const t of TOWNS_20) {
    const html = townPage(t);
    const photos = [...html.matchAll(/<img src="([^"]+)"/g)].map((m) => m[1]);
    assert.ok(photos.length >= 2, t.id);
    for (const p of photos) assert.ok(existsSync(`public${p}`), p);
    assert.ok(html.includes(PHOTO_CREDIT.license) && html.includes('雲林縣政府提供'));
    assert.ok(html.includes(`href="/?town=${t.id}"`));
    assert.doesNotMatch(html, /undefined|\[object/);
    assert.doesNotThrow(() => JSON.parse(html.match(/ld\+json">(.+?)<\/script>/)[1]));
    assert.ok(sitemap.includes(`/town/${t.id}/<`), t.id);
    titles.add(html.match(/<title>(.+?)<\/title>/)[1]);
  }
  assert.equal(titles.size, 20);
});

test('the index links to all 20 towns', () => {
  const html = indexPage();
  for (const t of TOWNS_20) assert.ok(html.includes(`href="/town/${t.id}/"`), t.id);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { globSync, readFileSync } from 'node:fs';

// The site uses line icons. Includes arrows that phones may draw as emoji (↔ ↗ ▶ and so on).
const EMOJI = /[\u{1F000}-\u{1FAFF}\uFE0F\u2194-\u2199\u21A9\u21AA\u231A\u231B\u23E9-\u23FA\u25B6\u25C0\u2600-\u2604\u260E\u2611\u2614\u2615\u26A0\u26A1\u26D4\u26F0-\u26FA\u2702-\u270F\u2728\u274C\u2753-\u2757\u2764\u2795-\u2797\u2B05-\u2B07\u2B1B\u2B1C\u2B50\u2B55\u2705]/u;

test('no emoji in the site source', () => {
  const files = globSync(['src/**/*.{js,jsx,css}', 'functions/**/*.js', 'public/*.html', 'index.html']);
  assert.ok(files.length > 30);
  const found = files.flatMap((f) =>
    readFileSync(f, 'utf8')
      .split('\n')
      .flatMap((line, i) => (EMOJI.test(line) ? [`${f}:${i + 1} ${line.match(EMOJI)[0]}`] : []))
  );
  assert.deepEqual(found, []);
});

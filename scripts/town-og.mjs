// Town share images: node scripts/town-og.mjs  (needs Python with Pillow; rerun after town data changes)
import { spawnSync } from 'node:child_process';
import { TOWNS_20, REALMS } from '../src/data/yunlin.js';

const towns = TOWNS_20.map((t) => {
  const realm = REALMS.find((r) => r.id === t.realm);
  return { id: t.id, name: t.name, trail: t.trail, route: t.route, realm: realm.name, char: realm.char, color: realm.color, nut: realm.nut.id };
});
const run = spawnSync('python', ['scripts/town_og.py'], { input: JSON.stringify(towns), stdio: ['pipe', 'inherit', 'inherit'] });
process.exit(run.status ?? 1);

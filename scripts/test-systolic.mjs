// The website's JavaScript systolic simulator must reproduce the C++ register-level model exactly.
import { readFileSync } from 'node:fs';
import { simulate } from '../src/lib/systolic.js';

const g = JSON.parse(readFileSync(new URL('../src/data/reconfig/systolic_demo.json', import.meta.url)));
let fail = 0;
const n = simulate(g.array.H, g.array.W, g.normal.tiles);
const same = JSON.stringify(n.exits) === JSON.stringify(g.normal.exits);
if (!same || n.finish !== g.normal.finish || n.collision) {
  fail++;
  console.error('normal schedule differs from the C++ golden', { finish: n.finish, golden: g.normal.finish, collision: n.collision });
}
const c = simulate(g.array.H, g.array.W, g.collision.tiles);
const m = /PE (\d+) cycle (\d+) tile (\d+) vs tile (\d+)/.exec(g.collision.message);
if (!c.collision || !m || c.collision.pe !== +m[1] || c.collision.cycle !== +m[2] || c.collision.tile !== +m[3] || c.collision.other !== +m[4]) {
  fail++;
  console.error('collision example differs from the C++ golden', c.collision, g.collision.message);
}
console.log(`systolic: ${n.exits.length} outputs and finish ${n.finish} match C++; collision ${JSON.stringify(c.collision)} matches "${g.collision.message}"`);
process.exit(fail ? 1 : 0);

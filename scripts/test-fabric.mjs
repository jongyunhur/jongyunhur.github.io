// The links the page draws for each configuration must be exactly the 25-link inventory of the RTL generator.
import { readFileSync } from 'node:fs';
import { configLinks } from '../src/lib/fabric.js';
const f = JSON.parse(readFileSync(new URL('../src/data/reconfig/fabric.json', import.meta.url)));
const key = (l) => `${l.kind}:${l.src}->${l.dst}`;
const inv = new Set(f.links.map(key));
const used = new Set();
let bad = 0;
for (const c of f.configs) for (const l of configLinks(c)) { used.add(key(l)); if (!inv.has(key(l))) { bad++; console.error('not in inventory', c.name, key(l)); } }
for (const k of inv) if (!used.has(k)) { bad++; console.error('inventory link never used', k); }
console.log(`fabric: ${f.configs.length} configurations use ${used.size} distinct links; inventory ${inv.size}`);
process.exit(bad ? 1 : 0);

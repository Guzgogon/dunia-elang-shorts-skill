import fs from 'node:fs';
import assert from 'node:assert/strict';
const list = fs.readFileSync('ARSIP-ISI.txt', 'utf8').trim().split('\n').map(s => s.trim()).filter(s => s && !s.endsWith('/'));
const names = ['Raka', 'Dimas', 'Bayu', 'Nara', 'Sari', 'Mira'];
const need = [];
for (const n of names) for (const f of [`${n}.glb`, 'full.png', 'portrait.png', 'cutout.png']) need.push(`enam-karakter-3d/assets/${n}/${f}`);
need.push(
  'enam-karakter-3d/SKILL.md',
  'enam-karakter-3d/README.md',
  'enam-karakter-3d/LAPORAN-UJI.txt',
  'enam-karakter-3d/scripts/rig.mjs',
  'enam-karakter-3d/vendor/three.core.min.js',
  'enam-karakter-3d/vendor/LICENSE-three.txt'
);
const missing = need.filter(f => !list.includes(f));
const extra = list.filter(f => !need.includes(f));
assert.equal(missing.length, 0, 'missing: ' + missing.join(', '));
assert.equal(extra.length, 0, 'extra: ' + extra.join(', '));
assert.equal(list.length, 30);
const readme = fs.readFileSync('pack-src/README.md', 'utf8');
for (const n of names) assert(readme.includes(`| ${n} |`), `README missing ${n}`);
assert(readme.includes('Laki-laki') && readme.includes('Perempuan'));
const zip = fs.statSync('enam-karakter-3d.zip');
console.log(`OK ${list.length} berkas, ${(zip.size / 1048576).toFixed(2)} MB`);
console.log(list.join('\n'));

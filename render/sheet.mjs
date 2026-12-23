// Test pictures: 8 key moments of each hack on one sheet per hack, and sheet-opening.jpg with the opening.
// node render/sheet.mjs --out build/sheets [--hacks id1,id2] [--gl cpu|gpu]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = arg('out', 'build/sheets'), only = arg('hacks', '');
globalThis.window = {}; (0, eval)(fs.readFileSync(path.join(root, 'public/hack/timing.js'), 'utf8'));
const d = window.HACK_SOUND, hacks = d.hacks.filter(h => !only || only.split(',').includes(h.id));
fs.mkdirSync(out, { recursive: true });
const moments = h => [h.tip + 0.6, h.tip + 1.4, h.act0 - 0.4, h.act0 + 0.15, (h.act0 + h.act1) / 2, h.open + 0.25, h.win + 0.6, h.why + 1].map(t => +t.toFixed(2));
const opening = [0.03, 0.3, 0.6, 0.9, 1.15, 1.5, d.intro - 0.55, d.intro + 0.6].map(t => +t.toFixed(2)), all = [...opening, ...hacks.flatMap(moments)];
execFileSync('node', [path.join(root, 'render/render.mjs'), '--gl', arg('gl', 'cpu'), '--size', '450x800', '--times', all.join(','), '--out', path.join(out, 'f')], { stdio: 'inherit' });
for (const h of [{ id: 'opening' }, ...hacks]) {
  const list = h.id === 'opening' ? opening : moments(h);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...list.flatMap(t => ['-i', path.join(out, `f-${t}.jpg`)]), '-filter_complex', '[0][1][2][3]hstack=4[a];[4][5][6][7]hstack=4[b];[a][b]vstack', path.join(out, `sheet-${h.id}.jpg`)]);
  console.log(h.id === 'opening' ? `SHEET opening (${d.open}): ${list.join(' ')} s` : `SHEET ${h.id}: ${list.join(' ')} s (tip +0.6, tip +1.4, act0 -0.4, act0 +0.15, middle of action, open +0.25, win +0.6, why +1)`);
}
for (const t of all) fs.rmSync(path.join(out, `f-${t}.jpg`), { force: true });

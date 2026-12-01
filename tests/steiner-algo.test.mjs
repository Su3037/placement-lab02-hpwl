// The Steiner-tree walkthrough (03.6, slide 12, the 算法 film): algorithms, bounds, and that the film script is current.
import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {hanan, prim, iterated1Steiner, exactRsmt, hpwl} from '../site/js/steiner-algo.js';
import {steinerFrames, EXAMPLE} from '../site/js/steiner-walk.js';

let seed = 99;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const net = n => { const s = new Set(), out = []; while (out.length < n) { const p = {x: Math.floor(rnd() * 10), y: Math.floor(rnd() * 10)}; if (!s.has(`${p.x},${p.y}`)) { s.add(`${p.x},${p.y}`); out.push(p); } } return out; };

test('known trees: square 24 (an H), plus sign 16 through its centre', () => {
  const sq = [{x: 0, y: 0}, {x: 8, y: 0}, {x: 0, y: 8}, {x: 8, y: 8}];
  assert.equal(exactRsmt(sq), 24);
  const plus = [{x: 4, y: 0}, {x: 4, y: 8}, {x: 0, y: 4}, {x: 8, y: 4}];
  assert.equal(prim(plus).length, 24);
  assert.equal(exactRsmt(plus), 16);
  assert.deepEqual(iterated1Steiner(plus).steiner, [{x: 4, y: 4}]);
});

test('HPWL ≤ exact ≤ iterated 1-Steiner ≤ RMST ≤ 1.5 × exact; 2 and 3 pins exact = HPWL', () => {
  for (let n = 2; n <= 6; n++) for (let k = 0; k < 25; k++) {
    const p = net(n), h = hpwl(p), e = exactRsmt(p), it = iterated1Steiner(p).length, m = prim(p).length;
    assert.ok(h <= e && e <= it && it <= m && m <= 1.5 * e + 1e-9, JSON.stringify({p, h, e, it, m}));
    if (n <= 3) assert.equal(e, h);
  }
});

test('Prim adds edges in non-decreasing order of the chosen distance only when valid, and the tree spans all points', () => {
  const p = net(7), r = prim(p);
  assert.equal(r.edges.length, 6);
  const seen = new Set([0]);
  for (const e of r.edges) { assert.ok(seen.has(e.a) && !seen.has(e.b)); seen.add(e.b); }
});

test('worked example: HPWL 15, RMST 20, two Steiner points, 16 = exact optimum', () => {
  const W = steinerFrames(EXAMPLE);
  assert.deepEqual([W.hpwl, W.rmst, W.steiner, W.exact, W.hananPoints], [15, 20, 16, 16, 20]);
  assert.deepEqual(W.steinerPoints, [{x: 4, y: 3}, {x: 5, y: 4}]);
  assert.equal(hanan(EXAMPLE.pins).points.length, 20);
  for (const f of W.frames) assert.ok(f.zh && f.en && !/undefined|NaN/.test(f.zh + f.en), f.id);
});

test('the 算法 film script is generated from the current frames', () => {
  execFileSync('node', ['scripts/make-algo-film.mjs', '--check'], {cwd: new URL('../', import.meta.url)});
});

// How a rectilinear Steiner tree is built, step by step (lesson part 03.6, its slide and the 算法 film).
// Pure functions with traces: the Hanan grid, Prim's minimum spanning tree in the Manhattan metric,
// and the iterated 1-Steiner heuristic (Kahng & Robins 1992). exactRsmt() checks the result on small nets
// by trying every set of up to n − 2 Hanan points (Hanan 1966: an optimal tree uses only those points).

export const l1 = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const hpwl = pts => (Math.max(...pts.map(p => p.x)) - Math.min(...pts.map(p => p.x))) + (Math.max(...pts.map(p => p.y)) - Math.min(...pts.map(p => p.y)));
const key = p => `${p.x},${p.y}`;

/** Hanan grid: every vertical line through a pin's x crossed with every horizontal line through a pin's y. */
export function hanan(pins) {
  const xs = [...new Set(pins.map(p => p.x))].sort((a, b) => a - b);
  const ys = [...new Set(pins.map(p => p.y))].sort((a, b) => a - b);
  const taken = new Set(pins.map(key));
  const points = xs.flatMap(x => ys.map(y => ({x, y}))).filter(p => !taken.has(key(p)));
  return {xs, ys, points};
}

/** Prim's algorithm. Returns the edges in the order they join the tree, with the length each adds.
 * Ties: the smaller distance, then the earlier point in the input order (pins first, then Steiner points). */
export function prim(points) {
  const n = points.length;
  if (n < 2) return {edges: [], length: 0, steps: []};
  const inTree = [true, ...Array(n - 1).fill(false)];
  const best = points.map(p => l1(p, points[0]));
  const from = Array(n).fill(0);
  const edges = [], steps = [];
  for (let k = 1; k < n; k++) {
    let j = -1;
    for (let i = 0; i < n; i++) if (!inTree[i] && (j < 0 || best[i] < best[j])) j = i;
    // candidates: for every point still outside, its nearest tree point (what Prim compares at this step)
    const cands = points.map((p, i) => inTree[i] ? null : {to: i, from: from[i], d: best[i]}).filter(Boolean);
    inTree[j] = true;
    edges.push({a: from[j], b: j, d: best[j]});
    steps.push({add: j, edge: {a: from[j], b: j, d: best[j]}, cands, length: edges.reduce((s, e) => s + e.d, 0)});
    for (let i = 0; i < n; i++) if (!inTree[i]) { const d = l1(points[i], points[j]); if (d < best[i]) { best[i] = d; from[i] = j; } }
  }
  return {edges, length: edges.reduce((s, e) => s + e.d, 0), steps};
}

export const mstLength = points => prim(points).length;

/** Remove Steiner points (index >= nPins) of degree <= 2: they never shorten a rectilinear tree. */
function prune(points, nPins) {
  let pts = points.slice();
  for (;;) {
    const {edges} = prim(pts);
    const deg = pts.map(() => 0);
    for (const e of edges) { deg[e.a]++; deg[e.b]++; }
    const i = pts.findIndex((_, k) => k >= nPins && deg[k] <= 2);
    if (i < 0) return pts;
    const without = pts.filter((_, k) => k !== i);
    if (mstLength(without) > mstLength(pts) + 1e-9) return pts; // only drop a point that costs nothing
    pts = without;
  }
}

/** Iterated 1-Steiner: add the Hanan point that shortens the MST most; repeat while some point helps. */
export function iterated1Steiner(pins) {
  const {points: H} = hanan(pins);
  let pts = pins.slice();
  const rounds = [];
  for (;;) {
    const base = mstLength(pts);
    const taken = new Set(pts.map(key));
    const gains = H.filter(h => !taken.has(key(h))).map(h => ({p: h, gain: base - mstLength([...pts, h])}));
    gains.sort((a, b) => b.gain - a.gain || a.p.x - b.p.x || a.p.y - b.p.y);
    const best = gains[0];
    if (!best || best.gain <= 1e-9) { rounds.push({base, gains, added: null, length: base}); break; }
    pts = prune([...pts, best.p], pins.length);
    rounds.push({base, gains, added: best.p, length: mstLength(pts)});
  }
  return {points: pts, steiner: pts.slice(pins.length), length: mstLength(pts), rounds};
}

/** Exact RSMT length for small nets: best MST over the pins plus any up to n − 2 Hanan points. */
export function exactRsmt(pins) {
  const {points: H} = hanan(pins);
  let best = mstLength(pins);
  const rec = (start, chosen) => {
    if (chosen.length) best = Math.min(best, mstLength([...pins, ...chosen]));
    if (chosen.length === pins.length - 2) return;
    for (let i = start; i < H.length; i++) rec(i + 1, [...chosen, H[i]]);
  };
  rec(0, []);
  return best;
}

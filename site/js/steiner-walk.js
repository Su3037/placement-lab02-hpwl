// Frames of the Steiner-tree walkthrough on one five-pin net (lesson part 03.6, slide 12 and the 算法 film).
// Every number in the text is read from the traced run in steiner-algo.js; drawSteiner() draws a frame with the
// house film palette, so the page, the slides and the film show exactly the same pictures.
import {hanan, prim, iterated1Steiner, exactRsmt, hpwl} from './steiner-algo.js';
import {THEME, escapeText as E} from './board.js';

export const EXAMPLE = {names: ['P', 'Q', 'R', 'S', 'T'], pins: [{x: 0, y: 3}, {x: 4, y: 0}, {x: 6, y: 4}, {x: 5, y: 6}, {x: 7, y: 8}], span: 8};

export const PSEUDO = {
  zh: {
    prim: ['T ← {第一个引脚}', '重复，直到所有点都在 T 里：', '  在“一端在 T 里、一端在 T 外”的连线中，选曼哈顿距离最短的一条', '  把这条线和它外面的那个端点加入 T'],
    steiner: ['S ← 所有引脚；H ← Hanan 网格点', '重复：', '  对每个 h ∈ H：增益(h) ← MST(S) − MST(S ∪ {h})', '  若最大增益 ≤ 0：停止', '  S ← S ∪ {增益最大的 h}；删去度数 ≤ 2 的斯坦纳点', '返回 MST(S)'],
  },
  en: {
    prim: ['T ← {first pin}', 'repeat until every point is in T:', '  among links with one end in T and one outside, pick the shortest (Manhattan)', '  add that link and its outside end to T'],
    steiner: ['S ← all pins; H ← Hanan grid points', 'repeat:', '  for each h ∈ H: gain(h) ← MST(S) − MST(S ∪ {h})', '  if the largest gain ≤ 0: stop', '  S ← S ∪ {h with the largest gain}; drop Steiner points of degree ≤ 2', 'return MST(S)'],
  },
};

const pt = p => `(${p.x}, ${p.y})`;

/** All frames, in order. Each: {id, algo: 'none'|'prim'|'steiner', lines: [pseudocode rows], zh, en, draw: {...}}. */
export function steinerFrames(ex = EXAMPLE) {
  const {pins, names} = ex;
  const nm = i => (i < pins.length ? names[i] : `s${i - pins.length + 1}`);
  const H = hanan(pins), P = prim(pins), IT = iterated1Steiner(pins), exact = exactRsmt(pins), h = hpwl(pins);
  const fr = [];
  const add = (o) => fr.push({lines: [], algo: 'none', ...o});
  add({id: 'net', zh: `一个五引脚线网：${names.map((n, i) => `${n} ${pt(pins[i])}`).join('，')}。包围盒宽 ${Math.max(...pins.map(p => p.x)) - Math.min(...pins.map(p => p.x))}、高 ${Math.max(...pins.map(p => p.y)) - Math.min(...pins.map(p => p.y))}，HPWL = ${h}。问题是：把五个点真正连起来，横竖走线最短要多长？`,
    en: `A five-pin net: ${names.map((n, i) => `${n} ${pt(pins[i])}`).join(', ')}. Its box gives HPWL = ${h}. The question: how short can a horizontal-and-vertical wiring that really connects all five be?`,
    draw: {box: true}});
  add({id: 'hanan', zh: `先画 Hanan 网格：过每个引脚画一条竖线和一条横线。${H.xs.length} 条竖线 × ${H.ys.length} 条横线交出 ${H.xs.length * H.ys.length} 个点，去掉引脚本身还剩 ${H.points.length} 个。Hanan 定理：总有一棵最短树，分叉点全都落在这些交点上。所以只需要在这 ${H.points.length} 个点里挑。`,
    en: `First the Hanan grid: a vertical and a horizontal line through every pin. ${H.xs.length} × ${H.ys.length} lines cross at ${H.xs.length * H.ys.length} points, ${H.points.length} of them not pins. Hanan's theorem: some shortest tree branches only at these points. So these ${H.points.length} are the only candidates.`,
    draw: {hanan: true}});
  // Prim, one frame per step
  P.steps.forEach((s, k) => {
    const cands = s.cands.slice().sort((a, b) => a.d - b.d);
    const tie = cands.filter(c => c.d === s.edge.d).length > 1;
    add({id: `prim${k + 1}`, algo: 'prim', lines: k === 0 ? [0, 1, 2, 3] : [2, 3],
      zh: `Prim 第 ${k + 1} 步：树外每个点到树的最近距离是 ${cands.map(c => `${nm(c.to)} ${c.d}`).join('、')}。最短的是 ${nm(s.edge.b)}（经 ${nm(s.edge.a)}，${s.edge.d}）${tie ? '，并列时取先列出的点' : ''}，加入树。树长 ${s.length}。`,
      en: `Prim step ${k + 1}: each outside point's distance to the tree: ${cands.map(c => `${nm(c.to)} ${c.d}`).join(', ')}. The shortest is ${nm(s.edge.b)} (via ${nm(s.edge.a)}, ${s.edge.d})${tie ? '; on a tie, the point listed first' : ''}. It joins; tree length ${s.length}.`,
      draw: {points: pins, edges: P.edges.slice(0, k + 1), cands: s.cands, hot: s.edge}});
  });
  add({id: 'rmst', algo: 'prim', lines: [], zh: `只连引脚的最小生成树（RMST）长 ${P.length}，比 HPWL ${h} 长 ${P.length - h}。可是 RMST 只许在引脚处分叉；在引脚之间加一个分叉点，常常能更短。`,
    en: `The minimum spanning tree over the pins alone (RMST) is ${P.length}, ${P.length - h} more than HPWL ${h}. But it may only branch at pins; a branch point in between is often shorter.`,
    draw: {points: pins, edges: P.edges}});
  // iterated 1-Steiner
  let pts = pins.slice();
  IT.rounds.forEach((r, k) => {
    const top = r.gains.filter(g => g.gain > 0);
    const best = r.gains[0];
    const tie = top.length > 1 && top[1].gain === best.gain;
    if (r.added) {
      add({id: `gain${k + 1}`, algo: 'steiner', lines: [2, 3],
        zh: `1-Steiner 第 ${k + 1} 轮：把每个 Hanan 点试着加进去，重算最小生成树，看能省多少（增益）。现在树长 ${r.base}；${top.length} 个点有正增益，最大的是 ${pt(best.p)}，省 ${best.gain}${tie ? `（与 ${pt(top[1].p)} 并列，取 x 较小的）` : ''}。`,
        en: `1-Steiner round ${k + 1}: try adding each Hanan point, recompute the MST and see how much it saves (the gain). Tree length now ${r.base}; ${top.length} points have a positive gain, the best is ${pt(best.p)}, saving ${best.gain}${tie ? ` (tied with ${pt(top[1].p)}; take the smaller x)` : ''}.`,
        draw: {points: pts, edges: prim(pts).edges, gains: r.gains, nPins: pins.length}});
      pts = [...pts, r.added];
      const e = prim(pts);
      const deg = pts.map(() => 0);
      e.edges.forEach(x => { deg[x.a]++; deg[x.b]++; });
      add({id: `add${k + 1}`, algo: 'steiner', lines: [4],
        zh: `加入斯坦纳点 s${k + 1} = ${pt(r.added)}，它连着 ${deg[pts.length - 1]} 条线（度数 ${deg[pts.length - 1]}，所以保留）。新的最小生成树长 ${r.length}。`,
        en: `Add Steiner point s${k + 1} = ${pt(r.added)}. It has ${deg[pts.length - 1]} links (degree ${deg[pts.length - 1]}, so it stays). The new MST is ${r.length}.`,
        draw: {points: pts, edges: e.edges, nPins: pins.length, hotPoint: pts.length - 1}});
    } else {
      add({id: 'stop', algo: 'steiner', lines: [3, 5],
        zh: `第 ${k + 1} 轮：没有哪个 Hanan 点还能让树变短（最大增益 ${best ? best.gain : 0}），停止。结果是 ${r.base}。`,
        en: `Round ${k + 1}: no Hanan point shortens the tree any more (largest gain ${best ? best.gain : 0}), so stop. The result is ${r.base}.`,
        draw: {points: pts, edges: prim(pts).edges, gains: r.gains, nPins: pins.length}});
    }
  });
  add({id: 'done', algo: 'none', lines: [],
    zh: `把每一组最多 ${pins.length - 2} 个 Hanan 点都试一遍，最短就是 ${exact}：这个启发式在这里找到了最优。三个数并排：HPWL ${h} ≤ 斯坦纳树 ${IT.length} ≤ 生成树 ${P.length}。`,
    en: `Trying every set of up to ${pins.length - 2} Hanan points, the shortest is ${exact}: here the heuristic found the optimum. Side by side: HPWL ${h} ≤ Steiner tree ${IT.length} ≤ spanning tree ${P.length}.`,
    draw: {points: IT.points, edges: prim(IT.points).edges, nPins: pins.length, box: true}});
  return {frames: fr, hpwl: h, rmst: P.length, steiner: IT.length, exact, hananPoints: H.points.length, steinerPoints: IT.steiner, rounds: IT.rounds.length};
}

/** Route a tree edge as an L: horizontal first, then vertical. */
const lpath = (a, b, X, Y) => `M${X(a.x)},${Y(a.y)}L${X(b.x)},${Y(a.y)}L${X(b.x)},${Y(b.y)}`;

export function drawSteiner(frame, {ex = EXAMPLE, width = 640, height = 640, lang = 'zh', id = 'steiner'} = {}) {
  const C = THEME, d = frame.draw, span = ex.span, pad = 56, top = 20;
  const s = (Math.min(width, height - top) - 2 * pad) / span;
  const X = x => +(pad + x * s).toFixed(1), Y = y => +(height - pad - y * s).toFixed(1);  // the top margin holds the length label
  const out = [`<svg class="steiner-walk" viewBox="0 0 ${width} ${height}" role="img" aria-label="${E(frame[lang])}" font-family="JetBrains Mono, monospace"><rect width="${width}" height="${height}" fill="${C.bg}"/>`];
  for (let k = 0; k <= span; k++) out.push(`<line x1="${X(k)}" x2="${X(k)}" y1="${Y(0)}" y2="${Y(span)}" stroke="${C.grid}"/><line x1="${X(0)}" x2="${X(span)}" y1="${Y(k)}" y2="${Y(k)}" stroke="${C.grid}"/>`,
    `<text x="${X(k)}" y="${Y(0) + 24}" fill="${C.tick}" font-size="14" text-anchor="middle">${k}</text><text x="${X(0) - 14}" y="${Y(k) + 5}" fill="${C.tick}" font-size="14" text-anchor="end">${k}</text>`);
  const pins = ex.pins;
  if (d.box) {
    const xs = pins.map(p => p.x), ys = pins.map(p => p.y);
    out.push(`<rect x="${X(Math.min(...xs))}" y="${Y(Math.max(...ys))}" width="${(Math.max(...xs) - Math.min(...xs)) * s}" height="${(Math.max(...ys) - Math.min(...ys)) * s}" fill="none" stroke="${C.gold}" stroke-width="2" stroke-dasharray="8 6"/>`);
  }
  if (d.hanan || d.gains) {
    const H = hanan(pins);
    for (const x of H.xs) out.push(`<line x1="${X(x)}" x2="${X(x)}" y1="${Y(H.ys[0])}" y2="${Y(H.ys.at(-1))}" stroke="${C.axis}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    for (const y of H.ys) out.push(`<line x1="${X(H.xs[0])}" x2="${X(H.xs.at(-1))}" y1="${Y(y)}" y2="${Y(y)}" stroke="${C.axis}" stroke-width="1.5" stroke-dasharray="4 4"/>`);
    const gain = new Map((d.gains ?? []).map(g => [`${g.p.x},${g.p.y}`, g.gain]));
    const top = d.gains?.[0];
    for (const p of H.points) {
      const g = gain.get(`${p.x},${p.y}`);
      const isTop = top && top.gain > 0 && top.p.x === p.x && top.p.y === p.y;
      const r = g > 0 ? 6 + 3 * g : 4;
      out.push(`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${r}" fill="${g > 0 ? C.gold : C.muted}" opacity="${g > 0 ? 0.9 : 0.55}" ${isTop ? `stroke="${C.ink}" stroke-width="3"` : ''}/>`);
      if (g > 0) out.push(`<text x="${X(p.x) + r + 4}" y="${Y(p.y) - r}" fill="${C.gold}" font-size="16" font-weight="700">+${g}</text>`);
    }
  }
  const P = d.points ?? pins;
  for (const c of d.cands ?? []) {
    const hot = d.hot && c.to === d.hot.b;
    if (hot) continue;
    const a = P[c.from], b = P[c.to];
    out.push(`<path d="${lpath(a, b, X, Y)}" fill="none" stroke="${C.muted}" stroke-width="2" stroke-dasharray="5 6" opacity=".8"/><text x="${X(b.x) + 14}" y="${Y(b.y) + 26}" fill="${C.muted}" font-size="16">${lang === 'zh' ? '距' : 'd'} ${c.d}</text>`);
  }
  for (const e of d.edges ?? []) {
    const hot = d.hot && e.a === d.hot.a && e.b === d.hot.b;
    out.push(`<path d="${lpath(P[e.a], P[e.b], X, Y)}" fill="none" stroke="${hot ? C.gold : C.teal}" stroke-width="${hot ? 6 : 5}" stroke-linecap="round" stroke-linejoin="round"/>`);
    if (hot) out.push(`<text x="${X(P[e.b].x) + 14}" y="${Y(P[e.b].y) + 26}" fill="${C.gold}" font-size="17" font-weight="700">${lang === 'zh' ? '距' : 'd'} ${e.d}</text>`);
  }
  const nPins = d.nPins ?? pins.length;
  P.forEach((p, i) => {
    if (i < nPins) out.push(`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="11" fill="${C.ink}"/><text x="${X(p.x) + 15}" y="${Y(p.y) - 12}" fill="${C.ink}" font-size="20" font-family="Newsreader, serif">${ex.names[i]}</text>`);
    else out.push(`<rect x="${X(p.x) - 9}" y="${Y(p.y) - 9}" width="18" height="18" transform="rotate(45 ${X(p.x)} ${Y(p.y)})" fill="${C.rose}" stroke="${d.hotPoint === i ? C.ink : 'none'}" stroke-width="3"/><text x="${X(p.x) + 14}" y="${Y(p.y) + 22}" fill="${C.rose}" font-size="17">s${i - nPins + 1}</text>`);
  });
  const len = (d.edges ?? []).reduce((a, e) => a + e.d, 0);
  if (d.edges?.length) out.push(`<text x="${pad}" y="30" fill="${C.ink}" font-size="20">${lang === 'zh' ? '树长' : 'tree length'} ${len}</text>`);
  if (d.box && !d.edges) out.push(`<text x="${pad}" y="30" fill="${C.gold}" font-size="20">HPWL ${hpwl(pins)}</text>`);
  out.push('</svg>');
  return out.join('');
}


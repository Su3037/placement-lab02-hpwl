// Lesson part 03.5 and slide 12: HPWL against the exact rectilinear Steiner tree, from site/data/steiner.json
// (written by research/at-scale/hpwl_vs_steiner.py). Every number shown here is read from that file.
import {THEME, escapeText as E} from './board.js';

const LIGHT = {bg: '#fffdf8', ink: '#1b2320', muted: '#5b665f', grid: '#e8e2d6', axis: '#8a938c', band: '#cfe3d9', mean: '#0f6b5c', risa: '#946a17', box: '#946a17', tree: '#0f6b5c', pin: '#1b2320'};
const DARK = {bg: THEME.bg, ink: THEME.ink, muted: THEME.muted, grid: THEME.grid, axis: THEME.axis, band: '#1f4a4a', mean: THEME.teal, risa: THEME.gold, box: THEME.gold, tree: THEME.teal, pin: THEME.ink};

const L = {
  zh: {x: '线网的引脚数', y: 'RSMT ÷ HPWL', mean: '平均', band: '中间 80% 的线网', risa: 'RISA 修正系数 q(n)', box: '包围盒：HPWL = 16', tree: '最短斯坦纳树：24'},
  en: {x: 'pins on the net', y: 'RSMT ÷ HPWL', mean: 'mean', band: 'middle 80% of nets', risa: 'RISA factor q(n)', box: 'box: HPWL = 16', tree: 'Steiner tree: 24'},
};

/** Line chart: RSMT/HPWL by pin count, mean with a p10–p90 band and the RISA factor as dots. */
export function ratioChart(S, {lang = 'zh', dark = false, width = 560, height = 400} = {}) {
  const C = dark ? DARK : LIGHT, t = L[lang];
  const rows = S.accuracy, pad = {l: 62, r: 18, t: 20, b: 112};
  const xs = rows.map(r => r.pins), x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = 1, y1 = 1.8;
  const X = n => pad.l + (n - x0) / (x1 - x0) * (width - pad.l - pad.r);
  const Y = v => height - pad.b - (v - y0) / (y1 - y0) * (height - pad.t - pad.b);
  const f = v => v.toFixed(1);
  const grid = [1, 1.2, 1.4, 1.6, 1.8].map(v => `<line x1="${pad.l}" x2="${width - pad.r}" y1="${f(Y(v))}" y2="${f(Y(v))}" stroke="${C.grid}"/><text x="${pad.l - 10}" y="${f(Y(v) + 5)}" text-anchor="end" fill="${C.muted}" font-size="15">${v.toFixed(1)}</text>`).join('');
  const xt = xs.map(n => `<text x="${f(X(n))}" y="${height - pad.b + 24}" text-anchor="middle" fill="${C.muted}" font-size="15">${n}</text>`).join('');
  const band = `<path d="M${rows.map(r => `${f(X(r.pins))},${f(Y(r.rsmtOverHpwl.p90))}`).join('L')}L${rows.slice().reverse().map(r => `${f(X(r.pins))},${f(Y(r.rsmtOverHpwl.p10))}`).join('L')}Z" fill="${C.band}" opacity="${dark ? 0.9 : 0.75}"/>`;
  const mean = `<path d="M${rows.map(r => `${f(X(r.pins))},${f(Y(r.rsmtOverHpwl.mean))}`).join('L')}" fill="none" stroke="${C.mean}" stroke-width="3"/>` +
    rows.map(r => `<circle cx="${f(X(r.pins))}" cy="${f(Y(r.rsmtOverHpwl.mean))}" r="4" fill="${C.mean}"/>`).join('');
  const risa = rows.map(r => `<rect x="${f(X(r.pins) - 5)}" y="${f(Y(r.risa) - 5)}" width="10" height="10" transform="rotate(45 ${f(X(r.pins))} ${f(Y(r.risa))})" fill="none" stroke="${C.risa}" stroke-width="2"/>`).join('');
  const ly = height - 48, ly2 = height - 20;
  const legend = `<g font-size="15" fill="${C.ink}">
    <line x1="${pad.l}" x2="${pad.l + 26}" y1="${ly}" y2="${ly}" stroke="${C.mean}" stroke-width="3"/><text x="${pad.l + 34}" y="${ly + 5}">${t.mean}</text>
    <rect x="${pad.l + 110}" y="${ly - 8}" width="26" height="16" fill="${C.band}"/><text x="${pad.l + 144}" y="${ly + 5}">${t.band}</text>
    <rect x="${pad.l + 8}" y="${ly2 - 5}" width="10" height="10" transform="rotate(45 ${pad.l + 13} ${ly2})" fill="none" stroke="${C.risa}" stroke-width="2"/><text x="${pad.l + 34}" y="${ly2 + 5}">${t.risa}</text></g>`;
  const axes = `<text x="${(pad.l + width - pad.r) / 2}" y="${height - pad.b + 46}" text-anchor="middle" fill="${C.ink}" font-size="15">${t.x}</text>
    <text transform="translate(18 ${(pad.t + height - pad.b) / 2}) rotate(-90)" text-anchor="middle" fill="${C.ink}" font-size="15">${t.y}</text>`;
  const desc = rows.map(r => `${r.pins}: ${r.rsmtOverHpwl.mean.toFixed(2)}`).join(', ');
  return `<svg class="steiner-chart" viewBox="0 0 ${width} ${height}" role="img" aria-label="${E(`${t.y} — ${t.mean}: ${desc}`)}" font-family="var(--mono, monospace)">
    <rect width="${width}" height="${height}" fill="${C.bg}"/>${grid}${xt}${band}${mean}${risa}${axes}${legend}</svg>`;
}

/** The teacher's ABCD net (four corners of an 8 × 8 square): the box HPWL counts, and the shortest tree. */
export function squareFigure({lang = 'zh', dark = false, size = 300} = {}) {
  const C = dark ? DARK : LIGHT, t = L[lang];
  const p = 40, s = (size - 2 * p) / 8, X = x => p + x * s, Y = y => size - 40 - y * s;
  const pins = [['A', 0, 0], ['B', 8, 0], ['C', 0, 8], ['D', 8, 8]];
  return `<svg class="steiner-square" viewBox="0 0 ${size} ${size + 40}" role="img" aria-label="${E(`${t.box}; ${t.tree}`)}" font-family="var(--mono, monospace)">
    <rect width="${size}" height="${size + 40}" fill="${C.bg}"/>
    <rect x="${X(0)}" y="${Y(8)}" width="${8 * s}" height="${8 * s}" fill="none" stroke="${C.box}" stroke-width="2" stroke-dasharray="7 6"/>
    <path d="M${X(0)},${Y(0)}L${X(0)},${Y(8)}M${X(8)},${Y(0)}L${X(8)},${Y(8)}M${X(0)},${Y(4)}L${X(8)},${Y(4)}" stroke="${C.tree}" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${pins.map(([n, x, y]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="9" fill="${C.pin}"/><text x="${X(x) + (x ? 14 : -14)}" y="${Y(y) + (y ? -6 : 18)}" text-anchor="${x ? 'start' : 'end'}" fill="${C.ink}" font-size="15">${n}</text>`).join('')}
    <g font-size="14"><line x1="16" x2="40" y1="${size + 4}" y2="${size + 4}" stroke="${C.box}" stroke-width="2" stroke-dasharray="7 6"/><text x="48" y="${size + 9}" fill="${C.ink}">${t.box}</text>
    <line x1="16" x2="40" y1="${size + 28}" y2="${size + 28}" stroke="${C.tree}" stroke-width="5"/><text x="48" y="${size + 33}" fill="${C.ink}">${t.tree}</text></g></svg>`;
}

const pct = v => `${Math.round(v * 100)}%`;
const at = (S, n) => S.accuracy.find(r => r.pins === n);
const rk = (S, kind, n) => S.ranking[kind].find(r => r.pins === n);

/** Numbers the text needs, computed from the data so nothing is typed by hand. */
export function steinerFacts(S) {
  const big = S.ranking.small.filter(r => r.pins >= 4);
  const range = (rows, key) => [Math.min(...rows.map(r => r[key])), Math.max(...rows.map(r => r[key]))];
  const gap = S.accuracy.filter(r => r.pins >= 4).map(r => Math.abs(r.risa - r.rsmtOverHpwl.mean) / r.rsmtOverHpwl.mean);
  return {
    nets: S.accuracy.reduce((a, r) => a + r.nets, 0), perDegree: S.accuracy[0].nets, span: S.span, step: S.smallStep,
    moves: S.ranking.small[0].moves, exact4: pct(at(S, 4).hpwlExact),
    m4: at(S, 4).rsmtOverHpwl.mean, m10: at(S, 10).rsmtOverHpwl.mean, p90_10: at(S, 10).rsmtOverHpwl.p90, max10: at(S, 10).rsmtOverHpwl.max,
    risaGap: pct(Math.max(...gap)),
    same: range(big, 'sameDirection').map(pct), opposite: range(big, 'oppositeDirection').map(pct),
    flatShare: [Math.min(...big.map(r => r.hpwlFlat / r.moves)), Math.max(...big.map(r => r.hpwlFlat / r.moves))].map(pct),
    flatMoved: range(big, 'hpwlFlatButRsmtChanged').map(pct),
    farOpposite: range(S.ranking.anywhere.filter(r => r.pins >= 4), 'oppositeDirection').map(pct),
    rmst: [Math.min(...S.accuracy.filter(r => r.pins >= 3).map(r => r.rmstOverRsmt.mean)), Math.max(...S.accuracy.map(r => r.rmstOverRsmt.mean))],
    teacher: S.teacher,
  };
}

export function steinerHtml(S, T, lang) {
  const F = steinerFacts(S), s = T.steiner;
  const tr = r => {
    const a = r.rsmtOverHpwl, k = rk(S, 'small', r.pins);
    return `<tr><td>${r.pins}</td><td>${pct(r.hpwlExact)}</td><td>${a.mean.toFixed(3)}</td><td>${a.p10.toFixed(2)}–${a.p90.toFixed(2)}</td><td>${r.risa.toFixed(3)}</td><td>${k.sameDirection === null ? '–' : pct(k.sameDirection)}</td><td>${pct(k.hpwlFlat / k.moves)}</td><td>${k.hpwlFlatButRsmtChanged === null ? '–' : pct(k.hpwlFlatButRsmtChanged)}</td></tr>`;
  };
  return `<p>${s.intro}</p><p>${s.setup(F)}</p>
    <div class="steiner-figs"><figure>${squareFigure({lang})}<figcaption>${s.squareCap(F)}</figcaption></figure>
    <figure>${ratioChart(S, {lang})}<figcaption>${s.chartCap(F)}</figcaption></figure></div>
    <h4>${s.findTitle}</h4><ol>${s.findings(F).map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="table-wrap"><table class="contrib steiner-table"><thead><tr>${s.th.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${S.accuracy.map(tr).join('')}</tbody></table></div>
    <p class="small muted">${s.tableNote(F)}</p>
    <p class="callout">${s.takeaway}</p>
    <p class="small muted">${s.caveat}</p>`;
}

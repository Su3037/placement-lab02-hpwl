// Slide deck renderer: each slide is HTML with a figure drawn by the shared Board() from the fixtures.
import {prepareFixtures, makeState} from './domain.js';
import {Board, escapeText as E} from './board.js';
import {TEXT} from './content.js';
import {ratioChart} from './steiner.js';
import {steinerFrames, drawSteiner} from './steiner-walk.js';

export function slideFigure(fixtures, spec, lang) {
  const fx = fixtures[spec.fixture];
  const st = makeState(fx, spec.placement, {mode: spec.mode ?? 'free', footprint: Boolean(spec.footprint), selectedNet: spec.selectedNet ?? null});
  const view = {...st, showBoxes: spec.showBoxes ?? 'selected', visibleNets: spec.visibleNets, highlights: spec.highlights ?? {}, showMode: Boolean(spec.showMode)};
  return Board(view, {width: 680, height: 640, lang, id: `slide-fig-${spec.fixture}-${spec.placement}`});
}

export function renderDeck(root, {fixtures, slides, lang, steiner}) {
  const n = slides.length;
  root.innerHTML = slides.map((s, i) => {
    const t = s[lang];
    const fig = s.fig ? `<div class="s-fig">${slideFigure(fixtures, s.fig, lang)}</div>` : s.steiner ? `<div class="s-fig">${ratioChart(steiner, {lang, dark: true})}</div>` : s.algo ? `<div class="s-fig">${drawSteiner(steinerFrames().frames.find(f => f.id === s.algo), {lang, width: 640, height: 640})}</div>` : s.code ? `<pre class="s-code">${E(TEXT[lang].pseudo)}</pre>` : '';
    return `<section class="slide ${i === 0 ? 'title-slide' : ''}" data-i="${i + 1}"><h1>${E(t.title)}</h1><div class="s-body"><ul>${t.bullets.map(b => `<li>${E(b)}</li>`).join('')}</ul>${fig}</div>
      <footer><span>Placement Lab 02 · ${lang === 'zh' ? '半周长线长 HPWL' : 'Half-perimeter wirelength'}</span><span class="pn">p${i + 1}/${n}</span></footer></section>`;
  }).join('');
}

export async function boot() {
  const lang = new URLSearchParams(location.search).get('lang') === 'en' ? 'en' : 'zh';
  document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
  const [fx, deck, steiner] = await Promise.all(['data/fixtures.json', 'data/slides.json', 'data/steiner.json'].map(p => fetch(p).then(r => r.json())));
  renderDeck(document.getElementById('deck'), {fixtures: prepareFixtures(fx), slides: deck.slides, lang, steiner});
  await document.fonts.ready;
  window.deck = deck; window.slidesReady = true;
}

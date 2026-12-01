// Interactive step-through for lesson part 03.6: frames from steiner-walk.js, drawn with drawSteiner().
import {steinerFrames, drawSteiner, PSEUDO} from './steiner-walk.js';
import {escapeText as E} from './board.js';

export function stepperHtml(T, lang) {
  const s = T.algo.stepper, P = PSEUDO[lang];
  const code = (k, title) => `<div class="algo-code" data-code="${k}"><h5>${E(title)}</h5><ol class="algo-pc">${P[k].map(l => `<li><code>${E(l)}</code></li>`).join('')}</ol></div>`;
  return `<div class="algo-walk" data-k="algo-walk"><div class="algo-bar"><button type="button" class="btn small" data-a="first" aria-label="${E(s.first)}">⏮</button><button type="button" class="btn small" data-a="prev">${E(s.prev)}</button>
    <span class="algo-count" aria-live="polite"></span><button type="button" class="btn small primary" data-a="next">${E(s.next)}</button><button type="button" class="btn small" data-a="play">${E(s.play)}</button></div>
    <div class="algo-grid"><div class="algo-fig"></div><div class="algo-side"><p class="algo-text" aria-live="polite"></p>${code('prim', s.primCode)}${code('steiner', s.steinerCode)}</div></div></div>`;
}

export function wireStepper(root, T, lang) {
  if (!root) return null;
  const {frames} = steinerFrames();
  const s = T.algo.stepper;
  let i = 0, timer = null;
  const $ = q => root.querySelector(q);
  const draw = () => {
    const f = frames[i];
    $('.algo-fig').innerHTML = drawSteiner(f, {lang});
    $('.algo-text').textContent = f[lang];
    $('.algo-count').textContent = s.count(i + 1, frames.length);
    root.querySelectorAll('.algo-code').forEach(el => {
      const on = el.dataset.code === f.algo;
      el.classList.toggle('on', on);
      el.querySelectorAll('li').forEach((li, k) => li.classList.toggle('hl', on && f.lines.includes(k)));
    });
    $('[data-a="first"]').disabled = $('[data-a="prev"]').disabled = i === 0;
    $('[data-a="next"]').disabled = i === frames.length - 1;
  };
  const stop = () => { clearInterval(timer); timer = null; $('[data-a="play"]').textContent = s.play; };
  root.addEventListener('click', e => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a !== 'play') stop();
    if (a === 'first') i = 0;
    if (a === 'prev') i = Math.max(0, i - 1);
    if (a === 'next') i = Math.min(frames.length - 1, i + 1);
    if (a === 'play') {
      if (timer) { stop(); return; }
      if (i === frames.length - 1) i = 0;
      $('[data-a="play"]').textContent = s.pause;
      timer = setInterval(() => { if (i >= frames.length - 1) stop(); else { i += 1; draw(); } }, 4000);
    }
    draw();
  });
  draw();
  return {frames, go: k => { i = Math.max(0, Math.min(frames.length - 1, k)); draw(); }, index: () => i};
}

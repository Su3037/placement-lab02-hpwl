// Writes content/films/algo.json (the 算法 film) from the walkthrough frames in site/js/steiner-walk.js, so the film,
// the lesson stepper (03.6) and slide 12 tell the same story with the same numbers. Run before build-films.mjs.
import {writeFileSync, readFileSync} from 'node:fs';
import {steinerFrames} from '../site/js/steiner-walk.js';

const {frames, hpwl, rmst, steiner} = steinerFrames();
const TITLE = {
  net: ['一个线网，要多长的线', 'One net: how much wire?'], hanan: ['Hanan 网格：分叉点的候选', 'The Hanan grid: where branches can be'],
  rmst: ['只连引脚：生成树', 'Pins only: the spanning tree'], stop: ['没有增益了：停止', 'No gain left: stop'], done: ['三个数并排', 'Three numbers side by side'],
};
const title = f => TITLE[f.id] ?? (f.id.startsWith('prim') ? [`Prim 第 ${f.id.slice(4)} 步`, `Prim, step ${f.id.slice(4)}`]
  : f.id.startsWith('gain') ? [`1-Steiner 第 ${f.id.slice(4)} 轮：算增益`, `1-Steiner round ${f.id.slice(4)}: gains`]
  : [`加入斯坦纳点 s${f.id.slice(3)}`, `Add Steiner point s${f.id.slice(3)}`]);
const chapter = f => (f.id === 'net' || f.id === 'hanan' ? '01' : f.algo === 'prim' ? '02' : f.algo === 'steiner' ? '03' : '04');

// Split a frame's text into caption lines: zh at "。", en at ". "; if the counts differ, keep pairs by merging.
function lines(f) {
  const zh = f.zh.split(/(?<=。)/).map(s => s.trim()).filter(Boolean);
  const en = f.en.split(/(?<=\.)\s+(?=[A-Z0-9“(])/).map(s => s.trim()).filter(Boolean);
  if (zh.length === en.length) return zh.map((z, i) => ({zh: z, en: en[i]}));
  return [{zh: f.zh, en: f.en}];
}

const cues = [{id: 'g00', chapter: '01', layout: 'board', scene: 'steiner_walk', frame: 0, title: {zh: '算法：怎样连出一棵短树', en: 'The algorithm: building a short tree'},
  lines: [{zh: 'HPWL 只画一个盒子。真正把引脚连起来，最短要多长？', en: 'HPWL only draws a box. How short can a wiring that really joins the pins be?', hold: 3}, {zh: '这一片一步一步做：Hanan 网格、Prim 生成树、迭代 1-Steiner。', en: 'Step by step: the Hanan grid, Prim’s spanning tree, iterated 1-Steiner.', hold: 3}]}];
frames.forEach((f, k) => cues.push({id: `g${String(k + 1).padStart(2, '0')}`, chapter: chapter(f), layout: 'board', scene: 'steiner_walk', frame: k,
  title: {zh: title(f)[0], en: title(f)[1]}, lines: lines(f).map(l => ({...l, hold: 2.5}))}));
cues.push({id: 'g99', chapter: '04', layout: 'board', scene: 'steiner_walk', frame: frames.length - 1, title: {zh: '小结', en: 'Summary'},
  lines: [{zh: `HPWL ${hpwl} 是下限，便宜到可以算上百万次；斯坦纳树 ${steiner} 才是最短的连线；生成树 ${rmst} 不许中途分叉。`, en: `HPWL ${hpwl} is a lower bound, cheap enough to compute millions of times; the Steiner tree ${steiner} is the shortest wiring; the spanning tree ${rmst} may not branch in between.`, hold: 4},
    {zh: '在网页的 03.6 节可以逐步重看这个过程。', en: 'Step through it again in part 03.6 of the lesson page.', hold: 3}]});
const film = {id: 'algo', kind: 'reading', title: {zh: '算法 · 怎样连出一棵短树', en: 'Algorithm · Building a short tree'},
  chapters: {'01': {zh: '一 · Hanan 网格', en: 'I · The Hanan grid'}, '02': {zh: '二 · Prim 生成树', en: 'II · Prim’s spanning tree'}, '03': {zh: '三 · 迭代 1-Steiner', en: 'III · Iterated 1-Steiner'}, '04': {zh: '四 · 结果', en: 'IV · The result'}},
  cues};
const out = JSON.stringify(film, null, 1) + '\n';
const path = new URL('../content/films/algo.json', import.meta.url);
if (process.argv.includes('--check')) {
  if (readFileSync(path, 'utf8') !== out) { console.error('content/films/algo.json is out of date: run node scripts/make-algo-film.mjs'); process.exit(1); }
} else writeFileSync(path, out);
console.log(`algo: ${cues.length} cues, ${cues.reduce((a, c) => a + c.lines.length, 0)} lines`);

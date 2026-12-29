// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import fs from 'node:fs'; import path from 'node:path';
import { SCENES, COLORS, front } from './scenes.mjs';
const dir = path.resolve(process.argv[2]), here = path.dirname(new URL(import.meta.url).pathname);
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
const E = read('edit.json'), W = read('transcript.json'), { duration } = read('clip.json');
const fail = m => { console.error('edit.json: ' + m); process.exit(1); };
const word = i => W[i] ?? fail(`word ${i} does not exist (0-${W.length - 1})`);
const total = Math.round(duration * 30);
const frame = t => Math.min(Math.max(Math.round(t * 30), 0), total);
const sec = fr => Math.floor(fr / 30 * 1e4 + 1e-6) / 1e4;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = t => t.replace(/[.,]+$/, '');

const scenes = (E.scenes?.length ? E.scenes : fail('"scenes" is required')).map((s, n) => {
  if (!SCENES[s.scene]) fail(`scene ${n}: "scene" must be one of ${Object.keys(SCENES).join(', ')}`);
  const lines = (s.lines?.length ? s.lines : fail(`scene ${n} needs "lines"`)).map(l => {
    const [a, z] = l.words ?? fail(`scene ${n}: every line needs "words": [first, last]`);
    word(a); word(z);
    const at = l.at ?? 'bottom';
    if (!['top', 'bottom'].includes(at)) fail(`scene ${n}: "at" must be top or bottom`);
    if (at === 'top' && !l.tiles) fail(`scene ${n}: only tiles can be at the top`);
    return { a, z, at, tiles: !!l.tiles, words: W.slice(a, z + 1) };
  }).sort((x, y) => x.a - y.a);
  return { n, scene: s.scene, lines };
}).sort((x, y) => x.lines[0].a - y.lines[0].a);
scenes.forEach((s, i) => { s.s = i ? word(s.lines[0].a).start : 0; });
scenes.forEach((s, i) => { s.e = scenes[i + 1]?.s ?? duration; if (!(frame(s.e) > frame(s.s))) fail(`scene ${s.n} has no time on screen`); });

// the speaker is moved down so the top of the head sits at 28% of the height, leaving room for tiles
const headTop = E.framing?.headTop ?? 0.2, drop = Math.max(0, Math.round((0.28 - headTop) * 1920));
const TILE = [COLORS.red, COLORS.orange, COLORS.blue, COLORS.green, COLORS.pink, COLORS.purple];
const js = [], layers = [], pops = [], text = [];
const clip = (id, cls, s, e, z, inner) => `<div id="${id}" class="clip ${cls}" data-layout-allow-occlusion data-layout-allow-overflow data-start="${sec(frame(s))}" data-duration="${sec(frame(e) - frame(s))}" data-track-index="${z}" style="z-index:${z}">${inner}</div>`;
const svg = body => `<svg class="art full" viewBox="0 0 1080 1920" data-layout-ignore>${body}</svg>`;

// letter tiles: rows of whole words, tile size set by the longest row
function tiles(id, line) {
  const words = line.words.map(w => [...clean(w.text)]);
  const longest = Math.max(...words.map(w => w.length));
  const pack = size => words.reduce((rows, w) => {
    const width = w.length * (size + 7), row = rows.at(-1);
    if (row && row.width + 52 + width <= 1000) { row.width += 52 + width; row.words.push(w); } else rows.push({ width, words: [w] });
    return rows;
  }, []);
  let size = Math.floor(Math.min(132, 1000 / longest - 7)), rows = pack(size);
  while (rows.length > 2 && size > 60) rows = pack(--size);
  let k = 0;
  const html = rows.map(r => `<div class="row">${r.words.map(w => `<div class="word">${w.map(c => { const i = k++; return `<b id="${id}c${i}" data-layout-allow-overlap data-layout-allow-occlusion style="width:${size}px;height:${Math.round(size * 1.18)}px;font-size:${Math.round(size * 0.72)}px;background:${TILE[i % 6]};rotate:${(i * 37) % 11 - 5}deg">${esc(c)}</b>`; }).join('')}</div>`).join('')}</div>`).join('');
  return { html, count: k, height: rows.length * (Math.round(size * 1.18) + 14) };
}

for (const sc of scenes) {
  const S = SCENES[sc.scene], id = 's' + sc.n;
  layers.push(clip(id + 'bg', 'full', sc.s, sc.e, 1, `<div class="full" style="background:${S.bg}"></div><div id="${id}art" class="full">${svg(S.back)}</div>`));
  layers.push(clip(id + 'fg', 'full', sc.s, sc.e, 7, svg(front(sc.scene))));
  js.push(`tl.fromTo("#${id}art",{y:70},{y:0,duration:0.45,ease:"back.out(1.6)",immediateRender:false},${sec(frame(sc.s))});`);
  let y = 1220, labels = 0, inner = '';
  const stack = sc.lines.filter(l => l.at === 'bottom').length;
  sc.lines.forEach((l, j) => {
    const lid = `${id}l${j}`, at = frame(word(l.a).start);
    pops.push(at / 30);
    if (l.tiles) {
      const t = tiles(lid, l);
      const top = l.at === 'top' ? Math.round(330 - t.height / 2) : y;
      if (l.at === 'bottom') y += t.height + 12;
      inner += `<div class="tiles" style="top:${top}px">${t.html}</div>`;
      for (let i = 0; i < t.count; i++) js.push(`tl.fromTo("#${lid}c${i}",{x:-260,y:-380,opacity:0},{x:0,y:0,opacity:1,duration:0.28,ease:"back.out(1.3)",immediateRender:true},${sec(at + i)});`);
    } else {
      // several labels in one scene are staggered left and right
      const shift = stack > 1 && labels < 3 ? [-90, 90, -60][labels] : 0;
      inner += `<div class="label" style="top:${y}px"><div id="${lid}" style="background:${S.label};position:relative;left:${shift}px;rotate:${labels % 2 ? 1.5 : -1.5}deg">${l.words.map((w, i) => `<i id="${lid}w${i}" data-layout-allow-occlusion>${esc(w.text)}</i>`).join('')}</div></div>`;
      y += l.words.map(w => w.text).join(' ').length > 22 ? 236 : 148;
      labels++;
      js.push(`tl.fromTo("#${lid}",{y:90,opacity:0},{y:0,opacity:1,duration:0.22,ease:"back.out(1.7)",immediateRender:true},${sec(at)});`);
      l.words.forEach((w, i) => js.push(`tl.fromTo("#${lid}w${i}",{opacity:0},{opacity:1,duration:0.12,immediateRender:true},${sec(frame(w.start))});`));
    }
  });
  if (y > 1700) fail(`scene ${sc.n}: too many bottom lines, split the scene`);
  layers.push(clip(id + 'tx', 'full', sc.s, sc.e, 10, inner));
  text.push({ s: sc.s, e: sc.e, component: sc.scene, shown: sc.lines.map(l => l.words.map(w => w.text).join(' ')).join(' / '), still: Math.max(sc.s, sc.e - 0.35) });
}

// torn paper sheet that covers the frame as the scene changes
const teeth = (y, up) => Array.from({ length: 19 }, (_, i) => `${i * 60}px ${y + (i % 2 ? 0 : up) + (i * 13) % 17}px`);
const torn = inset => `polygon(${[...teeth(inset, 46), ...teeth(2340 - inset, 30).reverse()].join(',')})`;
const WIPE = [COLORS.green, COLORS.pink, COLORS.orange, COLORS.red, COLORS.blue];
const swishes = scenes.slice(1).map((sc, i) => {
  const from = frame(sc.s) - 8;
  layers.push(clip('w' + i, 'full', from / 30, (from + 16) / 30, 20, `<div id="w${i}p" class="wipe"><div style="background:var(--cream);clip-path:${torn(0)}"></div><div style="background:${WIPE[i % WIPE.length]};clip-path:${torn(16)}"></div></div>`));
  js.push(`tl.fromTo("#w${i}p",{y:1920},{y:-2400,duration:${sec(16)},ease:"none",immediateRender:false},${sec(from)});`);
  return from / 30;
});

const cut = { file: `assets/cut_0_${total}.webm`, s: 0, e: total / 30 };
const audio = (id, src, s, len, track, volume) => `<audio id="${id}" class="clip" src="${src}" data-start="${sec(frame(s))}" data-duration="${Math.min(len, duration - s).toFixed(4)}" data-track-index="${track}" data-volume="${volume}"></audio>`;
const popTimes = pops.sort((a, b) => a - b).reduce((o, t) => (!o.length || t - o.at(-1) >= 0.2 ? [...o, t] : o), []);
fs.writeFileSync(path.join(dir, 'beats.json'), JSON.stringify({ duration, behind: [cut], text }, null, 1));
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${fs.readFileSync(path.join(here, 'craft.css'), 'utf8')}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1080" data-height="1920">
${layers.join('\n')}
<video id="speaker" class="clip full" src="${cut.file}" muted playsinline data-start="0" data-duration="${duration}" data-media-start="0" data-track-index="5" style="z-index:5;top:${drop}px"></video>
<div id="grain" class="clip full" data-layout-ignore data-start="0" data-duration="${duration}" data-track-index="25" style="z-index:25"></div>
${audio('voice', 'assets/input.mp4', 0, duration, 29, 1)}
${swishes.map((t, i) => audio('swish' + i, 'assets/swish.wav', t, 0.5, 30 + i, 0.55)).join('\n')}
${popTimes.map((t, i) => audio('pop' + i, 'assets/pop.wav', t, 0.08, 60 + i, 0.35)).join('\n')}
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
${js.join('\n')}
window.__timelines.main = tl;
</script></body></html>
`);
console.log(`built ${path.relative(process.cwd(), path.join(dir, 'index.html'))}: ${scenes.length} scenes, ${popTimes.length} pops`);

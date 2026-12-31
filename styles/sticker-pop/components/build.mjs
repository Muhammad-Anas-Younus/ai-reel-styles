// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import path from 'node:path';
import { open, fail, esc } from '../../../core/kit.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const k = open(process.argv[2]);
const LIMIT = { burst: 6, square: 2, tag: 10 };

k.beats().forEach((b, i) => {
  const id = 'b' + b.n, length = b.words.map(w => w.text).join(' ').length;
  if (length > 24) fail(`beat ${b.n} is ${length} characters, the limit is 24: split it`);
  k.clip(id, b.s, b.e, 10, `<div class="cap">${b.words.map((w, x) => `<i id="${id}w${x}"${(b.hot ?? []).includes(b.a + x) ? ' class="hot"' : ''} data-layout-allow-occlusion>${esc(w.text.replace(/[.,]+$/, ''))}</i>`).join('')}</div>`);
  b.words.forEach((w, x) => {
    k.js.push(`tl.fromTo("#${id}w${x}",{opacity:0,scale:1.7,rotation:${x % 2 ? 7 : -7}},{opacity:1,scale:1,rotation:${x % 2 ? 2 : -2},duration:0.22,ease:"back.out(2.2)",immediateRender:true},${k.at(w.start)});`);
  });
  // punch in on every other beat
  const zoom = b.zoom ?? i % 2 === 1;
  k.js.push(`tl.fromTo("#push",{scale:${zoom ? 1.22 : 1.08}},{scale:${zoom ? 1.14 : 1},duration:0.25,ease:"power3.out",immediateRender:${i === 0}},${k.at(b.s)});`);
  k.text.push({ s: b.s, e: b.e, component: (b.stickers ?? []).map(s => `${s.shape} sticker`).join(', ') || 'caption', shown: [b.words.map(w => w.text).join(' ').toUpperCase(), ...(b.stickers ?? []).map(s => `[${s.text}]`)].join(' '), still: Math.max(b.s, b.e - 0.1) });
});

// stickers live on their own tracks, so one can stay across beats
const stickers = k.beats().flatMap(b => (b.stickers ?? []).map(s => ({ ...s, e: s.until === undefined ? b.e : k.word(s.until).end, s: k.word(s.word ?? b.a).start })))
  .sort((a, b) => a.s - b.s);
stickers.forEach((s, i) => {
  if (!LIMIT[s.shape]) fail(`sticker "shape" must be one of ${Object.keys(LIMIT).join(', ')}`);
  const length = [...(s.text ?? fail('every sticker needs "text"'))].length;
  if (length > LIMIT[s.shape]) fail(`${s.shape} sticker "${s.text}" is longer than ${LIMIT[s.shape]} characters`);
  const next = stickers.slice(i + 1).find(x => x.shape === s.shape);
  const e = Math.min(k.duration, Math.max(s.e, s.s + 0.6), next?.s ?? Infinity);
  const id = 'st' + i, size = s.shape === 'burst' ? `style="font-size:${Math.min(120, Math.floor(520 / length))}px"` : '';
  k.clip(id + 'c', s.s, e, 12 + Object.keys(LIMIT).indexOf(s.shape), `<div id="${id}" class="st ${s.shape}" ${size} data-layout-allow-overlap data-layout-allow-occlusion>${esc(s.text)}</div>`);
  k.js.push(`tl.fromTo("#${id}",{scale:0,rotation:-40},{scale:1,rotation:-8,duration:0.35,ease:"back.out(2.4)",immediateRender:true},${k.at(s.s)});`);
  const wobbles = Math.floor((e - s.s - 0.35) / 0.4);
  if (wobbles > 0) k.js.push(`tl.fromTo("#${id}",{y:0,rotation:-8},{y:-26,rotation:4,duration:0.4,ease:"sine.inOut",yoyo:true,repeat:${wobbles - 1},immediateRender:false},${k.at(s.s + 0.35)});`);
  k.sound('pop.wav', s.s, 0.08, 0.5);
});
k.write(here, 'sticker-pop.css');

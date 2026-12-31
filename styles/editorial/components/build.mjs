// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2]), here = path.dirname(new URL(import.meta.url).pathname);
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
const E = read('edit.json'), W = read('transcript.json'), { duration } = read('clip.json');
const fail = m => { console.error('edit.json: ' + m); process.exit(1); };
const word = i => W[i] ?? fail(`word ${i} does not exist (0-${W.length - 1})`);
const total = Math.round(duration * 30);
const frame = t => Math.min(Math.max(Math.round(t * 30), 0), total);
const sec = fr => Math.floor(fr / 30 * 1e4 + 1e-6) / 1e4;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ink = E.ink ?? 'light';
if (!['light', 'dark'].includes(ink)) fail('"ink" must be light or dark');

const beats = (E.beats?.length ? E.beats : fail('"beats" is required')).map((b, n) => {
  const [a, z] = b.words ?? fail(`beat ${n} needs "words": [first, last]`);
  word(a); word(z);
  const words = W.slice(a, z + 1), length = words.map(w => w.text).join(' ').length;
  if (length > (b.card ? 28 : 40)) fail(`beat ${n} is too long for ${b.card ? 'a card' : 'a caption'} (${length} characters): split it`);
  return { ...b, n, a, z, words, s: word(a).start };
}).sort((x, y) => x.a - y.a);
beats.forEach((b, i) => { b.e = beats[i + 1]?.s ?? duration; if (!(frame(b.e) > frame(b.s))) fail(`beat ${b.n} has no time on screen`); });

// a section starts at the first beat and wherever a beat brings a new kicker
const sections = beats.filter((b, i) => i === 0 || b.kicker);
if (!sections[0].kicker && !E.kicker) fail('"kicker" is required: the small header, 2-3 words');
sections.forEach((s, i) => { s.from = i ? s.s : 0; });
sections.forEach((s, i) => { s.to = sections[i + 1]?.from ?? duration; });

const js = [], layers = [], text = [];
const clip = (id, cls, s, e, z, inner, style = '') => `<div id="${id}" class="clip ${cls}" data-layout-allow-occlusion data-start="${sec(frame(s))}" data-duration="${sec(frame(e) - frame(s))}" data-track-index="${z}" style="z-index:${z};${style}">${inner}</div>`;
const spans = (id, b) => b.words.map((w, i) => `<i id="${id}w${i}"${(b.em ?? []).includes(b.a + i) ? ' class="em"' : ''} data-layout-allow-occlusion>${esc(w.text)}</i>`).join('');
const reveal = (id, b) => b.words.forEach((w, i) => js.push(`tl.fromTo("#${id}w${i}",{opacity:0,y:18},{opacity:1,y:0,duration:0.3,ease:"power2.out",immediateRender:true},${sec(frame(w.start))});`));

sections.forEach((s, i) => {
  const from = frame(s.from), len = sec(frame(s.to) - from);
  // slow push in; every other section starts tighter, like a second camera
  const base = i % 2 ? 1.1 : 1;
  js.push(`tl.fromTo("#push",{scale:${base}},{scale:${base + 0.1},duration:${len},ease:"none",immediateRender:${i === 0}},${sec(from)});`);
  const id = 'h' + i;
  layers.push(clip(id, 'full', s.from, s.to, 10, `<div class="kicker">${esc(s.kicker ?? E.kicker)}</div><div class="folio">${String(i + 1).padStart(2, '0')}</div><div id="${id}r" class="rule" data-layout-ignore></div>`));
  js.push(`tl.fromTo("#${id}r",{scaleX:0},{scaleX:1,duration:${Math.min(1.1, len)},ease:"power3.out",immediateRender:true},${sec(from)});`);
});

for (const b of beats) {
  const id = 'b' + b.n;
  if (b.card) {
    layers.push(clip(id, 'full sheet', b.s, b.e, 20, `<div id="${id}in" class="full"><div class="quote">${spans(id, b)}</div></div>`));
    js.push(`tl.fromTo("#${id}in",{scale:1},{scale:1.04,duration:${sec(frame(b.e) - frame(b.s))},ease:"none",immediateRender:false},${sec(frame(b.s))});`);
  } else layers.push(clip(id, 'full', b.s, b.e, 12, `<div class="caption">${spans(id, b)}</div>`));
  reveal(id, b);
  text.push({ s: b.s, e: b.e, component: b.card ? 'quote card' : 'caption', shown: b.words.map((w, i) => (b.em ?? []).includes(b.a + i) ? `*${w.text}*` : w.text).join(' '), still: Math.max(b.s, b.e - 0.08) });
}

fs.writeFileSync(path.join(dir, 'beats.json'), JSON.stringify({ duration, text }, null, 1));
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${fs.readFileSync(path.join(here, 'editorial.css'), 'utf8')}</style></head><body>
<div id="root" class="${ink}" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1080" data-height="1920">
<div id="push" class="full" style="transform-origin:${esc(E.framing?.zoomOrigin ?? '50% 35%').replace(/"/g, '')};z-index:1">
<video id="a-roll" class="clip full" src="assets/input.mp4" playsinline data-has-audio="true" data-start="0" data-duration="${duration}" data-media-start="0" data-track-index="0"></video>
</div>
<div id="scrim" class="clip full scrim" data-layout-ignore data-start="0" data-duration="${duration}" data-track-index="2" style="z-index:2"></div>
${layers.join('\n')}
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
${js.join('\n')}
window.__timelines.main = tl;
</script></body></html>
`);
console.log(`built ${path.relative(process.cwd(), path.join(dir, 'index.html'))}: ${beats.length} beats, ${sections.length} sections`);

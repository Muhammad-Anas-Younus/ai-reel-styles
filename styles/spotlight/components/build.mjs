// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import path from 'node:path';
import { open, fail, esc } from '../../../core/kit.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const k = open(process.argv[2]);
const beats = k.beats();

// the light is centred on the face, given as fractions of the frame
const [fx, fy] = k.E.framing?.face ?? [0.5, 0.33];
k.clip('light', 0, k.duration, 2, `<div id="beam" style="--x:${Math.round(540 + fx * 1080)}px;--y:${Math.round(960 + fy * 1920)}px"></div>`, 'light');
k.clip('grain', 0, k.duration, 3, '', 'grain');
for (let t = 0, i = 0; t < k.duration; t += 0.1, i++) k.js.push(`tl.set("#grain",{y:${[0, 4, 2][i % 3]}},${k.at(t)});`);
// the light sways, the picture creeps closer, and the film starts in the dark
const sway = Math.ceil(k.duration / 2.5);
k.js.push(`tl.fromTo("#beam",{x:-60},{x:60,duration:${(k.duration / sway).toFixed(4)},ease:"sine.inOut",yoyo:true,repeat:${sway - 1}},0);`);
k.js.push(`tl.fromTo("#push",{scale:1},{scale:1.14,duration:${k.duration},ease:"none"},0);`);
k.clip('lights', 0, Math.min(1, k.duration), 30, '', 'dark');
k.js.push(`tl.fromTo("#lights",{opacity:1},{opacity:0,duration:0.9,ease:"power2.in"},0);`);
k.sound('thud.wav', 0, 0.9, 0.55);

for (const b of beats) {
  const id = 'b' + b.n, length = b.words.map(w => w.text).join(' ').length;
  if (length > (b.blackout ? 24 : 40)) fail(`beat ${b.n} is ${length} characters, the limit is ${b.blackout ? 24 : 40}: split it`);
  const spans = b.words.map((w, x) => `<i id="${id}w${x}" data-layout-allow-occlusion>${esc(w.text)}</i>`).join(' ');
  k.clip(id, b.s, b.e, b.blackout ? 20 : 10, b.blackout ? `<div>${spans}</div>` : `<div class="cap">${spans}</div>`, b.blackout ? 'black' : '');
  b.words.forEach((w, x) => k.js.push(`tl.fromTo("#${id}w${x}",{opacity:0},{opacity:1,duration:0.35,ease:"sine.out",immediateRender:true},${k.at(w.start)});`));
  if (b.blackout) k.sound('thud.wav', b.s, 0.9, 0.55);
  k.text.push({ s: b.s, e: b.e, component: b.blackout ? 'blackout' : 'caption', shown: b.words.map(w => w.text).join(' ').toUpperCase(), still: Math.max(b.s, b.e - 0.08) });
}
k.write(here, 'spotlight.css');

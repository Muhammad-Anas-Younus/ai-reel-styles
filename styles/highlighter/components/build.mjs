// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import path from 'node:path';
import { open, fail, esc } from '../../../core/kit.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const k = open(process.argv[2]);

k.beats().forEach((b, i) => {
  const id = 'b' + b.n;
  if (!b.lines?.length || b.lines.length > 3) fail(`beat ${b.n} needs 1-3 "lines"`);
  const lines = b.lines.map((l, j) => {
    const r = k.span(l.words, `beat ${b.n} line ${j}`), length = r.words.map(w => w.text).join(' ').length;
    if (length > 20) fail(`beat ${b.n}: line "${r.words.map(w => w.text).join(' ')}" is ${length} characters, the limit is 20`);
    return { ...r, mark: !!l.mark };
  });
  k.clip(id, b.s, b.e, 10, `<div class="stack">${lines.map((l, j) => `<div id="${id}l${j}" class="line">${l.words.map((w, x) => `<i id="${id}l${j}w${x}" data-layout-allow-occlusion>${esc(w.text)}</i>`).join('')}</div>`).join('')}</div>`);
  lines.forEach((l, j) => {
    const lid = `${id}l${j}`, s = k.word(l.a).start;
    k.js.push(`tl.fromTo("#${lid}",{opacity:0,y:40},{opacity:1,y:0,duration:0.18,ease:"back.out(1.8)",immediateRender:true},${k.at(s)});`);
    l.words.forEach((w, x) => k.js.push(`tl.fromTo("#${lid}w${x}",{opacity:0},{opacity:1,duration:0.1,immediateRender:true},${k.at(w.start)});`));
    if (l.mark) {
      // the pen follows the voice across the line
      const end = Math.max(s + 0.25, Math.min(l.words.at(-1).end, s + 0.45));
      k.js.push(`tl.fromTo("#${lid}",{backgroundSize:"0% 100%, auto"},{backgroundSize:"100% 100%, auto",duration:${(end - s).toFixed(3)},ease:"power1.inOut",immediateRender:false},${k.at(s)});`);
      k.sound('marker.wav', s, 0.28, 0.3);
    }
  });
  // every other beat cuts in closer; "zoom" overrides
  const zoom = b.zoom ?? i % 2 === 1;
  k.js.push(`tl.set("#push",{scale:${zoom ? 1.12 : 1}},${k.at(b.s)});`);
  k.text.push({ s: b.s, e: b.e, component: zoom ? 'lines, closer' : 'lines', shown: lines.map(l => { const t = l.words.map(w => w.text).join(' '); return l.mark ? `**${t}**` : t; }).join(' / '), still: Math.max(b.s, b.e - 0.08) });
});
k.write(here, 'highlighter.css');

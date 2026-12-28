// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import fs from 'node:fs'; import path from 'node:path';
const dir = path.resolve(process.argv[2]), here = path.dirname(new URL(import.meta.url).pathname);
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
const E = read('edit.json'), W = read('transcript.json'), { duration } = read('clip.json');
const fail = m => { console.error('edit.json: ' + m); process.exit(1); };
const word = i => W[i] ?? fail(`word ${i} does not exist (0-${W.length - 1})`);
const frame = t => Math.min(Math.round(t * 30), Math.round(duration * 30));
const sec = fr => Math.floor(fr / 30 * 1e4 + 1e-6) / 1e4;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = t => t.replace(/[.,]+$/, '');
const endOf = i => {
  if (i === W.length - 1) return duration;
  const next = W[i + 1].start;
  return next - word(i).end > 1 ? word(i).end + 0.4 : next;
};

const phrases = (E.phrases?.length ? E.phrases : fail('"phrases" is required')).map((p, n) => {
  const [a, z] = p.words ?? fail(`phrase ${n} needs "words": [first, last]`);
  word(a); word(z); if (p.until !== undefined) word(p.until);
  const at = p.at ?? 'top';
  if (!['top', 'bottom'].includes(at)) fail(`phrase ${n}: "at" must be top or bottom`);
  return { n, a, z, at, key: p.key ?? true, s: word(a).start, e: endOf(p.until ?? z) };
}).sort((x, y) => x.s - y.s);
// two phrases never share a position
phrases.forEach((p, i) => { const next = phrases.slice(i + 1).find(q => q.at === p.at); if (next) p.e = Math.min(p.e, next.s); });

const framing = E.framing ?? {}, Y = { top: (framing.topY ?? 0.2) * 1920, bottom: (framing.bottomY ?? 0.79) * 1920 };
const behindText = [], frontText = [], js = [], text = [], behind = [], hits = [];
const div = (id, s, e, z, cls, style, inner) =>
  `<div id="${id}" class="clip line ${cls}" data-track-kind="captions" data-layout-allow-occlusion data-start="${sec(frame(s))}" data-duration="${sec(frame(e) - frame(s))}" data-track-index="${z}" style="z-index:${z};${style}">${inner}</div>`;

for (const p of phrases) {
  if (!(frame(p.e) > frame(p.s))) fail(`phrase ${p.n} has no time on screen`);
  const words = W.slice(p.a, p.z + 1), key = p.key ? clean(words.pop().text) : null, y = Math.round(Y[p.at]);
  const id = 'p' + p.n, keyAt = key && Math.max(p.s, word(p.z).start - 0.05);
  if (key) hits.push({ t: keyAt, kind: 'burst' });
  if (words.length) {
    frontText.push(div(id + 'l', p.s, p.e, p.at === 'top' ? 20 : 22, 'lead', `top:${y - 35}px`,
      words.map((w, i) => `<i id="${id}w${i}" data-layout-allow-occlusion>${esc(w.text)}</i>`).join('')));
    words.forEach(w => hits.push({ t: w.start, kind: 'tick' }));
    words.forEach((w, i) => js.push(`tl.fromTo("#${id}w${i}",{opacity:0},{opacity:1,duration:0.12,immediateRender:true},${sec(frame(w.start))});`));
  }
  if (key) {
    const isTop = p.at === 'top';
    (isTop ? behindText : frontText).push(div(id + 'k', keyAt, p.e, isTop ? 5 : 21, `key${isTop ? '' : ' outline'}`, `top:${y - 210}px`,
      `<span id="${id}t" style="filter:url(#${id}blur)" data-layout-allow-occlusion data-layout-allow-overflow>${esc(key)}</span>`));
    js.push(`{const size=fit(${JSON.stringify(key)});document.getElementById("${id}t").style.fontSize=size+"px";${words.length ? `document.getElementById("${id}l").style.top=(${y}-size*0.44-50)+"px";` : ''}}`);
    js.push(`tl.fromTo("#${id}t",{x:-180,opacity:0},{x:0,opacity:1,duration:0.22,ease:"power3.out",immediateRender:false},${sec(frame(keyAt))});tl.fromTo("#${id}blur feGaussianBlur",{attr:{stdDeviation:"55 0"}},{attr:{stdDeviation:"0 0"},duration:0.22,ease:"power2.out",immediateRender:false},${sec(frame(keyAt))});`);
    if (isTop) behind.push([frame(keyAt), frame(p.e)]);
  }
  text.push({ s: p.s, e: p.e, component: `${p.at}${key ? ', key word' : ''}`, shown: [words.map(w => w.text).join(' '), key?.toUpperCase()].filter(Boolean).join(' / '), still: Math.min(p.e - 0.05, (keyAt ?? word(p.z).start) + 0.3) });
}

// join stretches that touch, so the speaker is cut out once
const ranges = behind.sort((a, b) => a[0] - b[0]).reduce((out, [s, e]) => {
  const last = out.at(-1);
  if (last && s <= last[1] + 6) last[1] = Math.max(last[1], e); else out.push([s, e]);
  return out;
}, []).map(([s, e]) => ({ file: `assets/cut_${s}_${e}.webm`, s: s / 30, e: e / 30 }));

// horizontal blur transitions, centred on the start of the given words
const cuts = (E.cuts ?? []).map(i => frame(word(i).start));
cuts.forEach(c => {
  const from = Math.max(0, c - 4);
  hits.push({ t: c / 30, kind: 'run' });
  js.push(`tl.set("#world",{filter:"url(#cutblur)"},${sec(from)});tl.fromTo("#cutblur feGaussianBlur",{attr:{stdDeviation:"0 0"}},{attr:{stdDeviation:"70 0"},duration:${sec(c - from)},ease:"power2.in",immediateRender:false},${sec(from)});tl.fromTo("#cutblur feGaussianBlur",{attr:{stdDeviation:"70 0"}},{attr:{stdDeviation:"0 0"},duration:${sec(4)},ease:"power2.out",immediateRender:false},${sec(c)});tl.set("#world",{filter:"none"},${sec(c + 4)});`);
});
(E.punchIns ?? []).forEach(p => {
  const [a, z] = p.words ?? fail('punchIn needs "words"');
  js.push(`tl.fromTo("#stage",{scale:1},{scale:1.1,duration:0.2,ease:"power3.out",immediateRender:false},${sec(frame(word(a).start))});tl.set("#stage",{scale:1},${sec(frame(endOf(z)))});`);
});
// The gear sound is one recording of separate ticks, sliced into three lengths.
// from/len are seconds in the file; lead is how early it starts before the moment it marks.
const SOUND = {
  run: { from: 0.06, len: 0.57, lead: 0.28, volume: 0.8 },   // opening and cuts, about 8 ticks
  burst: { from: 0.79, len: 0.21, lead: 0, volume: 0.8 },    // key word arriving, 3 ticks
  tick: { from: 1.945, len: 0.13, lead: 0, volume: 0.55 },   // small word arriving, 1 tick
};
hits.push({ t: 0, kind: 'run' });
// longer sounds win; anything that would overlap one already placed is dropped
const sfx = Object.keys(SOUND).flatMap(kind => hits.filter(h => h.kind === kind).sort((a, b) => a.t - b.t))
  .reduce((out, h) => {
    const k = SOUND[h.kind], s = Math.max(0, h.t - k.lead), e = Math.min(duration, s + k.len);
    return e > s && !out.some(o => s < o.e && o.s < e) ? [...out, { ...k, s, e }] : out;
  }, []).sort((a, b) => a.s - b.s);

const video = (id, src, s, len, media, z, extra) => `<video id="${id}" class="clip full" src="${src}" playsinline data-start="${sec(s)}" data-duration="${sec(len)}" data-media-start="${media}" data-track-index="${z}" style="z-index:${z}" ${extra}></video>`;
const blur = (id, outline) => `<filter id="${id}" x="-30%" width="160%">${outline ? '<feMorphology in="SourceAlpha" operator="erode" radius="3" result="inner"/><feComposite in="SourceGraphic" in2="inner" operator="out"/>' : ''}<feGaussianBlur stdDeviation="0 0"/></filter>`;
const total = Math.round(duration * 30);
fs.writeFileSync(path.join(dir, 'beats.json'), JSON.stringify({ duration, behind: ranges, text }, null, 1));
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${fs.readFileSync(path.join(here, 'lime.css'), 'utf8')}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1080" data-height="1920">
<svg width="0" height="0" style="position:absolute">${blur('cutblur')}${phrases.map(p => blur(`p${p.n}blur`, p.at === 'bottom')).join('')}</svg>
<div id="world" class="full">
<div id="stage" class="full" style="z-index:1">
${video('a-roll', 'assets/input.mp4', 0, total, 0, 1, 'data-has-audio="true"')}
${behindText.join('\n')}
${ranges.map((r, i) => video('cut' + i, r.file, Math.round(r.s * 30), Math.round((r.e - r.s) * 30), 0, 10, 'muted')).join('\n')}
</div>
${frontText.join('\n')}
</div>
${sfx.map((x, i) => `<audio id="sfx${i}" class="clip" src="assets/gear.wav" data-start="${sec(frame(x.s))}" data-duration="${(x.e - x.s).toFixed(4)}" data-media-start="${x.from}" data-track-index="${30 + i}" data-volume="${x.volume}"></audio>`).join('\n')}
</div>
<script>
window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
const fit=t=>window.__hyperframes.fitTextFontSize(t,{fontFamily:"Inter",fontWeight:800,maxWidth:820,baseFontSize:320,minFontSize:90}).fontSize;
gsap.set("#stage",{transformOrigin:"${framing.zoomOrigin ?? '50% 40%'}"});
tl.fromTo("#stage",{scale:1.25},{scale:1,duration:0.4,ease:"power3.out",immediateRender:false},0);
${js.join('\n')}
window.__timelines["main"]=tl;
</script></body></html>`);

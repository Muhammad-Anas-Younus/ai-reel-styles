// Shared plumbing for a style's build.mjs: reads the work folder, parses beats and writes the page.
import fs from 'node:fs'; import path from 'node:path';

export const fail = m => { console.error('edit.json: ' + m); process.exit(1); };
export const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function open(workDir) {
  const dir = path.resolve(workDir);
  const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
  const E = read('edit.json'), W = read('transcript.json'), { duration } = read('clip.json');
  const total = Math.round(duration * 30);
  const frame = t => Math.min(Math.max(Math.round(t * 30), 0), total);
  const sec = fr => Math.floor(fr / 30 * 1e4 + 1e-6) / 1e4;
  const at = t => sec(frame(t));
  const word = i => W[i] ?? fail(`word ${i} does not exist (0-${W.length - 1})`);
  const span = (r, what) => {
    const [a, z] = r ?? fail(`${what} needs "words": [first, last]`);
    word(a); word(z);
    return { a, z, words: W.slice(a, z + 1) };
  };
  // each beat lasts until the next one starts
  const beats = () => {
    const list = (E.beats?.length ? E.beats : fail('"beats" is required')).map((b, n) => {
      const r = span(b.words ?? (b.lines && [b.lines[0]?.words?.[0], b.lines.at(-1)?.words?.[1]]), `beat ${n}`);
      return { ...b, ...r, n, s: word(r.a).start };
    }).sort((x, y) => x.a - y.a);
    list.forEach((b, i) => { b.e = list[i + 1]?.s ?? duration; if (!(frame(b.e) > frame(b.s))) fail(`beat ${b.n} has no time on screen`); });
    return list;
  };

  const js = [], layers = [], sounds = [], text = [];
  // a timed layer; layers on one track must not overlap
  const clip = (id, s, e, track, inner, cls = '', style = '') =>
    layers.push(`<div id="${id}" class="clip full ${cls}" data-layout-allow-occlusion data-layout-allow-overflow data-start="${at(s)}" data-duration="${sec(frame(e) - frame(s))}" data-track-index="${track}" style="z-index:${track};${style}">${inner}</div>`);
  const sound = (file, t, len, volume) => sounds.push({ file, t: Math.max(0, t), len, volume });

  function write(here, cssFile, { underVideo = '', videoStyle = '' } = {}) {
    // drop a sound that would overlap the previous one of the same file
    const last = {};
    const audio = sounds.sort((a, b) => a.t - b.t).filter(x => {
      const ok = x.t >= (last[x.file] ?? -1) && x.t < duration - 0.05;
      if (ok) last[x.file] = x.t + x.len;
      return ok;
    }).map((x, i) => `<audio id="sfx${i}" class="clip" src="assets/${x.file}" data-start="${at(x.t)}" data-duration="${Math.min(x.len, duration - at(x.t)).toFixed(4)}" data-track-index="${40 + i}" data-volume="${x.volume}"></audio>`);
    fs.writeFileSync(path.join(dir, 'beats.json'), JSON.stringify({ duration, text }, null, 1));
    fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{width:1080px;height:1920px;overflow:hidden;background:#000}
#root{position:relative;width:1080px;height:1920px;overflow:hidden}
.full{position:absolute;left:0;top:0;width:1080px;height:1920px}
video.full{object-fit:cover}
${fs.readFileSync(path.join(here, cssFile), 'utf8')}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${duration}" data-width="1080" data-height="1920">
${underVideo}
<div id="push" class="full" style="z-index:1;transform-origin:${esc(E.framing?.zoomOrigin ?? '50% 35%')};${videoStyle}">
<video id="a-roll" class="clip full" src="assets/input.mp4" playsinline data-has-audio="true" data-start="0" data-duration="${duration}" data-media-start="0" data-track-index="0"></video>
</div>
${layers.join('\n')}
${audio.join('\n')}
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
${js.join('\n')}
window.__timelines.main = tl;
</script></body></html>
`);
    console.log(`built ${path.relative(process.cwd(), path.join(dir, 'index.html'))}: ${text.length} beats`);
  }
  return { E, W, duration, frame, sec, at, word, span, beats, clip, sound, js, text, write };
}

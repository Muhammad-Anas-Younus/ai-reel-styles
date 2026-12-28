// usage: node build.mjs <work-dir>   (reads edit.json + transcript.json, writes index.html and beats.json)
import fs from 'node:fs'; import path from 'node:path';
import * as C from './components.mjs';
import { expand } from './expand.mjs';
const dir = path.resolve(process.argv[2]), here = path.dirname(new URL(import.meta.url).pathname);
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
const B = expand(read('edit.json'), read('transcript.json'), read('clip.json').duration);
fs.writeFileSync(path.join(dir, 'beats.json'), JSON.stringify(B, null, 1));
const parts = B.items.map(([type, o]) => C[type](o));
const n = t => +C.f(t).toFixed(4), d = (s, e) => +(C.f(e) - C.f(s)).toFixed(4);
const vid = (id, src, s, e, z, extra) => `<video id="${id}" class="clip full" src="${src}" playsinline data-start="${n(s)}" data-duration="${d(s, e)}" data-media-start="${n(s)}" data-track-index="${z}" style="z-index:${z}" ${extra}></video>`;
const zoom = B.zoom.map(z => z.to
  ? `tl.fromTo("#stage",{scale:${z.from}},{scale:${z.to},duration:${d(z.s, z.e)},ease:"none",immediateRender:false},${n(z.s)});tl.set("#stage",{scale:1},${n(z.e)});`
  : `tl.fromTo("#stage",{scale:1},{scale:${z.punch},duration:0.2,ease:"power3.out",immediateRender:false},${n(z.s)});tl.set("#stage",{scale:1},${n(z.e)});`).join('\n');
fs.writeFileSync(path.join(dir, 'index.html'), `<!doctype html>
<html lang="en" data-resolution="portrait"><head><meta charset="UTF-8"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
${fs.readFileSync(path.join(here, 'signal.css'), 'utf8')}${B.css}</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${B.duration}" data-width="1080" data-height="1920">
<div id="stage" class="full" style="z-index:1">
${vid('a-roll', 'assets/input.mp4', 0, B.duration, 1, 'data-has-audio="true"')}
${B.bw.map(([s, e], i) => vid('bw' + i, 'assets/input_bw.mp4', s, e, 2 + i, 'muted')).join('\n')}
</div>
${parts.map(p => p.html).join('\n')}
${B.sfx.map((t, i) => `<audio id="sfx${i}" class="clip" src="assets/impact.mp3" data-start="${n(t)}" data-duration="${d(t, t + 1.2)}" data-track-index="${30 + i}" data-volume="0.35"></audio>`).join("\n")}
</div>
<script>
window.__timelines=window.__timelines||{};
const tl=gsap.timeline({paused:true});
gsap.set("#stage",{transformOrigin:"${B.origin}"});
const fit=(id,text)=>{const r=window.__hyperframes.fitTextFontSize(text,{fontFamily:"Poppins",fontWeight:900,maxWidth:920,baseFontSize:380,minFontSize:80});document.getElementById(id).style.fontSize=r.fontSize+"px";};
${zoom}
${parts.map(p => p.js).filter(Boolean).join('\n')}
window.__timelines["main"]=tl;
</script></body></html>`);

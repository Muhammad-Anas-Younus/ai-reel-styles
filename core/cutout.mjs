// usage: node core/cutout.mjs <work-dir>   (after build; cuts the speaker out only where beats.json needs it)
import fs from 'node:fs'; import path from 'node:path';
import { run, hf } from './hf.mjs';
const dir = path.resolve(process.argv[2]);
const todo = (JSON.parse(fs.readFileSync(path.join(dir, 'beats.json'))).behind ?? []).filter(r => !fs.existsSync(path.join(dir, r.file)));
// a style can give the cutout a sticker edge; it is baked into the file, which is far faster than drawing it per frame
const { style } = JSON.parse(fs.readFileSync(path.join(dir, 'clip.json')));
const styleJson = path.join(path.dirname(new URL(import.meta.url).pathname), '../styles', style, 'style.json');
const { outline } = fs.existsSync(styleJson) ? JSON.parse(fs.readFileSync(styleJson)) : {};
// (the model also leaves things like a microphone partly see-through, so the alpha is firmed up first)
const sticker = (from, to) => run('ffmpeg', ['-v', 'error', '-y', '-c:v', 'libvpx-vp9', '-i', from, '-filter_complex',
  `[0:v]format=yuva420p,split[c1][c2];[c2]alphaextract,lut=y='clip((val-40)*2.4,0,255)'[hard];[c1][hard]alphamerge,split[a][b];[a]alphaextract,${Array(outline.width).fill('dilation').join(',')}[mask];color=c=${outline.color}:s=1080x1920:r=30,format=rgba[c];[c][mask]alphamerge[edge];[edge][b]overlay=format=auto:shortest=1,format=yuva420p`,
  '-c:v', 'libvpx-vp9', '-b:v', '5M', '-deadline', 'good', '-cpu-used', '4', '-row-mt', '1', '-auto-alt-ref', '0', '-g', '30', to]);
const seconds = todo.reduce((n, r) => n + r.e - r.s, 0);
console.log(`Cutout: ${todo.length} stretches, ${seconds.toFixed(1)} s of footage, roughly ${Math.ceil(seconds / 2)} min on a laptop CPU.`);
for (const r of todo) {
  const part = path.join(dir, 'assets', 'part.mp4'), out = path.join(dir, r.file), partial = out.replace(/\.webm$/, '.part.webm');
  run('ffmpeg', ['-v', 'error', '-y', '-ss', r.s.toFixed(4), '-i', path.join(dir, 'assets/input.mp4'), '-frames:v', String(Math.round((r.e - r.s) * 30)), '-an', '-q:v', '2', '-c:v', 'mpeg4', part]);
  hf(['remove-background', part, '-o', partial, '--quality', 'best']);
  if (outline) { sticker(partial, out); fs.rmSync(partial); } else fs.renameSync(partial, out);
  fs.rmSync(part);
}

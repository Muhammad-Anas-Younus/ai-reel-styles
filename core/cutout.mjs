// usage: node core/cutout.mjs <work-dir>   (after build; cuts the speaker out only where beats.json needs it)
import fs from 'node:fs'; import path from 'node:path';
import { run, hf } from './hf.mjs';
const dir = path.resolve(process.argv[2]);
const todo = (JSON.parse(fs.readFileSync(path.join(dir, 'beats.json'))).behind ?? []).filter(r => !fs.existsSync(path.join(dir, r.file)));
const seconds = todo.reduce((n, r) => n + r.e - r.s, 0);
console.log(`Cutout: ${todo.length} stretches, ${seconds.toFixed(1)} s of footage, roughly ${Math.ceil(seconds / 2)} min on a laptop CPU.`);
for (const r of todo) {
  const part = path.join(dir, 'assets', 'part.mp4'), out = path.join(dir, r.file), partial = out.replace(/\.webm$/, '.part.webm');
  run('ffmpeg', ['-v', 'error', '-y', '-ss', r.s.toFixed(4), '-i', path.join(dir, 'assets/input.mp4'), '-frames:v', String(Math.round((r.e - r.s) * 30)), '-an', '-q:v', '2', '-c:v', 'mpeg4', part]);
  hf(['remove-background', part, '-o', partial, '--quality', 'best']);
  fs.renameSync(partial, out);
  fs.rmSync(part);
}

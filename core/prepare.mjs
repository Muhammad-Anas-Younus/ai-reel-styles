// usage: node core/prepare.mjs <style> <clip> <work-dir> [--speed 1.2] [--zoom 1.02] [--anchor center|top|bottom] [--transcript words.json]
import fs from 'node:fs'; import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { parseArgs } from 'node:util';
import { run, hf, die } from './hf.mjs';

const { values: o, positionals: [style, clip, out] } = parseArgs({ allowPositionals: true, options: {
  speed: { type: 'string' }, zoom: { type: 'string', default: '1' }, anchor: { type: 'string', default: 'center' }, transcript: { type: 'string' } } });
if (!out) die('usage: node core/prepare.mjs <style> <clip> <work-dir>');
const styleDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../styles', style);
if (!fs.existsSync(styleDir)) die(`no such style: ${style}`);
if (!fs.existsSync(clip)) die(`no such clip: ${clip}`);
const style_ = path.join(styleDir, 'style.json');
const cfg = fs.existsSync(style_) ? JSON.parse(fs.readFileSync(style_)) : {};
const speed = Number(o.speed ?? cfg.speed ?? 1);
if (!(speed >= 0.5 && speed <= 2)) die('--speed must be between 0.5 and 2');
const zoom = Number(o.zoom), ay = { top: '0', center: '(ih-1920)/2', bottom: 'ih-1920' }[o.anchor];
if (!(zoom >= 1) || !ay) die('--zoom must be 1 or more; --anchor must be top, center or bottom');

const assets = path.join(out, 'assets'); fs.mkdirSync(assets, { recursive: true });
// cutouts of earlier footage are stale
for (const f of fs.readdirSync(assets)) if (/^cut_.*\.webm$/.test(f)) fs.rmSync(path.join(assets, f));
const even = n => 2 * Math.round(n / 2);
const main = path.join(assets, 'input.mp4');
// not every FFmpeg build has x264 (Fedora's has only OpenH264)
const x264 = execFileSync('ffmpeg', ['-hide_banner', '-encoders']).toString().includes('libx264');
const enc = [...(x264 ? ['-c:v', 'libx264', '-crf', '18'] : ['-c:v', 'libopenh264', '-b:v', '12M']), '-pix_fmt', 'yuv420p', '-g', '30'];
const look = [speed !== 1 && `setpts=PTS/${speed}`,
  `scale=${even(1080 * zoom)}:${even(1920 * zoom)}:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920:(iw-1080)/2:${ay},setsar=1,fps=30`,
  cfg.grade].filter(Boolean).join(',');
run('ffmpeg', ['-v', 'error', '-y', '-i', clip, '-vf', look, ...(speed !== 1 ? ['-af', `atempo=${speed}`] : []),
  ...enc, '-c:a', 'aac', '-b:a', '192k', main]);
if (cfg.bw) run('ffmpeg', ['-v', 'error', '-y', '-i', main, '-vf', 'hue=s=0,eq=contrast=1.1', ...enc, '-an', path.join(assets, 'input_bw.mp4')]);
fs.cpSync(path.join(styleDir, 'assets'), assets, { recursive: true });

const words = path.join(out, 'transcript.json');
if (o.transcript) fs.copyFileSync(o.transcript, words);
else hf(['transcribe', path.resolve(main), '--dir', path.resolve(out)]);

const duration = +execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', main]).toString().trim();
const name = path.basename(path.resolve(out));
const json = (f, v) => fs.writeFileSync(path.join(out, f), JSON.stringify(v, null, 1));
json('clip.json', { style, duration: Math.floor(duration * 30 + 1e-6) / 30 });
json('meta.json', { id: name, name });
json('package.json', { name: 'clip', private: true });
json('hyperframes.json', { paths: { assets: 'assets' } });

const list = JSON.parse(fs.readFileSync(words));
console.log('\nWords (use these numbers in edit.json):');
list.forEach((w, i) => console.log(`${String(i).padStart(3)}  ${w.start.toFixed(2).padStart(6)}  ${w.text}`));

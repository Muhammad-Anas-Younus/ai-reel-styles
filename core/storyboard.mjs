// usage: node core/storyboard.mjs <work-dir>   (after build; writes storyboard.md and storyboard.png)
import fs from 'node:fs'; import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { run, hf, chromePath } from './hf.mjs';
const dir = path.resolve(process.argv[2]);
const read = f => JSON.parse(fs.readFileSync(path.join(dir, f)));
const beats = read('beats.json').text.sort((a, b) => a.s - b.s || a.e - b.e);
const words = read('transcript.json');
const said = b => words.filter(w => w.start >= b.s - 0.05 && w.start < b.e - 0.05).map(w => w.text).join(' ');
fs.writeFileSync(path.join(dir, 'storyboard.md'), ['| Beat | Start | End | Spoken words | Component | On-screen text |', '|---|---|---|---|---|---|',
  ...beats.map((b, i) => `| ${i + 1} | ${b.s.toFixed(2)} | ${b.e.toFixed(2)} | ${said(b)} | ${b.component} | ${b.shown} |`)].join('\n') + '\n');
// one still per beat, two for the hook
const shots = beats.flatMap((b, i) => (b.still ? [b.still] : (i === 0 ? [0.25, 0.85] : [0.6]).map(k => b.s + (b.e - b.s) * k)).map(t => ({ n: i + 1, t: +t.toFixed(2) })));
const stills = path.join(dir, 'stills'); fs.rmSync(stills, { recursive: true, force: true });
hf(['snapshot', dir, '--at', shots.map(s => s.t).join(','), '--no-end', '--output', stills]);
const files = fs.readdirSync(stills).filter(f => /^frame-.*\.png$/.test(f)).sort();
if (files.length !== shots.length) throw new Error(`expected ${shots.length} stills, got ${files.length}`);
// label the stills and screenshot the grid with Chrome (not every FFmpeg build can draw text)
const cols = 5, rows = Math.ceil(files.length / cols);
const board = path.join(stills, 'board.html');
fs.writeFileSync(board, `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#111;color:#fff;font:24px sans-serif;display:grid;grid-template-columns:repeat(${cols},368px)}
figure{margin:0;height:688px;padding:0 4px}figcaption{height:44px;line-height:44px}img{display:block;width:360px;height:640px}</style>
${files.map((f, i) => `<figure><figcaption>Beat ${shots[i].n} &nbsp;${shots[i].t}s</figcaption><img src="${f}"></figure>`).join('')}`);
run(chromePath(), ['--headless', '--no-sandbox', '--hide-scrollbars', `--window-size=${cols * 368},${rows * 688}`,
  `--screenshot=${path.join(dir, 'storyboard.png')}`, pathToFileURL(board).href], { stdio: 'ignore' });

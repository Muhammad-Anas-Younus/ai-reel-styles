// Shared helpers. The HyperFrames version is pinned here so an update cannot change a style.
import { execFileSync } from 'node:child_process';
export const HF = 'hyperframes@0.10.80';
export const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });
export const hf = (args, opts) => run('npx', ['--yes', HF, ...args], opts);
export const die = msg => { console.error(msg); process.exit(1); };
export const chromePath = () => execFileSync('npx', ['--yes', HF, 'browser', 'path']).toString().trim().split('\n').pop();

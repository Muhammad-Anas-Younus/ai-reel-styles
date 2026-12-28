// usage: node core/setup.mjs   (checks tools and downloads the pinned HyperFrames)
import { run, hf, die, chromePath } from './hf.mjs';
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 19)) die(`Node 22.19+ is needed, found ${process.versions.node}`);
for (const [tool, flag] of [['ffmpeg', '-version'], ['ffprobe', '-version'], ['unzip', '-v']]) {
  try { run(tool, [flag], { stdio: 'ignore' }); } catch { die(`${tool} is not installed (see SETUP.md)`); }
}
hf(['browser', 'ensure']);
// a downloaded Chrome can still be unable to start, e.g. missing system libraries on Linux
const chrome = chromePath();
try { run(chrome, ['--version']); } catch { die('Chrome cannot start: install the system libraries listed in SETUP.md'); }
// speech model for transcription (about 900 MB, once). Without it HyperFrames has to compile Whisper.
hf(['models', 'install', 'parakeet']);
hf(['doctor']);

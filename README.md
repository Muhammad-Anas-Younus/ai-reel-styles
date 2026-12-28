# Reel styles

Video editing styles for coding agents. Pick a style, paste its prompt into your agent, give it a talking-head clip, and it edits the clip in that style.

## Styles

| Style | What it looks like |
| --- | --- |
| [Signal](styles/signal/STYLE.md) | Black-and-white hook with one huge red word at a time, then colour with small captions, punch-ins and simple list or name cards |

## Use a style

You need a coding agent that can run commands on your computer, such as Claude Code or Codex. A normal chat window will not work.

Paste this into your agent:

```
Set up the "Signal" video editing style for me.
Clone <REPO_URL> into a new folder, then follow styles/signal/SETUP.md.
When setup is done, ask me for my clip.
```

What happens next:

1. The agent installs what is missing. You may have to approve commands or run a `sudo` command yourself.
2. You give it your clip.
3. It shows you a storyboard. Ask for changes by beat number, or say "approved".
4. It renders a draft, then the final 1080x1920 video.

Editing runs on your computer. The first setup downloads about 1.5 GB and needs about 3 GB of free disk.

## Requirements

Node.js 22.19+, FFmpeg, Git and `unzip`. See [SETUP.md](styles/signal/SETUP.md) for the exact commands.

The scripts have been tested on Linux (Fedora and Ubuntu 24.04). macOS and Windows (through WSL2) are untested.

## How it works

The look lives in code and the judgement lives in instructions. The agent writes one small file, `edit.json`, that says which spoken words get which component. The scripts turn it into a video with [HyperFrames](https://github.com/heygen-com/hyperframes).

```
core/                 shared by all styles: setup, prepare, storyboard, workflow
styles/signal/
  SETUP.md            what to install
  STYLE.md            when to use each component, and the edit.json format
  components/         how each component looks
  assets/             sounds
```

To change the colours, edit the top of [signal.css](styles/signal/components/signal.css).

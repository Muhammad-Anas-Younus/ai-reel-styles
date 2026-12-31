# Reel styles

Video editing styles for coding agents. Pick a style, paste its prompt into your agent, give it a talking-head clip, and it edits the clip in that style.

## Styles

| Style                            | What it looks like                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| [Signal](styles/signal/STYLE.md) | Black-and-white hook with one huge red word at a time, then colour with small captions, punch-ins and simple list or name cards |
| [Lime](styles/lime/STYLE.md)     | Darker grade at 1.2x, one huge lime word per phrase behind your head or outlined below, blur transitions and gear clicks        |
| [Craft](styles/craft/STYLE.md)   | Paper collage: you as a cut-out sticker on changing paper scenes, letter tiles, stitched captions and torn-paper wipes          |
| [Editorial](styles/editorial/STYLE.md) | Quiet serif captions under a small section header, a slow push, a soft warm grade and a paper quote card                        |
| [Highlighter](styles/highlighter/STYLE.md) | Clean and bright: captions on white strips, key lines swiped in yellow marker, hard cuts between two framings                   |
| [Sticker Pop](styles/sticker-pop/STYLE.md) | Loud and saturated: outlined capitals that bounce in word by word, wobbling stickers with pops and punch-ins                    |
| [Spotlight](styles/spotlight/STYLE.md) | Black and white with one swaying light, film grain, spaced capitals and a blackout with a thud for the big line                 |

## Use a style

You need a coding agent that can run commands on your computer, such as Claude Code or Codex. A normal chat window will not work.

Paste the prompt for your style into your agent.

**Signal**

```
Set up the "Signal" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/signal/SETUP.md.
When setup is done, ask me for my clip.
```

**Lime**

```
Set up the "Lime" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/lime/SETUP.md.
When setup is done, ask me for my clip.
```

**Craft**

```
Set up the "Craft" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/craft/SETUP.md.
When setup is done, ask me for my clip.
```

**Editorial**

```
Set up the "Editorial" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/editorial/SETUP.md.
When setup is done, ask me for my clip.
```

**Highlighter**

```
Set up the "Highlighter" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/highlighter/SETUP.md.
When setup is done, ask me for my clip.
```

**Sticker Pop**

```
Set up the "Sticker Pop" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/sticker-pop/SETUP.md.
When setup is done, ask me for my clip.
```

**Spotlight**

```
Set up the "Spotlight" video editing style for me.
Clone https://github.com/Muhammad-Anas-Younus/ai-reel-styles.git into a new folder, then follow styles/spotlight/SETUP.md.
When setup is done, ask me for my clip.
```

What happens next:

1. The agent installs what is missing. You may have to approve commands or run a `sudo` command yourself.
2. You give it your clip.
3. It shows you a storyboard. Ask for changes by beat number, or say "approved".
4. It renders a draft, then the final 1080x1920 video.

Editing runs on your computer. The first setup downloads about 1.5 GB and needs about 3 GB of free disk (4 GB for Lime and Craft).

Lime cuts you out of the background so words can sit behind your head. This is slow without a supported GPU: a 60 s clip can take 20-30 minutes on a laptop. It works best on medium and wide shots.

Craft cuts you out of every frame: about 15 minutes for a 30 s clip on a laptop. It works best with one speaker in a steady medium shot.

## Requirements

Node.js 22.19+, FFmpeg, Git and `unzip`. See your style's `SETUP.md` for the exact commands.

The scripts have been tested on Linux (Fedora and Ubuntu 24.04). macOS and Windows (through WSL2) are untested.

## How it works

The look lives in code and the judgement lives in instructions. The agent writes one small file, `edit.json`, that says which spoken words get which component. The scripts turn it into a video with [HyperFrames](https://github.com/heygen-com/hyperframes).

```
core/                 shared by all styles: setup, prepare, cutout, storyboard, build helpers, workflow
styles/<name>/
  SETUP.md            what to install
  STYLE.md            when to use each component, and the edit.json format
  style.json          speed, colour grade and whether a cutout is needed
  components/         how each component looks
  assets/             sounds
```

To change the colours, edit the top of [signal.css](styles/signal/components/signal.css) or [lime.css](styles/lime/components/lime.css). Craft's colours are in [scenes.mjs](styles/craft/components/scenes.mjs). The other styles keep theirs at the top of the CSS file in `components/`.

# Set up Craft

For the coding agent. Check what is already installed first, and tell the user what you will install before installing it. If a command needs `sudo` and you cannot run it, give it to the user to run.

## Requirements

- Node.js 22.19 or newer (Ubuntu's own `nodejs` package is too old)
- FFmpeg and FFprobe
- Git, and `unzip`
- About 4 GB of free disk, and an internet connection (setup, fonts, animation library)

macOS (Homebrew):

    brew install node ffmpeg git

Ubuntu 24.04 (for Node, use NodeSource 22.x or nvm):

    sudo apt-get update
    sudo apt-get install -y ffmpeg git unzip curl ca-certificates fontconfig libnss3 libnspr4 libatk1.0-0t64 libatk-bridge2.0-0t64 libcups2t64 libdrm2 libxkbcommon0 libatspi2.0-0t64 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 libgbm1 libpango-1.0-0 libcairo2 libasound2t64

Windows: use WSL2 with Ubuntu and follow the Ubuntu steps. Native Windows is not supported.

Other Linux: install the same tools and Chrome's system libraries with the local package manager.

## Then

1. From the repo root, run `node core/setup.mjs`. It downloads HyperFrames, a headless Chrome and a speech model (about 1.5 GB, once). Fix whatever it reports and run it again.
2. Read `core/WORKFLOW.md` and `styles/craft/STYLE.md`.
3. Ask the user for their clip, then follow the workflow.

Craft cuts the speaker out of every frame on the user's machine. The first cutout downloads one more model. It is slow
without a supported GPU: tell the user that a 30 s clip takes about 15 minutes on a laptop, and a 60 s clip about 30.

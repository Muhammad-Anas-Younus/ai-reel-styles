# Edit workflow

Run from the repo root. `<work>` is a new folder per clip, such as `work/my-clip`.
You write `edit.json`. Do not edit the scripts or components unless the user asks for a style change.

## 1. Prepare (no questions)

    node core/prepare.mjs <style> <clip> <work>

It makes a 1080x1920 30fps copy (centre crop), a black-and-white copy and a word-level transcript, then prints the numbered words.
Options: `--zoom 1.02` and `--anchor top|center|bottom` to trim an edge; `--transcript file.json` to reuse one.
Look at a few frames of `<work>/assets/input.mp4`: where the face is, camera cuts, burned-in text.
Correct misheard words in `<work>/transcript.json`.

## 2. Storyboard, then STOP

Write `<work>/edit.json` following `styles/<style>/STYLE.md`, then:

    node styles/<style>/components/build.mjs <work>
    npx --yes hyperframes@0.10.80 check <work>
    node core/storyboard.mjs <work>

Look at `<work>/storyboard.png` yourself and fix problems first. Then show it with `<work>/storyboard.md` and wait.
Do not render until the user says "approved".

## 3. Revise

The user asks for changes by beat number. Change only those beats in `edit.json`, rebuild, show the storyboard, wait.

## 4. Draft

    npx --yes hyperframes@0.10.80 render <work> --quality draft -o <absolute path>/<work>/draft.mp4

Ask for timing changes.

## 5. Final

After the draft is approved, render the same way with `--quality delivery` to `output.mp4`.

If rendering says the H.264 encoder is unavailable, add `--format webm` and use a `.webm` name, and tell the user why.

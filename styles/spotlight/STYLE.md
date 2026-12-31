# Spotlight

Vertical talking head, 1080x1920, 30fps. Cinematic: black and white, one light on the speaker that sways, film grain,
a slow push, widely spaced capitals that fade in with the voice, and a blackout with a low thud for the big line.
No cutout.

## Choosing the beats

- A beat is one phrase, at most 40 characters. Cover every spoken word once. Fewer, longer beats than usual: this
  style is slow and deliberate.
- `blackout: true`: the screen goes black and the line stands alone, at most 24 characters. Use it for the turn or
  the payoff, at most one per 10 s, never the first beat.
- Suits a story or a serious point better than a product pitch.

## edit.json

```json
{
 "framing": { "face": [0.5, 0.31], "zoomOrigin": "50% 31%" },
 "beats": [
  { "words": [0, 3] },
  { "words": [4, 7] },
  { "words": [8, 12], "blackout": true }
 ]
}
```

- `framing.face`: the face's centre in `assets/input.mp4`, as fractions of width and height. Look at a frame.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

The text colour and light are in `components/spotlight.css`; the font is Archivo (`assets/`, SIL Open Font License).
The black-and-white grade is in `style.json`.

## Checks before showing the storyboard

The face is lit in every beat, also after camera cuts. No caption covers the mouth.

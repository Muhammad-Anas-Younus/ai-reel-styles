# Lime

Vertical talking head, 1080x1920, 30fps. Darker, richer grade, sped up 1.2x. Small white words with one huge lime
word per phrase, behind the speaker's head at the top or outlined over the lap at the bottom. Needs the speaker cutout.

## Choosing the phrases

- Split the speech into phrases of 1-6 words. Cover every spoken word once.
- The **key** word is the last word of its phrase, so break phrases right after the word that matters. A concrete noun,
  name or strong word. Set `"key": false` when nothing deserves it.
- At most one top key word every 1.5 s. Mostly `top`; use `bottom` for the second half of a thought.
- Open with a `bottom` phrase, so the face is clear in the first frame.
- On close-ups, where head and hair are about as wide as the frame's middle, a top key word disappears behind them.
  Use `bottom` there and keep `top` for wider shots.
- `until`: keep a top phrase on screen while the bottom phrase finishes the sentence.
- **cuts**: 1-3 per 15 s, where the thought changes. **punchIns**: rare.

## edit.json

```json
{
 "framing": { "zoomOrigin": "50% 36%", "topY": 0.21, "bottomY": 0.79 },
 "phrases": [
  { "words": [0, 3], "at": "bottom" },
  { "words": [4, 7], "until": 12 },
  { "words": [8, 12], "at": "bottom" },
  { "words": [13, 15], "key": false }
 ],
 "cuts": [23],
 "punchIns": [ { "words": [16, 16] } ]
}
```

- `words` are the numbers printed by prepare. `at` defaults to `top`, `key` to `true`.
- `topY` / `bottomY`: vertical centre of the key word, as a fraction of the height. Set `topY` so the head covers
  only the lower part of the letters, and keep small text off the eyes and mouth.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

Colours are at the top of `components/lime.css`; font is Inter. Speed and grade are in `style.json`.

## Checks before showing the storyboard

Every top key word is readable with the head in front of it. Look at the cutout edges. No text over eyes or mouth.

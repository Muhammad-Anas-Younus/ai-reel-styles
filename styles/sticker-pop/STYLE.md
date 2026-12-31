# Sticker Pop

Vertical talking head, 1080x1920, 30fps. Loud and playful: saturated picture, huge outlined capitals that bounce in
word by word, wobbling stickers with a pop sound and quick punch-ins. No cutout.

## Choosing the beats

- A beat is 1-4 words, at most 24 characters. Cover every spoken word once.
- `hot`: word numbers shown in yellow, at most one per beat.
- Stickers: one every 2-4 s on the moment that deserves a reaction. Shapes: `burst` (round yellow, up to 6
  characters), `square` (blue, a symbol or 2 characters such as `★`, `?!`, `#1`), `tag` (red label, up to 10).
  Sticker words are reactions ("WOW", "NEW!"), never claims or numbers the speaker did not say.
- `zoom`: beats alternate by themselves; set `true` or `false` to override.

## edit.json

```json
{
 "framing": { "zoomOrigin": "50% 35%" },
 "beats": [
  { "words": [0, 3], "hot": [3], "stickers": [ { "shape": "square", "text": "?!", "word": 3 } ] },
  { "words": [4, 7], "stickers": [ { "shape": "burst", "text": "NEW!", "word": 7, "until": 12 } ] }
 ]
}
```

- A sticker appears at `word` (default: the beat's first) and leaves at the end of the beat, or of word `until`.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

Colours are at the top of `components/sticker-pop.css`; the font is Anton (`assets/`, SIL Open Font License).
The colour grade is in `style.json`.

## Checks before showing the storyboard

No sticker or caption covers the face, including during punch-ins.

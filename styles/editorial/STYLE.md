# Editorial

Vertical talking head, 1080x1920, 30fps. Quiet and typographic: large serif captions set left, a small header with a
thin rule that draws in, a slow push on the picture, a soft warm grade and now and then a full paper quote card.
No sound effects, no cutout.

## Choosing the beats

- A beat is one caption: 2-6 words, at most 40 characters. Break at natural pauses. Cover every spoken word once.
- `em`: the word numbers set in italic, usually one per beat (a short spoken list may italicise all).
- `kicker`: a new 2-3 word header. It starts a new section: the number goes up, the rule redraws and the push changes
  framing. One every 3-5 s, where the thought changes. Write it from what is being said; do not invent claims.
- `card: true`: the beat fills the screen on paper. For the one line worth quoting, at most 28 characters and at most
  one per 15 s. Not the opening.

## edit.json

```json
{
 "kicker": "Honest notes",
 "beats": [
  { "words": [0, 3], "em": [3] },
  { "words": [4, 7], "em": [7], "kicker": "The turn" },
  { "words": [8, 9], "em": [8], "card": true }
 ]
}
```

- `words` are the numbers printed by prepare. The top-level `kicker` heads the first section.
- `ink`: `light` (default) or `dark`. Use `dark` only when the picture is bright behind the header and captions.
- `framing.zoomOrigin`: where the push heads, such as `"50% 35%"`. Point it at the face.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

Colours are at the top of `components/editorial.css`; the serif is Instrument Serif (`assets/`, SIL Open Font
License). The colour grade is in `style.json`.

## Checks before showing the storyboard

The header rule does not cross the face. No caption covers the mouth. Text is readable against the picture.

# Highlighter

Vertical talking head, 1080x1920, 30fps. Clean and bright: each caption line sits on a white strip, and the important
ones are swiped with a yellow highlighter as they are said. Hard cuts between two framings. No cutout.

## Choosing the beats

- A beat is one thought, shown as 1-3 lines. Cover every spoken word once.
- A line is at most 20 characters. Break lines where a person would pause.
- `mark: true` on the line that carries the point: usually one per beat, never all of them.
- `zoom`: beats alternate wide and close by themselves; set `true` or `false` to override.

## edit.json

```json
{
 "framing": { "zoomOrigin": "50% 35%" },
 "beats": [
  { "lines": [ { "words": [0, 2] }, { "words": [3, 3], "mark": true } ] },
  { "lines": [ { "words": [4, 6] }, { "words": [7, 7], "mark": true } ], "zoom": true }
 ]
}
```

- `words` are the numbers printed by prepare. Lines in a beat follow each other in the speech.
- `framing.zoomOrigin`: where the close framing centres. Point it at the face.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

Colours are at the top of `components/highlighter.css`; the font is Archivo (`assets/`, SIL Open Font License).
The colour grade is in `style.json`.

## Checks before showing the storyboard

No strip covers the mouth, including in close framing. Lines read naturally.

# Signal

Vertical talking head, 1080x1920, 30fps. Loud hook, calm body. No speaker cutout.

## Choosing the beats

- **hook** (first 2-3 s, required): black and white, one huge red word at a time, slow push-in. End it on a full thought, even if that takes up to 4.5 s. A 2-frame flash to colour follows.
- **captions** (everything after the hook): 2-4 words each. At most one accent `key` word per caption, and only where it matters. Leave no spoken words uncovered, except in the hook and the callback.
- **lists / nameCards** (b-roll): at most one every 5 s, 1.5-3 s long, never in the hook. Only if it matches what is being said; otherwise none. Never invent facts for a card.
- **callback**: one black-and-white huge word on the payoff line, only if there is one.
- **punchIns**: on emphasis, at most once every 4 s.

## edit.json

Every beat takes `"words": [first, last]`, using the numbers printed by prepare. Timing follows the words.
Add `"start"` / `"end"` (seconds) only to land on a camera cut.

```json
{
 "framing": { "zoomOrigin": "55% 42%", "captionY": 0.70, "hookY": 0.776 },
 "hook": { "words": [0, 12] },
 "captions": [ { "words": [13, 14] }, { "words": [15, 16], "key": "Shopify" } ],
 "lists": [ { "words": [23, 29], "rows": [ { "text": "Products", "word": 23 } ] } ],
 "nameCards": [ { "words": [40, 45], "img": "assets/still.jpg", "top": "the", "big": "Name", "bottom": "thing" } ],
 "callback": { "words": [42, 43], "text": "growing" },
 "punchIns": [ { "words": [16, 16] } ],
 "impacts": [0, 12]
}
```

- Only `hook` is required.
- `framing`: `zoomOrigin` is the face position in the frame. `hookY` and `captionY` are the text's vertical centre as a fraction of the height; move them so text never covers eyes or mouth.
- A list holds up to 3 rows. A nameCard image is a clean 1080x900 still you cut from the clip into `<work>/assets/`.
- `impacts`: words that get the impact sound. Default: the first and last word of the hook.
- `"text"` on a caption or callback replaces the transcript wording.

## Brand (user editable)

Accent and text colours are at the top of `components/signal.css`. Fonts: Poppins Black (hook), Inter SemiBold (captions).

## Checks before showing the storyboard

No text over eyes or mouth, no clipped words, hook words match the audio.
Contrast warnings on red text are expected if the word reads clearly in the still.

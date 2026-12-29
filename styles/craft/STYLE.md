# Craft

Vertical talking head, 1080x1920, 30fps. A paper collage: the speaker is cut out with a sticker edge and placed on
paper scenes that change with the topic, with torn-paper wipes, key words in coloured letter tiles and the rest on
stitched labels. Needs the speaker cutout for the whole clip.

Works best with one seated or waist-up speaker, medium shot. The cutout takes everyone and everything attached to
them; a clip that switches camera angles or speakers will look uneven.

## Scenes

Start a new scene every 1-2 s, where the thought changes. Pick the one that fits what is being said.

| scene | looks like | use for |
| --- | --- | --- |
| `hills` | cream sky, coral and blue hills | opening, neutral |
| `shop` | striped awning and window | stores, business, selling |
| `zap` | purple with lightning bolts | problems, frustration |
| `bag` | shopping-bag handle, green | products, buying, a solution |
| `sky` | blue sky and sun | questions, ideas |
| `sea` | pale mint with waves | lists, things falling into place |
| `rain` | grey clouds and drops | stress, the hard way |
| `garden` | sun, stems and stars | growth, progress |
| `heart` | pink with a big heart | love, thanks, closing |

Do not use the same scene twice in a row.

## edit.json

```json
{
 "framing": { "headTop": 0.21 },
 "scenes": [
  { "scene": "hills", "lines": [ { "words": [0, 2] }, { "words": [3, 3], "tiles": true, "at": "top" } ] },
  { "scene": "shop", "lines": [ { "words": [4, 6] }, { "words": [7, 7], "tiles": true } ] }
 ]
}
```

- `words` are the numbers printed by prepare. Cover every spoken word once.
- A line is a stitched label, or letter tiles with `"tiles": true`. Lines appear when first spoken and stay until
  the scene ends.
- Labels hold 1-5 words. Tiles hold the one strong word of the scene, or up to 4 short words at the top.
- `at` is `bottom` (default) or `top`. Only tiles can go at the top.
- At most 3 bottom lines in a scene. Several short labels (a spoken list) stack and stagger.
- A scene starts at its first word, so `scenes` follow the speech.
- `headTop`: where the top of the head is in `assets/input.mp4`, as a fraction of the height. The speaker is moved
  down so it lands at 0.28. Look at a frame to set it.
- Fix wrong words in `transcript.json`.

## Brand (user editable)

Scene and tile colours are at the top of `components/scenes.mjs`; font is Inter. The colour grade is in `style.json`.

## Checks before showing the storyboard

Cutout edges are clean. No label or tile covers the face. Tiles read as words.

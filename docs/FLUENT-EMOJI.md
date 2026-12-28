# Fluent Emoji picture icons — credits and licence

The 3.0 picture-word activities use **209 icons from Fluent Emoji (flat style)**. They turn the small SVG pictures into a consistent, readable visual vocabulary across 233 picture entries (including the existing shape and colour glyphs). The Playroom redesign adds **26 further Fluent glyphs** in `public/icons/play/` for the big interface buttons and world-collage art (gear, speaker/mute, speaking head, arrows, play, restart, star, sparkles, home, pencil, letters and numbers); some arrow/play glyphs were stripped of their square tile and recoloured white for coloured buttons.

- Upstream project: Microsoft Fluent Emoji — <https://github.com/microsoft/fluentui-emoji> (MIT).
- npm package used for the source SVGs: `fluentui-emoji` **1.3.0** by Mohammad Abu Mattar — <https://www.npmjs.com/package/fluentui-emoji> (MIT).
- Package licence file copyright: `Copyright (c) 2022 Mohammad Abu Mattar`.
- Only the flat-style SVGs that are actually referenced by `src/data/picto.json` are copied to `art-src/fluent/`; the package and its tarball are not bundled into the web or Android app.
- Source SVGs are not altered by the app. At runtime they are shown inside our own tile, card and option layouts.
- The vocab-to-picture map is `src/data/picto.json`; the authoring/import script is `.tools/expand_vocab.py` (development helper, not included in the APK).

## MIT licence text

```
MIT License

Copyright (c) 2022 Mohammad Abu Mattar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The Fluent Emoji artwork itself is also MIT-licensed by Microsoft. This notice is informational; confirm the final third-party notices with your own release process before publishing.

## Babblebee cozy sticker style

The app does not show these files directly. `node scripts/cozy-icons.mjs` turns every SVG in `art-src/fluent` into the Babblebee picture style (warm palette, brown ink outline, cream die-cut border) and writes them to `public/icons/cozy`, which is what the app loads. Run it again after adding a picture. Interface icons, the bee mascot and the sorting scenes are drawn for Babblebee in `src/components/Icon.tsx`, `src/components/art/Bee.tsx` and `src/components/art/Scenes.tsx`.

# Playroom redesign — big pictures, big art, big shelves

This pass replaced the dense 10-card grid and small answer tiles with a modern kids-app playroom. The functional catalogue (10 categories × 10 games, 100 activities) is unchanged.

## What the reference apps do

We looked at how current early-learning apps present their worlds:

- **Kiddopia** leads with bright, characterful illustrations, large tap areas and a cheerful palette instead of line icons or text-dense lists ([The Good Play Guide](https://www.goodplayguide.com/reviews/kiddopia/), [Appxis review](https://www.appxis.com/app/kiddopia-kids-learning-games.html)).
- **Duolingo ABC** uses saturated rounded shapes, exaggerated friendly animation, a horizontal illustrated location carousel and a background palette that follows the selected world ([60fps.design onboarding](https://60fps.design/shots/duolingo-abc-onboarding?source=post_page-----16659435ca91---------------------------------------), [level picker](https://60fps.design/shots/duolingo-abc-level-picker?source=post_page-----16659435ca91---------------------------------------)).

The shared lesson: **one large illustrated world at a time**, a short horizontal shelf rather than a wall of small tiles, and picture-led cards with only a tiny amount of text.

## What changed

### Home — illustrated world shelf
- Home is now a **horizontal snap carousel** of ten big, full-height illustrated world cards (`world-card`).
- Each world has its own saturated gradient, a giant three-picture collage (Fluent Emoji art / drawn shapes), a large title and a chunky arrow button.
- A peek of the next card, coloured page dots, previous/next round buttons and touch scroll snap make the shelf discoverable. All ten worlds remain one swipe or dot away; the old 2×5 tiny category grid is gone.

### A world — big-card game shelf
- Choosing a world opens a **horizontally paged shelf** of **huge game cards**: four cards per page (2 × 2) on phones, three pages per world. The final page shows two even taller cards.
- Cards are filled with large art (Fluent pictures or the original illustrated scenes), a short title, star rating and a play button. The age chip and small-tile grid clutter were removed.
- The game shelf has its own large back button, world title/count, stars and pager arrows/dots.

### In-game — picture-first layouts
- **Picture quiz answers** are now large 2 × 2-grid cards (~170–180 px wide at phone size; up from ~105 px squares). Three answers use two big cards and one centred card; letter/number answers use equally large type. Picture fill is close to the full card.
- **Word prompts** pair a big Fluent `star-struck` listening buddy with a large round speaker button; target pictures and silhouettes also grew.
- **Count** uses one big counting panel with much larger objects and giant number buttons. **More/fewer** has two big comparison panels (prompt wrapping fixed).
- **Sort** has two/three big illustrated bins and a full-width tray with large draggable pieces; **spell** has larger picture, slots and tiles.
- **Find-it** uses a 3 × 4 board of large picture tiles instead of tiny 4 × 3 cells.
- **Memory** fills the available stage with tall cards across the full width; the back face now has a bigger star and a subtle stripe pattern.
- **Stickers** have a bigger scene, larger placed stickers and bigger tray pictures; **pop** items float larger in the same full-screen fun field.
- **Animal Voices** meet grid switched to 3 × 4 on phones for larger faces; its quiz now uses two large animal cards plus one centred card, rather than three narrow columns.
- Original custom games receive the new full-bleed category background, the new chrome, larger shell controls and typography, while keeping their own illustration style.

### Icons — bold, colourful, no thin line chrome
- Main chrome now uses **Fluent Emoji glyphs** in `public/icons/play/`: sound/mute speaker, gear, left/right arrows, play triangle, restart, speaking help, star, sparkles, home, plus category art (`pencil`, `crayon`, `input-latin-uppercase`, `input-numbers`, `keycap-*`).
- Back/go buttons use white chunky arrows on saturated coloured backgrounds.
- Thin custom line icons remain only for tiny inline marks (check marks, the brand mascot and original game art), not for primary navigation.
- The sound toggle, settings gear and Help (speaking head) are visually distinct.

### Shell polish
- The body dotted beige background is replaced by a full-page aqua → cream → pink gradient.
- Every game gets a category-coloured full-screen background with soft abstract blobs, glassy rounded icon buttons, stronger progress bar and two-line game titles (long titles such as “Odd One Out: Animals & Food” no longer get cut off).
- Fonts and type scale are larger and rounder; shadows are deeper and chunkier; buttons press down with clear feedback.
- All still height-locked: no vertical page scrolling.

## Validation

- **All 100 games** opened at **390×688, 432×768, 360×640 and 768×1024** with `0` layout problems, `0` console/page errors, root scroll height exactly equal to viewport height and no interactive controls outside the viewport. Horizontal shelf cards may intentionally sit off-screen within their scroll rail.
- **17/17 engine playthroughs** reach a 3-star finish on the redesigned UI: quiz word/initial/letter/shadow/odd/pattern, memory, sort, count, compare, spell, find, three pop variants and stickers.
- Audio regression still passes: no auto voice on opening Animal Voices, only a real animal request on tap; Sound Train exactly one target-word clip; sound toggle state; privacy link and hardware back return to the working home.
- Store screenshots were regenerated from the redesigned app at 4 device sizes (32 images) with new captions.

## Files

- `src/playroom.css` — all visual overrides, including compact/short-phone tuning and reduced motion.
- `src/components/HomeScreen.tsx` — new world shelf and paged game shelf.
- `src/components/PlayIcon.tsx` + `public/icons/play/` — bold interface glyphs.
- `src/games/QuizGame.tsx`, `CountGame.tsx` and small prompt icon updates.
- `scripts/capture-store-assets.mjs`, `scripts/compose-store-assets.mjs`, `scripts/build_store_copy.py` — updated store capture/copy flow.
- `.tools/qa-v4.mjs`, `qa-v4-interact.mjs`, `qa-v4-audio.mjs` — local QA helpers (ignored by Git).

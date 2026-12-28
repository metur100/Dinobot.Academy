# Content and UX redesign (Learn & Play 2.0)

> **3.0 update (current).** The catalogue is now **10 categories × 10 games = 100 activities**: First Words, Animals & Nature, Letters & Reading, Numbers & Counting, Shapes & Colors, Matching & Memory, Logic & Patterns, Around Us, Creative Play and Brain & Fun. Music Pals was removed. The 86 new activities run on eight reusable engines in `src/games/` with data in `src/data/expanded.ts`; the 14 original games remain. Every game fits one screen and answers the earlier “too little content / too fast to finish” feedback with 8–10+ rounds or pieces, two-board memory games and 8-sticker scenes. The 2.0 design rationale below is kept as history; where it says “four categories”, “16 games” or lists Music Pals, it is superseded by the 3.0 catalogue in the root README.

## The brief

Parents feeding back on the first Tala & Tiko build asked for: category-based navigation with no scrolling, every game fitting one screen, a settings button, an exit confirmation, much less speech, faster/natural Bosnian, no animal TTS, no maths in Balloon Pop, replacing Bašta slogova, equal-sized meaningful categories, more levels/content, drag-and-drop, bigger icon buttons and less text, a more searchable name, and a complete store package.

## 1. Category model

Four categories, **four games each**:

| Category | Why it belongs together | Games |
| --- | --- | --- |
| **Talk & Listen** | Listening, phonological awareness, vocabulary, sequencing | Animal Voices · Echo Pals · Sound Train · Story Steps |
| **Look & Think** | Visual attention, matching, memory, puzzles, patterns | Picture Puzzle · Peek-a-Boo Pairs · Shape Nest · Pattern Path |
| **Numbers & Logic** | Early quantity, planning and problem solving | Balloon Pop · Snack Time · Pip’s Path · Number Rocket |
| **Create & Play** | Open-ended making, movement and imaginative play | Coloring · Cloud Hop · Music Pals · Sticker Studio |

This mirrors how established early-years products organise play into communication, thinking/matching, numeracy/logic and creative expression rather than technical “game types”. Public examples reviewed during planning included [Lingokids’ early-learning subjects](https://www.lingokids.com/), [Khan Academy Kids](https://www.khanacademy.org/kids), [Speech Blubs](https://speechblubs.com/) and mainstream preschool apps that split games into letters/numbers, matching and creative play. The exact games, names and art are original to Learn & Play.

Why this structure works:

- **Four categories is a single screen on a phone** (2×2 big cards) and still feels spacious on a tablet.
- **Four games per category is also a single screen** (2×2 large tiles) — no page scroll, no “more games” list.
- **Equal groups remove the old imbalance** (previously 3 / 3 / 6) and the overloaded “create & count” category.
- Each group has a clear verb/outcome; a parent can pick “Talk & Listen” or “Numbers & Logic” without reading game manuals.
- The categories are stable future homes for new content.

## 2. What replaced what

| Before | After |
| --- | --- |
| Home list of 12 games in a long scroll | 4 big category cards → 4 big game tiles → game. No scroll at home, category or game level. |
| 3 / 3 / 6 grouped by “speak / look / create + count” | **4 × 4** categories as above |
| Bašta slogova (syllable clapping) | **Echo Pals** — 9 levels of listen-and-repeat musical sequences |
| Balloon counting/maths question | **Balloon Pop** — 4 scenes × 8 balloons; pure pop-and-reveal; no numbers prompt |
| 3 Cloud Hop worlds inside “Create & count” | Cloud Hop moved to Create & Play; **4 worlds × 15 s**; drag/swipe horizontally |
| Synthesized animal calls / “animal speaking” sentences | **12 real CC0 animal recordings**, no animal TTS |
| 555 voice clips, prompts every round, praise after each tap | **288 trimmed clips**; short intro once per game; no praise voices; only essential target words/calls |
| Slow-voiced prompts everywhere | Voice speed setting (0.85× / 1× / 1.15×); Bosnian base rate now +5%, not −9% |
| Tiny text prompts, “tap–tap” only | Large icon buttons, no prompt bars; drag-and-drop on eight games plus stickers; tap fallback kept |
| Back quits the game | Back/home asks “Leave game?” with big Keep playing / Leave buttons; Android back is bridged too |
| Only a slow-voice toggle in a parents panel | Gear-accessible Settings: language, sound, 3 voice speeds, grown-ups notes, privacy link |

## 3. Content inventory (2.0)

| Game | Rounds / content | Notes |
| --- | --- | --- |
| Animal Voices | 12 animals, 8-question quiz; all 12 can be explored first | 6 farm + 6 friends; each call is a real recording |
| Echo Pals | 9 levels; patterns length 2→5 | deterministic, replayable patterns; 4 character pads |
| Sound Train | 4 trains × 5 words = 20 rounds per language | EN/DE/BS word lists checked against first letters |
| Story Steps | 8 original 3-step stories | plant, butterfly, chick, rain, bath dog, cake, apple tree, day & night |
| Picture Puzzle | 8 scenes × 2×2 or 3×3 | two new original scenes: puppy, robot |
| Peek-a-Boo Pairs | 7 rounds: 2, 3, 4, 5, 6, 7, 8 pairs | buddy faces, object icons and mixed rounds |
| Shape Nest | 4 levels × 5 shapes = 20 placements | 11 shapes incl. oval, rectangle, pentagon, hexagon, cross |
| Pattern Path | 20 rounds | ABAB, AABB, ABCABC and mixed patterns |
| Balloon Pop | 4 scenes × 8 balloons = 32 balloons | no maths; reveal friend icons |
| Snack Time | 20 rounds; 20 placements | Munch + Momo, 10 foods incl. orange, cheese, bread, milk |
| Pip’s Path | 12 4×4 levels | all shortest paths verified ≤ maxSteps |
| Number Rocket | 4 planets × 5 = 20 questions | sums/subtractions within 10; answer chips can be dragged |
| Coloring | 8 original line-art pictures | added rainbow and apple tree; 8 colours |
| Cloud Hop | 4 worlds × 15 seconds | added Starry Hills and Candy Clouds; 3 lanes |
| Music Pals | 4 worlds × 4 character pads | 16 character-instrument combinations; tuned percussion |
| Sticker Studio | 4 scenes × 10 stickers | Garden, Beach, Space, Party; add 6 to complete a scene |

**Total: 16 games, 4 categories of 4.** More detail and the exact type data are in `src/data/content.ts`.

## 4. Interaction principles now in the build

1. **One screen per layer** — root categories, category→games, game board. `overflow: hidden`, `height: 100%`, flex/grid, `min-height: 0`.
2. **Icon first** — round home, restart, speaker, gear; large play/arrow/check icons; words only where a parent needs a label.
3. **Drag where natural** — `src/utils/drag.ts` supports mouse + touch pointer drag, shows a floating ghost, highlights a `[data-drop]` target and falls back to a tap. Tested in browser with real pointer drag events on puzzle, shapes, story, letters, food, pattern, maths and sticker games; arrows and stickers also drag.
4. **No accidental exit** — GameShell's internal confirm (web) and `GameChromeContext.backSignal` from Android hardware-back via the RN shell. At root home the web posts `exit-app`; RN handles it with `BackHandler.exitApp()`.
5. **Meaningful speech** — GameShell speaks one short `game.*` intro when the game opens and on the speaker button. Individual rounds add only a single word (Sound Train, Snack Time) or real animal call (Animal Voices), plus short math helper sequence. No praise/again voices.
6. **Breathing pauses** — short CozyPause cards between batches, 5.2 seconds or skip; one short "Breathe in... and out." clip per pause.
7. **Gentle feedback** — Web Audio chimes/sparkles for success, soft tone for retry; no failure state, no loss of stars, no timers in most games.

## 5. Audio design

- `scripts/generate_voice.py` reads `src/data/voice-source.json` (21 lines + 65 vocabulary items + 10 numbers = 96 entries per language) and uses edge-tts voices: en-US-AvaNeural, de-DE-KatjaNeural, bs-BA-VesnaNeural. Rates: EN −2%, DE −2%, BS +5%. It writes 288 files + manifest.
- `scripts/trim_voice.py` removes leading/trailing silence with ffmpeg and downsamples to 24 kHz 48 kbps mono: pack shrank from ~3.4 MB raw to ~1.5 MB.
- `scripts/process_animal_sounds.py` cuts 12 CC0 recordings (from Internet Archive items) to ~3 s, normalised and faded; `public/audio/animals/{cow,dog,...}.mp3`.
- `src/audio/sound.ts` no longer has animal TTS or syllable code; `sounds.animal(id)` plays the real clip and `sounds.instrument(pad)` provides tuned percussion.
- Voice speed preference lives under `pippity-voice-speed` (0.85/1/1.15), sound under `pippity-sound`, language under `pippity-language`, stars under `pippity-stars-v2`.

## 6. Store and brand

- New name/title **Learn & Play Kids: 100 Games** (30 chars); internal UI brand Learn & Play, tagline “Speech • Play • Grow”.
- New package/bundle ID placeholder **com.learnandplay.kids**, version **2.0.0** (code 2).
- PWA manifest, HTML title/meta, privacy page, icons, store copy and docs updated.
- Store package: [store/](../store) — 8 phone + 8 tablet images per store, feature graphic, icons, listing copy in EN/DE/BS and [PUBLISHING.md](../store/PUBLISHING.md).
- Tala & Tiko remain the mascot characters; the name change was driven by search intent and a name clash with an existing AAC app.

## 7. Research notes and caveats

- The ASO observation that a title should include the main keyword rather than only a brand aligns with current education-app ASO guidance (e.g. [SEM Nexus on education app keywords](https://semnexus.com/aso-for-education-apps-keyword-patterns-high-intent-installs)).
- Broad public examples were used for category-model inspiration only; no other app’s art, copy or data is included.
- “Speech” in the title is descriptive of speech/language play. Learn & Play makes **no medical or therapeutic claims**; the store copy and in-app grown-up page say it is playful practice, not diagnosis or therapy.
- The Learn & Play name is a proposal, not trademark-cleared.

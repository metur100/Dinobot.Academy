# 🦖 Dinobot Academy

A learning and play app for small children (about **2 to 5 years**), themed around Transformers and dinosaurs.
It is made for **tablets and smartphones** (portrait and landscape), and also works in a desktop browser.

- 🇩🇪 German and 🇧🇦 Bosnian. Short prompts are **read aloud**, so kids who can't read yet can play.
- No ads, no accounts, no internet needed after the first load. Progress (stars ⭐) is saved on the device.
- **No background music.** Every game has its own sound effects, all generated in the browser (no audio files).
- A 🔊 / 🔇 button on the home screen turns all sounds and speech on or off.

Live version: GitHub Pages under `/Dinobot.Academy/`.

## Games

| Game | Age | What the child does | Length |
|---|---|---|---|
| 🎈 **Ballon-Party** / Balon žurka | 2+ | Pop floating balloons. Each pop plays a note, frees an animal and says the number. Rounds: counting, "only red balloons", "find the dinos", giant balloons (tap 5×), golden bonus balloons. 5 different skies. | 15 rounds (~100 balloons) |
| 🦖 **Dino füttern** / Nahrani dina | 2+ | A hungry dino shows (and says) what it wants. Tap the food or drag it into its mouth. Levels: same food → same color → "give me 3 apples" (counting). 3 dinos (breakfast, lunch, dinner), 28 foods. | 36 rounds |
| 🎨 **Malbuch** / Bojanka | 2+ | Pick a paint pot and tap parts of a picture to color them. Includes a 🌈 rainbow brush and an eraser. Finished pictures come alive (the fish swims, the rocket flies, the truck drives). | 12 pictures |
| 🐮 **Tierstimmen** / Glasovi životinja | 2+ | Tap animals on a farm and in the jungle: each makes its own sound and the name is spoken ("Die Kuh macht Muh!"). Then a quiz: "Wer macht Wau-Wau?". A wrong answer plays that animal's sound, so the child still learns. 16 animals. | 3 stages (~40 taps) |
| 🔷 **Formen-Box** / Kutija oblika | 2+ | Shape-sorter toy: drag each shape into the matching hole (or tap the shape, then the hole). Shape and color are spoken ("Der rote Kreis!"). The box pops open when full. | 6 levels × 6 shapes |
| 🧠 **Gedächtnis-Matrix** / Matrica pamćenja | 3+ | Memory game with 3D card flips. 4 → 6 → 12 → 16 cards. | 4 rounds |
| 🏃 **Optimus Runner** | 3+ | Drive Optimus or Bumblebee through city 🏙️, desert 🏜️ and night 🌙 to the finish line 🏁. Tap left/right, collect 💎 gems, ⚡ nitro and ❤️ hearts, honk with 📯. 5 hearts. | ~3–4 minutes |
| 🧩 **Puzzle-Abenteuer** / Puzzle avantura | 4+ | Remember where the pictures go, then place them (3×3, 4×4, 5×5). | 3 boards |
| 🧩 **Foto-Puzzle** | 4+ | Drag real photo pieces into place. A correct piece glows green. | 9 photos |
| 🤖 **Robo-Code** / Robo-kod | 5+ | Build a program from arrow cards, press ▶️ and watch the robot follow it step by step to its battery 🔋, collecting ⭐ on the way. 💡 shows a hint. Teaches planning and first programming. | 20 levels |
| 🚂 **Buchstaben-Zug** / Voz slova | 5+ | "Apfel: which letter does it start with?" The right letter adds a wagon; full trains whistle and chug away. Later trains show the written word with the first letter missing. Own word lists for German and Bosnian. | 4 trains × 5 wagons |
| 🚀 **Rechen-Rakete** / Račun-raketa | 5+ | Plus and minus up to 10 with pictures (aliens 👾 eat cookies for minus). Right answers fill the fuel tank, then 3-2-1 launch to the next planet. A wrong answer starts a counting helper instead of a penalty. | 4 planets × 6 problems |

### Stars
Each game gives up to **3 stars**. Long games save stars **as soon as they are earned** (for example after each runner zone, each dino meal, or 4 pictures in the coloring book), so a child can stop at any time without losing progress.

## Tech

- [React 18](https://react.dev) + TypeScript, built with [Vite](https://vitejs.dev)
- No UI or game libraries: plain React, CSS animations, SVG and emoji
- Sounds: Web Audio API synthesizer ([src/audio/sound.ts](src/audio/sound.ts))
- Speech: browser `speechSynthesis` (German voice, or Bosnian/Croatian/Serbian voice if the device has one)
- Safe areas (notch, status bar, gesture bar) are handled with `viewport-fit=cover` + `env(safe-area-inset-*)`

## Getting started

Requirements: [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev        # dev server: http://localhost:5173/Dinobot.Academy/
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build locally
```

To try it on a phone or tablet in the same Wi-Fi: `npm run dev -- --host` and open the shown network URL.

## Project structure

```
index.html                 viewport, safe-area + "add to home screen" meta tags
public/images/             pictures used by the games
src/
  App.tsx                  routing between home and games, star saving, celebration screen
  main.tsx                 entry point, unlocks audio on the first touch
  index.css                global styles, safe-area padding, animations
  audio/sound.ts           synthesized sound effects, engine sound, speech
  components/
    HomeScreen.tsx         game list, language + sound toggle, age badges
    GameShell.tsx          common header (back button, progress)
    Effects.tsx            Confetti and Burst visual effects
    StarRating.tsx, ...
  data/
    gameData.tsx           list of missions (games) incl. age badge
    i18n.ts                German / Bosnian texts
    LangContext.tsx        language state
  games/
    BalloonGame.tsx  FeedDinoGame.tsx  ColoringGame.tsx  MemoryGame.tsx
    RunnerGame.tsx   PuzzleGame.tsx    PhotoPuzzleGame.tsx
    RoboCodeGame.tsx roboLevels.ts     (levels + BFS solver used for hints)
    AnimalSoundsGame.tsx ShapeSorterGame.tsx LetterTrainGame.tsx MathRocketGame.tsx
  utils/
    viewport.ts            usable screen size without notch / gesture bar
    shuffle.ts
```

## Adding a new game

1. Create `src/games/MyGame.tsx`. It receives `GameProps` (`onComplete`, `onBack`) from [App.tsx](src/App.tsx) and should render inside `<GameShell>`.
2. Call `onComplete(stars)` when the game is finished. Pass `{ silent: true }` to save stars for a milestone without showing the celebration screen.
3. Add the game key to `Mission["game"]` and an entry to `MISSIONS` in [gameData.tsx](src/data/gameData.tsx).
4. Add a title and description in both languages under `missions` in [i18n.ts](src/data/i18n.ts).
5. Render it in [App.tsx](src/App.tsx): `{view === "myGame" && <MyGame {...gp} />}`.

Tips for small children: big touch targets (at least 56 px), no time pressure, no "game over" without a way to continue, speak instructions with `sounds.speak(...)`, and give every tap a sound (`sounds.play(...)`).

## Deployment

`.github/workflows/jekyll-gh-pages.yml` builds the app and publishes `dist/` to GitHub Pages. It runs on pushes to `main` or when started manually. **Note:** the default branch of this repository is `master`, so either start the workflow manually or add `master` to the branch list in the workflow.

The Vite `base` is `/Dinobot.Academy/` (see [vite.config.ts](vite.config.ts)). Change it if the repository is renamed.

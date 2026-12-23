# Tala & Tiko — Play, Say, Grow

A cozy, speech-friendly play app for children aged **3–6**. Twelve original games help little ones listen, speak, count, create and discover — in **English, German and Bosnian**.

> **Rebrand note:** this project was formerly *Dinobot Academy*. All Transformers names, copyrighted character images and audio files were removed. The new identity, mascots, illustrations, UI, sounds and voice pack are built for Tala & Tiko.

![Tala & Tiko app icon](public/icons/icon-512.png)

## A look at the new design

| Home | Picture Puzzle |
|---|---|
| ![Tala & Tiko home screen](docs/screenshots/home-desktop.png) | ![Picture Puzzle game](docs/screenshots/picture-puzzle-desktop.png) |

| Phone home | Syllable Garden | Calm Coloring |
|---|---|---|
| ![Phone home screen](docs/screenshots/home-mobile.png) | ![Syllable Garden on a phone](docs/screenshots/syllable-garden-mobile.png) | ![Calm Coloring on a phone](docs/screenshots/coloring-mobile.png) |

More screens, including Cloud Hop and the grown-ups panel, are in [docs/screenshots](docs/screenshots).

## Why Tala & Tiko

- **Speech and language at the centre:** listening, animal sounds, naming, syllable clapping, first-letter sounds, vocabulary, sequencing and early maths.
- **Made for ages 3–6:** picture-first prompts read aloud, very large touch targets, no timers, no harsh failure states and no reading required to start.
- **Gentle pacing:** a breathing / stretch pause appears between levels and before the next activity. Children can skip it at any time, and nothing auto-advances before they are ready.
- **Three languages:** English, German and Bosnian, including a welcome from Tala and a slow, clear voice setting for grown-ups.
- **Calm, roomy design:** warm paper tones, soft rounded shapes, friendly original characters, large spacing and a high-contrast supporting palette (coral, honey, mint, sky, lilac) that feels closer to modern preschool animation than a dark action game.
- **Private and offline:** no ads, accounts, tracking or purchases. Stars, language and sound settings stay on the device. The PWA caches all games, artwork, fonts and voices after first load.

## Games

| Group | Game | Age | What children practise |
|---|---|---:|---|
| Speak & listen | **Hello, Animals!** / *Hallo, Tiere!* / *Zdravo, životinje!* | 3+ | Listening, animal calls and playful speech imitation |
| Speak & listen | **Syllable Garden** / *Silben-Garten* / *Bašta slogova* | 4+ | Clapping syllables, rhythm and phonological awareness |
| Speak & listen | **Sound Train** / *Laut-Zug* / *Voz glasova* | 5+ | First-letter sounds and early phonics |
| Look & think | **Picture Puzzle** / *Bild-Puzzle* / *Puzzle sa slikama* | 4+ | Visual matching with six clear, colourful original pictures |
| Look & think | **Peek-a-Boo Pairs** / *Guck-Guck-Paare* / *Kukavica parovi* | 3+ | Memory, attention and naming friendly faces |
| Look & think | **Cloud Hop** / *Wolken-Hüpfer* / *Skok kroz oblake* | 4+ | Focus and left/right coordination across three gentle sky worlds |
| Create & count | **Calm Coloring** / *Ruhiges Ausmalen* / *Mirno bojenje* | 3+ | Colour words, creativity and fine motor control |
| Create & count | **Munch’s Snack Time** / *Munchs Snackzeit* / *Munchova užina* | 3+ | Food vocabulary and listening for details |
| Create & count | **Balloon Bunch** / *Ballon-Trupp* / *Balon družina* | 3+ | Counting, one-to-one matching and listening |
| Create & count | **Shape Nest** / *Formen-Nest* / *Gnijezdo oblika* | 3+ | Shape names and visual matching |
| Create & count | **Pip’s Path** / *Pips Weg* / *Pipov put* | 5+ | Sequencing, planning and first programming ideas |
| Create & count | **Number Rocket** / *Zahlen-Rakete* / *Raketa brojeva* | 5+ | Addition and subtraction within 10 |

**Replaced game:** *Puzzle-Abenteuer* is gone. **Syllable Garden** takes its place as a speech/language activity, while **Picture Puzzle** is now the featured game on the home screen. The old “Foto-Puzzle” used stock photos and small pieces; it now uses six bold original vector pictures, a large always-visible helper image, a 2×2 → 3×3 progression and extra-clear piece highlighting.

## Design and accessibility

- **New brand:** **Tala & Tiko**, with the line “Play, Say, Grow”. Tala is a warm little star; Tiko is a round mint owlet. App name, icon, mascots and wordmark are original.
- **Picture-first instructions:** every activity shows a friendly prompt bubble and an audio replay button, so pre-readers can play independently.
- **No pressure:** wrong answers never remove stars, end a game or trigger loud sounds. They give a calm spoken model and let the child try again.
- **Touch-friendly:** key targets are 48–90 px; drag-only interactions were replaced with tap–tap interactions except the timer-free Lane game, which uses big arrow buttons and keyboard support.
- **Pause moment:** a soft breathing / “stretch like a star” overlay gives a break between levels and before the next activity in games that save progress mid-way. It disappears automatically or can be skipped instantly.
- **Safe areas and responsive layout:** tested at desktop and 390 px phone widths with notched-screen safe-area support, portrait and landscape layouts.
- **Reduced motion:** animations are largely removed when `prefers-reduced-motion` is enabled.
- **Language:** native Bosnian voice included in the offline pack, plus German and English voices; the “slow, clear voice” toggle is in the grown-ups panel.

## Grown-ups panel

Tap **For grown-ups** on the home screen (desktop/tablet) or the link in the home footer (phone) for:

- short, practical co-play tips (let the child lead, wait five seconds, praise every try),
- the skills each group practises,
- the slow voice switch,
- a plain-language privacy note and credits.

The panel makes no medical claims. Tala & Tiko is playful practice — not a test, diagnosis or therapy.

## Getting started

Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev       # local development, Vite prints the URL
npm run build     # TypeScript check + production build into dist/
npm run preview   # preview the production build
```

The build uses relative asset paths, so it works at a domain root, on a GitHub Pages sub-path (for example `/Dinobot.Academy/`) and in the mobile shell without hard-coded repository names.

## Voices and sound

- **555 bundled voice clips** live in [public/audio/voice](public/audio/voice) and are mapped in [voiceManifest.json](src/data/voiceManifest.json). This makes characters, numbers, animal calls and game prompts available offline and consistent across devices.
- Spoken text lives in [voice-source.json](src/data/voice-source.json); the same source generates the manifest and clips, so translations stay in sync.
- Music is gone. Sound effects are synthesised locally with the Web Audio API. There is no continuous background music.
- To regenerate the pack after editing spoken text:

```bash
python -m pip install edge-tts
npm run voice            # or: python scripts/generate_voice.py --force
npm run build
```

> **Voice licensing note:** the included clips are neural TTS renders of this project’s original scripts (Microsoft Edge voices via `edge-tts`). Before a commercial app-store release, confirm that your TTS provider’s terms allow redistribution of generated audio, or replace the pack using your own licensed voice recordings. The images, mascots, game art, UI and sound effects are original to this project. Fonts are Fredoka and Nunito under the SIL Open Font License (files in [public/fonts](public/fonts)).

## PWA and offline use

- `vite-plugin-pwa` generates a service worker and web manifest. After the first successful visit, games, artwork, fonts and voices are cached for offline play.
- A plain-language privacy page (English, German, Bosnian) is published at [public/privacy.html](public/privacy.html) and linked from the grown-ups panel — ready to use as the privacy-policy URL in app stores.
- Install from the browser menu (“Add to Home Screen” / “Install app”) on iOS or Android. The manifest includes 192/512 px icons, a maskable icon, theme colour and app shortcuts.
- The generated cache is about 10 MB because every voice clip is pre-cached for offline play.

## React Native (Expo) shell for iOS and Android

A ready-to-run Expo project lives in [mobile](mobile). It wraps the deployed web app in a React Native `WebView` with a warm loading screen, an offline/error fallback with “Try again”, external-link handling, Android hardware-back support and safe-area handling.

This is a **React Native WebView shell**, not a native reimplementation of every game. It is the fastest way to keep the PWA and both app-store builds in sync. For deep native haptics, game centre integration or a pure-native rewrite later, the core content/data in `src/data` can be reused.

```bash
cd mobile
copy .env.example .env      # macOS/Linux: cp .env.example .env
npm install
npm run android             # Android development build / emulator
npm run ios                 # macOS + Xcode
npx eas-cli build --profile preview --platform android   # installable APK via EAS
```

- The default `EXPO_PUBLIC_WEB_URL` points at `https://metur100.github.io/Dinobot.Academy/`. Deploy the latest web build there, or set the variable to your own URL (for example a custom domain) in `mobile/.env` and in `mobile/eas.json`.
- App identifiers in [mobile/app.json](mobile/app.json) are placeholders (`com.talaandtiko.app`) — change them to identifiers you own before the first store submission.
- The shell targets Expo SDK 58 / React Native 0.88. Its TypeScript check passes and `expo-doctor` reports 20/20 checks passing. It has not been built or run on an iOS/Android device from this Windows environment; do a physical-device pass before submitting to stores.
- The app itself never needs internet once the PWA is cached, but the minimal shell loads the hosted web app on first launch. If you need a fully offline native bundle, the next step is bundling `dist/` as app assets and serving it inside the shell.

## Project structure

```
index.html                  viewport, theme, meta tags, PWA registration
vite.config.ts              relative base + PWA / Workbox config
public/
  audio/voice/              555 bundled voice clips + manifest source
  fonts/                    Fredoka & Nunito woff2 + OFL licences
  icons/                    app icon SVG + PNGs (192/512/maskable/apple)
  images/puzzles/           six original Picture Puzzle scenes (SVG)
  privacy.html              trilingual offline privacy policy page
src/
  App.tsx                   routing, stars, celebration, play-again
  audio/sound.ts            local Web Audio effects + voice playback/fallback
  components/               TopBar, HomeScreen, GameShell, PromptBubble,
                            CozyPause, Celebration, ParentPanel, Icons, art/*
  data/
    i18n.ts                 all UI + game words in en/de/bs
    LangContext.tsx         language, vocab and voice helpers
    content.ts              missions, rounds, letters, robot levels, maths
    voice-source.json       spoken scripts, vocabulary, syllable word sets
    voiceManifest.json      generated key → MP3 mapping
  games/                    twelve self-contained activity components
  hooks/useNarrate.ts       gentle spoken prompt scheduling
  index.css                 full cozy design system + responsive rules
scripts/generate_voice.py   regenerate the neural voice pack
mobile/                     Expo React Native shell for iOS + Android
docs/LAUNCH-NOTES.md        naming, ASO, launch and roadmap suggestions
.github/workflows/          GitHub Pages build + deploy on master
```

## What was verified

- `npm run build` (TypeScript + Vite + PWA generation) passes.
- Headless Chrome end-to-end flows pass for all 12 games: opening, answering through every round/level, pause overlays, star saving and celebration screen, plus a timed Cloud Hop run and all three language files for key screens.
- No console or page errors, no horizontal overflow at 1440 × 1000 or 390 × 844; screenshots checked on desktop and phone sizes.
- Offline PWA precache includes 592 entries (~10 MB); 555 voice files verified against every spoken key used by the UI.
- Visual checks on desktop and mobile are in local `.tools` working files (ignored by git); these are not required to run the app.

## Deployment

Push to **master** or run the **Deploy to GitHub Pages** workflow manually. The workflow runs `npm ci`, `npm run build` and publishes `dist/`. Because Vite now uses a relative base, the deployed URL works under any repository sub-path.

If you rename the GitHub repository or move to a custom domain, update `EXPO_PUBLIC_WEB_URL` in [mobile/.env.example](mobile/.env.example), [mobile/eas.json](mobile/eas.json) and [mobile/app.json](mobile/app.json) (if required by the store listing), then rebuild.

## More ideas

See [docs/LAUNCH-NOTES.md](docs/LAUNCH-NOTES.md) for naming rationale, store listing suggestions, audience channels, a 30-day launch plan and a prioritised roadmap.

# Learn & Play — 100 kids games

**100 calm, one-screen learning games for ages 3–6**, in ten categories of ten, in English, German and Bosnian. Learn & Play is an original, ad-free, account-free app for little voices: listen, remember, match, sort, count, imagine and create.

> **Playroom redesign (current):** the home screen is now a horizontal shelf of ten big illustrated worlds, each world opens a horizontal shelf of huge picture cards, and the games use large picture answers instead of small tiles. Thin line chrome was replaced with bold, colourful Fluent glyphs. Read the reference notes and measurements in [docs/PLAYROOM-REDESIGN.md](docs/PLAYROOM-REDESIGN.md).

> **Brand note:** this project began as *Dinobot Academy*, then *Tala & Tiko*, then *Pippity*. The Tala & Tiko characters and original art remain. The store title is now **Learn & Play Kids: 100 Games**, chosen to match the way parents search for “learn and play kids games”. The name is not trademark-cleared; check availability before publishing.

![Learn & Play feature graphic](store/assets/feature-graphic-1024x500.png)

| Home | Animal Voices | First Words | Balloon Pop |
|---|---|---|---|
| ![Learn & Play categories](store/screenshots/phone/01-home.png) | ![Animal Voices](store/screenshots/phone/03-animal-voices.png) | ![First Words](store/screenshots/phone/04-first-words.png) | ![Balloon Pop](store/screenshots/phone/07-balloon-pop.png) |

More store screenshots, icons and validated copy are in [store/](store). Android/iOS publishing details are in [store/PUBLISHING.md](store/PUBLISHING.md).

## What changed in 3.0

- **10 categories × 10 games = 100 activities.** Every tile opens a real activity with 8–10+ rounds/pieces (or 2 memory boards). The old Music Pals is gone.
- **New activity engines** for picture words, first sounds, letter hunts, odd-one-out, patterns, themed memory, sorting, counting/comparing, word building, hidden-object searches, rising pop and sticker scenes. The 14 original custom games (Animal Voices, Sound Train, Story Steps, Picture Puzzle, Peek-a-Boo Pairs, Shape Nest, Pattern Path, Snack Time, Pip's Path, Number Rocket, Coloring, Cloud Hop, Echo Pals, Sticker Studio) remain.
- **No spoken game intros.** Opening the app or any game is quiet. Only activities that need a target word speak one word, once per round. The old header speaker “help” button is now a **question-mark Help** icon. The real sound toggle (speaker with waves / muted ✕) is in the home top bar and Settings and shows its state clearly.
- **Clean animal voices.** The 12 real animal recordings now come from later, speech-free source sections; narrator numbers (“sixteen”, “eleven”, “twenty one”) are removed. Animal Voices plays only a real animal call on tap, never a spoken intro. See [docs/ANIMAL-SOUNDS.md](docs/ANIMAL-SOUNDS.md).
- **Sound Train fixed:** no GameShell intro speech, so there is no broken/overlapping voice. The target word plays once, after 520 ms, with the normal voice clip.
- **Balloon Pop redesigned:** balloons rise from the bottom; tapping pops one with a sparkle burst; the popped balloon and all old “surprise friend” remains disappear immediately. No ghost balloon is left behind.
- **More motion/effects:** ambient floating shapes, animated icons and mascots, page/card entrances, hover/tap lift, correct/wrong pops and shakes, popping bursts, confetti on wins, a cheering mascot reaction, and reduced-motion support.
- **Playroom layout:** a horizontal snap carousel of 10 big illustrated world cards; each world opens horizontally paged shelves of 4 huge game cards (the last page shows 2 even taller cards). Within games, quiz answers are now large 2×2-grid cards, count panels are big, Find-it is a 3×4 board of large pictures, memory fills the stage, and many more illustrations fill the available screen. No vertical page scrolling.
- **Cleaner settings button:** a crisp line gear on a rounded pale square; new Help icon; sound state has distinct colour/icon.
- **Android full-screen:** both the status bar and gesture/navigation bar are hidden on Android via `expo-status-bar` + `expo-navigation-bar`; bars are re-hidden after resume. A tiny cutout safety margin remains.
- **Privacy fixed:** policy page links back to `./index.html` instead of a directory URL; hardware back on the policy page returns to the working app, so there is no “Couldn’t load”/Try again screen.
- **Contact fixed:** privacy policy and store listing name **Medin Turkes** and **certidevelopment@gmail.com** (only hosting URLs remain placeholders).

## The 100 games

| Category | 10 games |
|---|---|
| **First Words** | Fruits · Vegetables · Yummy Treats · Breakfast & Drinks · My Toys · In My Home · Clothes I Wear · Things That Go · Weather & Sky · Animal Friends |
| **Animals & Nature** | Animal Voices · Farm Friends · Forest Friends · Ocean Friends · Birds & Critters · Animal Shadows · Animal Pairs · Farm or Ocean? · Nature Words · Animal First Sounds |
| **Letters & Reading** | Sound Train · Story Steps · Letter Hunt A–H · Letter Hunt I–P · Letter Hunt Q–X · Letter Mix · First Sounds: Animals · First Sounds: Food · Animal Word Builder · Food Word Builder |
| **Numbers & Counting** | Number Rocket · Count the Apples · Count the Ducks · Count the Stars · Count the Fish · Count the Balloons · Count the Cookies · Which Is More? · Which Is Fewer? · Find the Number |
| **Shapes & Colors** | Shape Nest · Shape Friends · Color Hunt · Shape Shadows · Shape Pairs · Color Pairs · Round or Pointy? · Warm or Cool? · Color Words · Shape Patterns |
| **Matching & Memory** | Picture Puzzle · Peek-a-Boo Pairs · Farm Pairs · Ocean Pairs · Fruit Pairs · Toy Pairs · Toy Shadows · Food Shadows · Home Shadows · Vehicle Shadows |
| **Logic & Patterns** | Pattern Path · Pip's Path · Odd One Out: Animals & Food · Odd One Out: Toys & Clothes · Odd One Out: Nature & Vehicles · Odd One Out: Home & Food · Animal Patterns · Food Patterns · Toy Patterns · Land, Sea or Sky |
| **Around Us** | Snack Time · Around Town · Musical Instruments · Sports & Games · At the Playground · In the Kitchen · Tools & Machines · Jobs & Helpers · Town Vehicles · Toys or Food? |
| **Creative Play** | Coloring · Sticker Studio · Sticker Farm · Sticker Ocean · Sticker Jungle · Sticker Castle · Sticker Winter · Sticker Town · Sticker Fairy Tale · Sticker Camp |
| **Brain & Fun** | Echo Pals · Cloud Hop · Balloon Pop · Bubble Pop · Star Shower · Floating Hearts · Fruit Splash · Find the Friends · Find the Treats · Silly Mix |

Data for all missions is in [src/data/expanded.ts](src/data/expanded.ts) and combined into `MISSIONS` in [src/data/content.ts](src/data/content.ts). Every category has exactly 10 entries.

### Content depth

- Picture/shadow/initial/letter/odd/pattern quiz: **8 rounds** (a few have 8+ inputs); 3 options (4 for odd-one-out).
- Themed memory: **2 boards** × 4 pairs (or 5 pairs for Animal Pairs).
- Sorting: **8–9 unique pieces** into 2–3 bins.
- Counting: **8 rounds** of 1–10 items; more/fewer: 8 compare rounds.
- Word builder: **8 words** per round set.
- Find-it: **8 rounds** of a 12-item field.
- Bubble/star/heart/fruit pop: **3 rounds × 8**; Balloon Pop: **4 rounds × 10**.
- Sticker scenes: **8 stickers to complete** from a tray of 12.
- Existing custom games keep their full previous content (e.g. 20 Sound Train rounds, 12 Pip's Path levels, 20 maths questions, 8 colouring pictures).

## One-screen design and motion

- `#root`, home, category and game shells are **height-locked and non-scrolling**. Each game uses flex/grid sizing and `min-height: 0` so its board, controls and options fit the viewport.
- **Home and category screens use horizontal snap shelves**, so ten worlds and ten game cards stay big without a vertical wall of tiny tiles. Automated layout sweeps covered **all 100 games** at **390×688, 432×768, 360×640 and 768×1024**: root scroll height equals viewport height and no interactive control falls outside the viewport; horizontal carousel cards are allowed to sit off-screen inside their rail.
- **Top bar in games:** back arrow, title + progress bar, restart, speaking-head help (only where there is an intro to hear), settings. A deliberate tap on back opens the “Leave game?” card with Keep playing / Leave.
- **Motion layer:** ambient floating blobs/bubbles/hearts, icon bobs, mascot bounces, card pop-ins, burst particles on pops, success confetti, and a cheering Tiko reaction. `prefers-reduced-motion: reduce` hides the ambient and effects layers; CSS animations are lightweight.
- **Sound toggle:** home top-bar speaker shows waves in green when on, a muted X on grey when off; it updates the stored preference and actual audio state. Settings has the same switch; generic game header has restart/help/settings, not a fake mute button.
- All text and settings are in EN/DE/BS.
- **Bold Fluent interface glyphs:** `public/icons/play/` holds 26 UI/category glyphs (gear, speaker, mute, speaking head, arrows, play, restart, star, sparkles, home, pencil, letters, numbers). Primary controls are large filled buttons with white arrows on colour; only tiny inline check marks and the original mascot/game art keep their drawn style.

## Voices, sounds and art

- **801 bundled neural voice clips** (267 per language): short helper lines, 236 vocabulary words, target words and numbers. Files live in `public/audio/voice/`; the map is `src/data/voiceManifest.json`.
- **12 real animal recordings**, CC0 public-domain files from the Internet Archive — now trimmed from clean, later sections (see [docs/ANIMAL-SOUNDS.md](docs/ANIMAL-SOUNDS.md)).
- **Voice speed:** 0.85× slow / 1× normal / 1.15× fast from Settings.
- **No praise-audio after taps.** Correct answers get a chime/sparkle; mistakes get a soft sound and another try. No automatic spoken intros; only target words where needed.
- **No background music.** Sound effects are synthesised locally with Web Audio; animal calls and voices are short local MP3s.
- Art: original SVG characters, puzzle scenes, mascots and colouring pictures, plus **209 MIT-licensed Fluent Emoji vocabulary pictures** and **26 Fluent interface/category glyphs**. See [docs/FLUENT-EMOJI.md](docs/FLUENT-EMOJI.md) and [docs/PLAYROOM-REDESIGN.md](docs/PLAYROOM-REDESIGN.md). Fonts: Fredoka & Nunito under the SIL Open Font License.

**Voice licensing:** the clips are generated with **Azure AI Speech** neural voices (en-US-AvaNeural, de-DE-KatjaNeural, bs-BA-VesnaNeural), whose terms allow use of the generated audio in a commercial app. To change or add lines, edit `src/data/voice-source.json` (and `src/data/picto.json` for the picture map), then:

```powershell
# key + region from an Azure "Speech" resource (F0 free tier is enough)
$env:AZURE_SPEECH_KEY = "..."; $env:AZURE_SPEECH_REGION = "westeurope"
# or put {"key":"...","region":"..."} in %USERPROFILE%\Tikitoo-signing\azure-speech.json
npm run voice                 # only missing clips (generate + trim)
npm run voice -- --force      # regenerate the whole pack
npm run build
```

Animal recordings are CC0 and require no attribution (credit is still included). Fluent Emoji is MIT (credit + licence in [docs/FLUENT-EMOJI.md](docs/FLUENT-EMOJI.md)). More licence notes in [store/PUBLISHING.md](store/PUBLISHING.md).

## Getting started

Requirements: Node.js 20+, npm, and the bundled/browser Chrome only for screenshot scripts.

```bash
npm install
npm run dev                   # local Vite dev server
npm run build                 # TypeScript check + production PWA build
npm run preview               # preview production build
```

The build uses relative paths and works at a domain root, under a GitHub Pages sub-path, or in the mobile shell. The PWA precaches the compact bundle (about 5 MB, ~1061 entries, including 801 voice clips and 12 animal sounds) for offline play after first visit.

## Landing page (GitHub Pages)

`site/` is a static landing page (EN/DE/BS, no build step). The Pages workflow builds the app and runs
`node scripts/build-site.mjs`, which puts the landing page at the site root and the web app under `/app/`.
Preview locally with `npm run build && node scripts/build-site.mjs && npx vite preview --outDir _site`.
Screenshots in `site/img/` come from `.tools/site-shots.mjs` (local helper).

## Android APK — local offline test build

The final offline APK is built by `scripts/build-apk.ps1` and copied to `release/LearnAndPlay-3.0.0.apk`.

- **Size / SHA-256 / device results:** see [release/README.md](release/README.md) for the exact build and Android 17 emulator test record.
- Package **`com.learnandplay.kids`** (placeholder — own it before publishing), version **3.0.0** (versionCode **3**), min Android 7.0 (API 24), target API 36.
- ABI: `arm64-v8a`, `armeabi-v7a`, `x86_64`.
- The whole web app, art, voice pack, animal sounds and privacy page are embedded. No `INTERNET` permission is requested in offline mode.
- **Signed with the local debug keystore** (v2). This is a sideload/test APK, **not** an upload-ready Play build. Use EAS with your own production keystore and an AAB for Google Play.
- Build requirements: Node 20+, JDK 17/21, Android SDK platform/build-tools + NDK. The script builds the web app, stages `mobile/` and `dist/` under a free short root (`C:\a` … `C:\z`), runs `expo prebuild`, embeds `dist/` via `mobile/plugins/with-pippity-android.cjs`, compiles and copies the APK to `release/`.
- **Android full-screen:** `expo-navigation-bar` hides the navigation bar and `expo-status-bar` hides the status bar. See [mobile/README.md](mobile/README.md).
- **Privacy:** the policy link and Android hardware back return to the working app; no error overlay/Try again.
- Offline Android is the default when `EXPO_PUBLIC_WEB_URL` is not set. The plugin removes `INTERNET` and unused permissions. An explicit URL switches the shell to remote mode and keeps `INTERNET`.
- Android hardware back is bridged into the web app: it asks before leaving a game, goes back from a category, and exits only from the root categories screen (via the safe `exit-app` WebView message).
- **iOS is not built or tested** here (no macOS/Xcode). The iOS shell currently loads a remote HTTPS URL (`EXPO_PUBLIC_WEB_URL`); true offline iOS bundling is still to do. See [mobile/README.md](mobile/README.md) and [store/PUBLISHING.md](store/PUBLISHING.md).

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1
```

## Verification for this rework

- `npx tsc --noEmit` root and mobile pass; `npm run build` passes; Expo Doctor results in the release notes.
- Browser QA after the Playroom redesign: **all 100 games opened at 390×688, 432×768, 360×640 and 768×1024 with 0 layout problems and 0 console/page errors**; **17/17 engine playthroughs** reached a 3-star finish, covering every quiz mode, themed memory, sorting, counting & comparing, spelling, find-it, rising pop (balloons, items, bubbles) and stickers. A first pass caught and fixed wrapped compare prompts, tiny sort/sticker tray art, a blank pattern row and animal quiz cards that were too narrow. Store capture at all four viewports reported 0 errors.
- Audio QA: animal opening makes no voice request; tapping an animal requests only its `/audio/animals/…mp3`; Sound Train makes exactly one `/audio/voice/en/word.apple.mp3` request in its first 2.4 s (no intro clip); sound toggle class and stored preference switch; privacy link/hardware back both land on the working home page.
- Animal clips rebuilt from clean sections; Vosk ASR checked that the four reported clips no longer contain number slates. `docs/ANIMAL-SOUNDS.md` records the windows.
- Android emulator and final APK results: see [release/README.md](release/README.md).

## Store package

Everything that can be prepared without store accounts is in **[store/](store)**:

- **[PUBLISHING.md](store/PUBLISHING.md)** — step-by-step Google Play Console and App Store Connect guide, privacy/data-safety answers, signing/build steps, review risks and checklists.
- **[STORE-COPY.md](store/STORE-COPY.md)** — validated title, subtitle, short/full descriptions, keywords and release notes in EN/DE/BS. Contact: **Medin Turkes · certidevelopment@gmail.com**.
- **[listing.json](store/listing.json)** — the same fields structured for copy/paste.
- **Screenshots:** 8 phone + 8 tablet for Google Play (`store/screenshots/phone`, `tablet`) and 8 each for App Store (`apple-phone`, `apple-tablet`), generated from real 3.0 app captures.
- **Assets:** App Store icon 1024², Play icon 512², feature graphic 1024×500, social image 1200×630.
- **[store/README.md](store/README.md)** — asset index and regeneration commands.

**Before you publish:** supply the hosting URLs for privacy/support and own the bundle ID `com.learnandplay.kids`; create production-signed builds (AAB for Play, IPA for iOS), confirm the **Learn & Play** name/trademark (very crowded — may need a qualifier), and settle the neural-voice licence. The local APK is a debug-signed test build only. These tasks need your accounts and legal identity and are listed with exact steps in the publishing guide.

## Project structure

```
index.html                 title/meta/icons (Learn & Play Kids)
vite.config.ts             relative base + PWA manifest + Workbox
public/
  audio/voice/             801 voice clips (267 per language)
  audio/animals/           12 CC0 animal recordings
  icons/fluent/            209 Fluent Emoji SVGs (MIT)
  fonts/                   Fredoka & Nunito woff2 + licences
  icons/                   app icons
  images/puzzles/          8 original puzzle scenes
  privacy.html             trilingual privacy policy (contact filled)
src/
  App.tsx                  category/game routing, stars, settings, celebration, effects
  index.css, game-styles.css, expansion.css, playroom.css   design system + generic engines + motion layer + Playroom redesign
  components/              GameShell (exit confirm/settings/back), HomeScreen world/game shelves, SettingsPanel, Picto, PlayIcon, EffectsLayer, art
  games/                   original game components + QuizGame, MemoryThemeGame, SortGame, CountGame, SpellGame, FindGame, RisingPopGame, StickerSceneGame
  data/                    content, expanded catalogue, i18n (EN/DE/BS), picto.json, voice source + manifest
  audio/sound.ts           voice, real animal audio, instruments, Web Audio SFX + feedback events
  utils/drag.ts            touch/mouse drag helper with tap fallback
scripts/                   web + voice + APK + store asset generation
mobile/                    Expo WebView shell + Android config plugin
store/                     store copy, screenshots, icons, publishing guide
docs/                      launch notes, content redesign, Playroom redesign notes, animal and icon credits
release/                   built APK + release README
```

## Known limits (honest notes)

- iOS build, App Store submission and physical-device testing are not done. App Store screenshots are the responsive web app rendered at the required pixel sizes, not a real device.
- Android store upload needs your own upload key and an AAB; the included APK is debug-signed. EAS cloud offline bundling for an AAB needs the `dist/` availability step described in the publishing guide; the local offline APK is the verified path.
- The Learn & Play name is a suggestion, not legal trademark clearance. Many apps share the phrase “Learn & Play”; a distinctive suffix/icon and a store availability check are needed. The neural TTS clips need a commercial-licence check; this is not legal advice.
- The mature audience is still parents choosing/co-playing; the grown-ups page explains tips and there is a privacy link.
- The real animal recordings and neural voice pack add personality but are not a substitute for a speech-language assessment or therapy.
- Every new game uses a shared generic engine with themed data; several Creative Play games are sticker scenes with different art and stickers, not unique codebases. That keeps them one-screen and reliable but means some activities feel related.

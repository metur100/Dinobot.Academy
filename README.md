# Tikitoo: learning games for kids 3–6

Tikitoo is a cozy box of more than 60 mini games for children aged 3 to 6, in English, German and Bosnian. Tiko the toucan and Bibi the bee play along. No ads, no accounts, no tracking; the Android and iOS apps work offline.

- Website: <https://metur100.github.io/tikitoo/> (web app under `/app/`)
- Privacy policy: <https://metur100.github.io/tikitoo/privacy.html>
- App id / bundle id: `com.certidevelopment.tikitoo` · version 3.6.1

![Tikitoo feature graphic](store/assets/feature-graphic-1024x500.png)

| Home | Say it | Sing & Fly | Maze |
|---|---|---|---|
| ![Home](store/screenshots/play-phone/en/01-home.png) | ![Say it](store/screenshots/play-phone/en/02-say.png) | ![Sing & Fly](store/screenshots/play-phone/en/03-fly.png) | ![Maze](store/screenshots/play-phone/en/05-maze.png) |

> Project history: Dinobot Academy → Tala & Tiko → Pippity → Learn & Play → Babblebee → **Tikitoo**. The local-storage key `babblebee-progress-v1` is kept on purpose so progress survives the renames.

## Worlds

- **Speech Sounds**: say S, R, L, Sh and every letter of the alphabet (EN 26, DE 28, BS 30 sounds) with real words and pictures
- **Words & Sentences**: name things, follow simple sentences, colours and opposites
- **Listening Ears**: rhymes, syllable drums, sound-alikes, picture bingo
- **Mouth Gym**: playful warm-ups for lips, tongue and breath
- **Letters & Reading**: trace letters, letter balloons, first sounds, spelling
- **Numbers & Shapes**: count, trace numbers, connect the dots, small to big, shapes and colours
- **Puzzles & Logic**: mazes, picture sudoku, spot the difference, what's missing, patterns, memory
- **Quick Games**: dino run, fruit catch, fishing, cloud hop, balloons and bubbles
- **Pretend Play**: pizza chef, dress for the weather, bath time for pets, snack time
- **Create & Relax**: drawing pad with stamps, rainbow xylophone, colouring, stickers

Daily adventures, streaks, stickers and badges keep it exciting. A grown-ups' corner (press-and-hold gate) shows what was practised. Tikitoo is playful practice, not speech therapy or diagnosis.

## Voices, sounds and art

- **Voice pack:** 1,221 clips (about 405 per language) in `public/audio/voice/`, mapped by `src/data/voiceManifest.json`. Generated with **Azure AI Speech** neural voices (en-US-AvaNeural, de-DE-KatjaNeural, bs-BA-VesnaNeural), licensed for use in a commercial app.
- **Animal sounds:** 12 CC0 recordings ([docs/ANIMAL-SOUNDS.md](docs/ANIMAL-SOUNDS.md)).
- **Art:** original mascots (Tiko, Bibi) and scenes, plus MIT-licensed Fluent Emoji pictures in `public/icons/cozy/` ([docs/FLUENT-EMOJI.md](docs/FLUENT-EMOJI.md)). Fonts: Fredoka and Nunito (SIL OFL).
- Sound effects are synthesised with Web Audio. Voice speed: 0.85× / 1× / 1.15× in Settings.

To change or add spoken lines, edit `src/data/voice-source.json`, then:

```powershell
# key + region of an Azure "Speech" resource (the F0 free tier is enough)
$env:AZURE_SPEECH_KEY = "..."; $env:AZURE_SPEECH_REGION = "westeurope"
# or put {"key":"...","region":"..."} in %USERPROFILE%\Tikitoo-signing\azure-speech.json
npm run voice                 # only missing clips (generate + trim silence with ffmpeg)
npm run voice -- --force      # regenerate everything (add --lang bs for one language)
```

Never commit the key. On F0, set `AZURE_SPEECH_CONCURRENCY=2`; a full regeneration takes about 45 minutes.

## Development

Requirements: Node.js 20+, npm. ffmpeg for voice trimming, Chrome for screenshot scripts.

```bash
npm install
npm run dev        # Vite dev server
npm run build      # type check + production PWA build (dist/)
npm run preview    # preview the production build
```

The build uses relative paths, so it works at a domain root, under a GitHub Pages sub-path and inside the mobile shell.

- **Styles:** `src/cozy.css` loads last; new styles go at its end. Motion respects `prefers-reduced-motion`.
- **Icons:** `node scripts/make-icons.mjs` writes the web, mobile, site and store icons.

## Landing page

`site/` is a static landing page (EN/DE/BS). `node scripts/build-site.mjs` puts it at the root of `_site/` with the web app under `/app/`. The live site is published from the separate repo **metur100/tikitoo** (GitHub Pages, `main` branch). To update it, build and copy `_site/` into that repo. Store buttons switch from "Coming soon" to live once `STORES` in `site/main.js` has the URLs.

## Mobile apps (Expo)

`mobile/` is an Expo WebView shell ([mobile/README.md](mobile/README.md)). The config plugin `mobile/plugins/with-pippity-android.cjs` bundles `dist/` into the app on both platforms (Android `assets/web`, iOS `web` folder), so the apps are offline. The Android build requests no INTERNET permission. The shell bridges the hardware back button and the system speech recognizer, and never opens external links (Kids-category rule).

**Android, local build** (JDK 17+, Android SDK; signs with the upload key in `%USERPROFILE%\Tikitoo-signing\`):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1 -OutputName Tikitoo-3.6.1.apk
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1 -OutputName Tikitoo-3.6.1.aab -Bundle
```

**EAS (Android and iOS):** from `mobile/`, run `npx eas-cli build -p ios --profile production` (or `-p android`). The `eas-build-pre-install` hook builds the web app in the cloud before prebuild bundles it. Bump `version` and `versionCode` in `mobile/app.json` for every store build.

## Store

Everything for Google Play and the App Store is in [store/](store): the publishing guide ([store/PUBLISHING.md](store/PUBLISHING.md)), listing copy in three languages, screenshots for both stores (`npm run store:shots`), icons and the feature graphic.

## Project structure

```
index.html, vite.config.ts   app shell, PWA manifest + Workbox
public/                      voice clips, animal sounds, icons, fonts, privacy.html
src/
  App.tsx                    routing, progress, settings
  components/                HomeScreen, GameShell (Tiko buddy, deco), SettingsPanel, ParentsCorner, art
  games/                     game components and shared engines
  data/                      catalogue, i18n (EN/DE/BS), picto map, voice source + manifest
  audio/                     voice/SFX playback, microphone, speech recognition bridge
scripts/                     voice, icons, store screenshots, site and APK builds
mobile/                      Expo shell, config plugin, EAS config
site/                        landing page source
store/                       store copy, screenshots, icons, publishing guide
docs/                        content notes and credits
```

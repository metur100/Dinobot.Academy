# Learn & Play 3.0.0 — Android release

## LearnAndPlay-3.0.0.apk

Store upload kit: `release/LearnAndPlay-store-package-3.0.0.zip` (34.6 MB, contents of `store/`: listing copy, 32 new Playroom screenshots, icons, feature graphic and publishing guide).

| | |
|---|---|
| File | `release/LearnAndPlay-3.0.0.apk` |
| Size | **52.0 MiB** (54,548,237 bytes) |
| SHA-256 | `85565CEC83310C9B92E058D4E3A3D2D2CD253A15F21A91E84962F8C365054664` |
| Package | `com.learnandplay.kids` (placeholder — own it before publishing) |
| App label | Learn & Play |
| Version | **3.0.0** (versionCode **3**) |
| Android | minSdk **24** (Android 7.0) · targetSdk 36 · compileSdk 37 |
| Native ABIs | `arm64-v8a`, `armeabi-v7a`, `x86_64` |
| Embedded web files | **1,081**, including **801** voice clips, **12** real animal recordings, **209** Fluent vocabulary icons and **26** Playroom interface/category glyphs |
| Permissions | **None for users.** Only the auto-generated signature-level `com.learnandplay.kids.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` exists; there is **no INTERNET, storage, microphone, location, overlay or vibration permission**. |
| Signature | APK Signature Scheme **v2 valid** — `CN=Android Debug` local debug keystore (cert SHA-256 `fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c`) |

**This is a debug-signed sideload/test APK, not a Google Play upload.** For publishing, create a production-signed AAB with your own upload key/Play App Signing. See [store/PUBLISHING.md](../store/PUBLISHING.md).

## Install

On a phone: copy the APK, allow “Install unknown apps” for the file manager when asked, and open it. Or via adb:

```powershell
adb install -r release\LearnAndPlay-3.0.0.apk
```

The package (`com.learnandplay.kids`) is new in 3.0. The older 2.0 test package (`com.pippity.kids`) can be uninstalled if you do not need it. The old 2.0 APK/zip were removed from `release/` so only the current test build remains.

## What is inside

- **100 activities in 10 categories of 10**: First Words, Animals & Nature, Letters & Reading, Numbers & Counting, Shapes & Colors, Matching & Memory, Logic & Patterns, Around Us, Creative Play and Brain & Fun. Music Pals is removed.
- Embedded web bundle `assets/web/index.html` plus JS/CSS, original puzzle and colouring art, Fluent picture vocabulary, fonts, the trilingual privacy page and all audio.
- Offline mode by default on Android: `file:///android_asset/web/index.html` (no server, no network). The full web app and audio are bundled — no first-launch download.
- Dense 10-category home and 10-game category grid, new generic quiz/memory/sort/count/spell/find/pop/sticker engines, and all 14 original custom games.
- **Full-screen Android:** `expo-navigation-bar` hides the gesture/navigation bar, `expo-status-bar` hides the status bar, and both are re-hidden after resume. Only a small cutout safety margin is kept.
- **Playroom redesign (current bytes):** home is a horizontal snap carousel of ten large illustrated world cards with pager dots/arrows; each world opens a horizontal shelf of huge picture-led game cards (4 per page, 2 taller cards on the last page); quiz answers, count panels, Find-it boards, memory cards, sort trays, stickers and Animal Voices faces are much larger. Thin line chrome was replaced with bold colourful Fluent buttons; full-page colours follow each category.
- **Quiet openings:** no automatic spoken game intros. Animal Voices opens silently and uses real animal-only recordings; Sound Train plays only its target word once.
- **Rising Balloon Pop:** balloons float upward from the bottom and pop with a sparkle burst; popped balloons leave no ghost/surprise behind.
- **More effects:** ambient shapes, animated mascots/icons, card pops, correct/wrong feedback, success bursts, confetti, reduced-motion support.
- **Fixed privacy flow:** policy page links to `./index.html`; Android hardware back on the policy page returns to the working home screen. Contact: **Medin Turkes · certidevelopment@gmail.com**.

## Verified on the final APK

Test device: **Android 17 x86_64 emulator** (`Pixel_10_Pro_XL`, 1080×1920, Android WebView 149), **airplane mode ON**, default Android animation scales (the temporary animation-scale=0 used during setup was restored before the balloon test). Installed the APK above and launched `com.learnandplay.kids/.MainActivity` on the primary display. The emulator was woken/unlocked before the final capture.

- App launches to the new **full-screen Playroom home**: a huge illustrated world card with a peek of the next world, ten pager dots, pager arrows and no status/gesture bars. The screenshot fills 1080×1920.
- A native horizontal **swipe** on the world card shelf centred the **Animals & Nature** card (accessibility bounds confirmed it); tapping the pager dot and card also works. Tapping that card opens the game shelf with the title, 10 Games, stars, pager and 10 accessibility labels ending “0 / 3 Stars”. A native horizontal swipe on the game shelf moved to page 2 with **Birds & Critters, Animal Shadows, Animal Pairs, Farm or Ocean?** visible. First Words and Brain & Fun shelves were also opened.
- Opened **Animal Voices**: 12 larger animal faces in a 3×4 grid + the Find button fit one screen with the new chrome. Opens on the meet grid (no person speaking in the audio QA; see web tests).
- Hardware **Back** in Animal Voices opened the “Leave game?” dialog with Keep playing / Leave. Choosing Leave returned to the Animals & Nature category; Back again returned to the root 10-category home.
- Opened **First Words → Fruits** on Android: the new two-column big picture cards fill the screen, with the star-struck listening buddy and large speaker button. The 3-option layout and two-line title rendering fit 1080×1920.
- Opened **Settings** from home: EN/DE/BS language cards, Sound On switch, Slow/Normal/Fast, For grown-ups, Privacy policy; all fit one panel with the new gear/speaker glyphs.
- Opened **Privacy policy** from Settings: page shows `certidevelopment@gmail.com` and “Back to the app”. Android hardware Back returned to the working home (no couldn’t-load/error/Try again screen).
- Opened **Brain & Fun → Balloon Pop**: balloons rise from the bottom (screenshot), and after tapping across the moving field several balloons disappeared and the bottom progress dots filled. No old balloon-surprise icons are left behind.
- `apksigner verify --print-certs` → v2 valid; `aapt dump badging` → package `com.learnandplay.kids`, versionCode 3, versionName 3.0.0, minSdk 24, targetSdk 36, native-code arm64-v8a/armeabi-v7a/x86_64, label “Learn & Play”; permission dump → no user/Internet permissions.
- ZIP inspection → **1,081** embedded web files, **801** voice MP3s, **12** animal MP3s, **209** Fluent vocabulary icons, **26** Playroom glyphs and the `world-card` UI bundle; embedded `privacy.html` contains the new contact, `./index.html` back link and hardware-back script; embedded index title contains “Learn & Play”.

Evidence screenshots (captured from this APK on the emulator, airplane mode):

- [Home — Playroom world shelf, offline fullscreen](../docs/android/home-offline.png)
- [An illustrated world card](../docs/android/home-worlds.png)
- [A world's big-card game shelf](../docs/android/category-animals.png)
- [Second page of the game shelf after a horizontal swipe](../docs/android/category-animals-page2.png)
- [First Words game shelf](../docs/android/category-words.png)
- [Big picture quiz on Android](../docs/android/quiz-fruits.png)
- [Animal Voices](../docs/android/animal-voices.png)
- [Rising Balloon Pop](../docs/android/rising-balloons.png)
- [Balloon Pop progress after pops](../docs/android/balloon-pop-progress.png)
- [Settings](../docs/android/settings.png)
- [Leave game confirmation](../docs/android/leave-game.png)
- [Privacy policy](../docs/android/privacy.png)
- [After privacy hardware Back — working home](../docs/android/privacy-back-home.png)

Web-side verification (the same bundle was then embedded by the build script; see below):

- `npx tsc --noEmit` root and mobile pass; `npm run build` passes; **Expo Doctor 20/20**; the final Playroom APK build log reports BUILD SUCCESSFUL in 6m9s.
- **100-game layout sweep at 390×688, 432×768, 360×640 and 768×1024 after the redesign:** each sweep opened every world and all 100 games through the new shelves; **0 layout problems, 0 console/page errors**; root scroll height always equals the viewport. Horizontal shelf cards intentionally sit off-screen inside their scroll rail.
- **17/17 engine playthroughs** reached a 3-star finish on the redesigned UI: every quiz mode (word, initial, letter, shadow, odd, pattern), themed memory, sorting, count, compare-more/less, spell, find, pop-balloons/items/bubbles, and stickers.
- Audio QA: Sound toggle changes class, accessible label and stored preference; opening Animal Voices makes **no voice or animal request**; tapping an animal requests `/audio/animals/cow.mp3` only; Sound Train requests exactly **one** `/audio/voice/en/word.apple.mp3` in its first 2.4 s (no intro clip); Privacy link and hardware-back bridge both land on the working home.
- Voice pack: 801 clips (267 per language = 21 lines + 10 numbers + 236 vocab, all present); 12 CC0 animal recordings rebuilt from clean source sections; local Vosk ASR scan confirmed the reported number slates are gone.
- New picture vocabulary: 227 picto mappings / 209 Fluent SVGs, all referenced vocab, icons and configs validated.

## Not verified / store caveats

- Only the Android emulator was used. Physical Android devices, iPhones/iPads and an iOS build were not tested. iOS is currently a remote-URL WebView shell and is not an offline build.
- Local debug signing only. `store/PUBLISHING.md` explains how to produce the production AAB/IPA with EAS and your own keys.
- The Learn & Play name needs a trademark/availability check (crowded phrase); the neural voice clips need a commercial redistribution licence check before publication. Animal recordings are CC0; Fluent Emoji and fonts are MIT/OFL as credited; original art and UI are ours.
- App Store guideline 4.2 / minimum-functionality risk applies to WebView shells. See the publishing guide for mitigations.
- Android fullscreen was tested on the Android 17 emulator. On devices with physical cutouts, the small top safety margin may need tuning; the app re-hides bars after resume.

## Rebuild

From the project root:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1
```

The script rebuilds the web app, stages `mobile/` + `dist/` at a short root (`C:\a` … `C:\z`), runs Expo prebuild with `mobile/plugins/with-pippity-android.cjs` (embeds web assets, strips permissions, handles offline/remote mode), compiles the release APK for the three ABIs and copies it here as `LearnAndPlay-3.0.0.apk` by default. The generated staging folder is removed afterwards. Build log: `.tools/apk-build-learnplay3.log` (local, ignored).

The old Tala & Tiko 1.0.0 and Pippity 2.0.0 APKs were removed from the project to avoid confusion; their history remains in Git. The final rebuild also removed the last unused `MusicMakerGame`/`BalloonGame` source files, the old `MUSIC_WORLDS` data and the unused Music Pals i18n labels; the shipped catalog no longer contains Music Pals and uses `RisingPopGame` for Balloon Pop.

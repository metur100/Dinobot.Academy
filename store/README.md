# Learn & Play — store package

This is the **Learn & Play 3.0** store package: **Learn & Play Kids: 100 Games**, version 3.0.0 (versionCode 3). Support and privacy contact are **Medin Turkes · certidevelopment@gmail.com**. The only placeholders left are public hosting URLs and store-account/signing details, listed in [PUBLISHING.md](PUBLISHING.md).

## Start here

1. [PUBLISHING.md](PUBLISHING.md) — accounts, store setup, declarations, privacy/data-safety answers, build/sign/upload, review risks and the final checklist.
2. [STORE-COPY.md](STORE-COPY.md) — human-readable listing copy in English, German and Bosnian, plus screenshot order and captions.
3. [listing.json](listing.json) — the same copy as structured data, with validated character counts.

## Screenshots

| Folder | Store | Count | Pixel size |
| --- | --- | --- | --- |
| `screenshots/phone/` | Google Play — phone | 8 | 1080 × 1920 |
| `screenshots/tablet/` | Google Play — 10-inch tablet | 8 | 1600 × 2560 |
| `screenshots/apple-phone/` | App Store — iPhone 6.7-inch | 8 | 1290 × 2796 |
| `screenshots/apple-tablet/` | App Store — iPad 12.9-inch | 8 | 2048 × 2732 |

Order: `01-home`, `02-categories`, `03-animal-voices`, `04-first-words`, `05-numbers`, `06-letters`, `07-balloon-pop`, `08-settings`.

All frames use real screenshots of the current 100-game build (English UI, with example stars for a friendly preview). They show the 10-category home screen, ten games in a category, real animal calls, First Words, counting, word building, the new rising Balloon Pop and grown-up settings.

## Assets

- `assets/app-store-icon-1024.png` — App Store icon, 1024², RGB, no alpha.
- `assets/play-store-icon-512.png` — Google Play icon, 512².
- `assets/android-adaptive-foreground.png` — Android adaptive-icon source (background colour `#7CC8E0`).
- `assets/feature-graphic-1024x500.png` — Google Play feature graphic (RGB, no alpha).
- `assets/og-image-1200x630.png` — website/Open Graph share image.
- `assets/icon-512.png` — copy of the web app icon.

## Regenerating

Requires Google Chrome, the local dev dependencies (`playwright-core` is in root devDependencies), and the app preview server on `http://127.0.0.1:4173/`:

```powershell
npm run build
npx vite preview --host 127.0.0.1 --port 4173 --strictPort
# in another terminal, from the repo root:
node scripts/capture-store-assets.mjs    # real app captures at 4 viewports -> .tools/store-raw
node scripts/compose-store-assets.mjs    # marketing screens, feature graphic, social image -> store/
python scripts/finalize-store-assets.py  # RGB conversion and icon sizes
python scripts/build_store_copy.py       # listing.json + STORE-COPY.md
```

The capture script seeds the `learnplay-stars-v3` local-storage key with example stars. Renew the screenshots whenever UI, game names or counts change. The scripts use paths relative to the repo root; edit `scripts/compose-store-assets.mjs` and rerun the steps if you change a caption.

## 3.0 at a glance

- 10 categories × 10 games = **100 activities**, all one-screen.
- 3 languages (EN/DE/BS); one calm interface.
- 801 bundled voice clips (267 per language) and 12 CC0 animal recordings with animal sound only.
- Motion and feedback layer: ambient shapes, mascot reactions, bursts and confetti; respects reduced motion.
- Android full-screen (both system bars hidden) in the offline APK.
- Privacy contact: **Medin Turkes — certidevelopment@gmail.com**; the privacy back-link and hardware-back return to the working app.

See also: [animal-sound credits](../docs/ANIMAL-SOUNDS.md), [Fluent Emoji credits](../docs/FLUENT-EMOJI.md), [launch notes](../docs/LAUNCH-NOTES.md), [Android build instructions](../mobile/README.md).

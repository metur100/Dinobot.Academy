# Tikitoo: store package

Everything needed for Google Play and the App Store, version 3.6.1.

1. [PUBLISHING.md](PUBLISHING.md): status, privacy facts, click-by-click steps for Play Console and App Store Connect, checklist.
2. [STORE-COPY.md](STORE-COPY.md): titles, descriptions, keywords, release notes and form answers in EN, DE and BS (limits checked), plus screenshot captions.
3. [listing.json](listing.json): the same data, structured.

## Screenshots (6 per language: en, de, bs)

| Folder | Store | Pixel size |
| --- | --- | --- |
| `screenshots/play-phone/<lang>/` | Google Play phone | 1080 × 1920 |
| `screenshots/play-tablet/<lang>/` | Google Play 7" and 10" tablet | 1600 × 2560 |
| `screenshots/apple-phone/<lang>/` | App Store iPhone 6.9" | 1320 × 2868 |
| `screenshots/apple-phone-63/<lang>/` | App Store iPhone 6.1"/6.3" | 1206 × 2622 |
| `screenshots/apple-tablet/<lang>/` | App Store iPad 13" | 2064 × 2752 |

Order: `01-home`, `02-say`, `03-fly`, `04-hop`, `05-maze`, `06-album`.

Regenerate (needs Chrome):

```bash
npm run build
npx vite preview --port 4319 --strictPort   # keep running
npm run store:shots                         # all formats, languages + feature graphic
```

## Assets

| File | Use |
| --- | --- |
| `assets/play-store-icon-512.png` | Google Play icon (512², no alpha) |
| `assets/feature-graphic-1024x500.png` | Google Play feature graphic |
| `assets/app-store-icon-1024.png` | App Store icon (1024², RGB, no alpha) |
| `assets/app-store-artwork-5244x2950.png`, `assets/app-store-artwork-3840x1646.png` | App Store large artwork (App Store Connect media upload); `npm run store:shots -- --artwork` |
| `assets/icon-512.png`, `assets/android-adaptive-foreground.png` | Spare icon exports |

Icons come from `node scripts/make-icons.mjs`.

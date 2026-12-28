# Tikitoo: publishing guide (Google Play and App Store)

All store text is in [STORE-COPY.md](STORE-COPY.md) (EN, DE, BS, limits checked) and [listing.json](listing.json). This guide covers what to click where, and what is still open.

## Current status (3.6.1)

| Item | Status |
| --- | --- |
| App | Tikitoo 3.6.1, versionCode 10, id `com.certidevelopment.tikitoo`, owner on Expo: `certi-development` |
| Android AAB | `release/Tikitoo-3.6.1.aab`, signed with the upload key (`%USERPROFILE%\Tikitoo-signing\tikitoo-upload.jks`, SHA-256 `E7:C6:69:CE:…`). Fully offline, no INTERNET permission |
| Android APK | `release/Tikitoo-3.6.1.apk`, same key, for sideload testing |
| iOS | Build with EAS. Web assets are bundled into the app (offline). Not yet tested on a real device |
| Voices | Azure AI Speech neural voices (en-US Ava, de-DE Katja, bs-BA Vesna), generated under the developer's Azure subscription. Regenerate with `npm run voice -- --force` |
| Screenshots | `store/screenshots/{play-phone,play-tablet,apple-phone,apple-tablet}/{en,de,bs}/`, 6 per language. Rebuild with `node scripts/store-shots.mjs` |
| Graphics | `store/assets/`: Play icon 512, App Store icon 1024 (RGB, no alpha), feature graphic 1024×500 |
| Privacy policy | <https://metur100.github.io/tikitoo/privacy.html> (also bundled in the app) |
| Website | <https://metur100.github.io/tikitoo/> (repo metur100/tikitoo). Set the store links in `site/main.js` → `STORES` once the apps are live |
| Contact | certidevelopment@gmail.com |

Animal recordings are CC0 ([../docs/ANIMAL-SOUNDS.md](../docs/ANIMAL-SOUNDS.md)); Fluent Emoji art is MIT; Fredoka and Nunito fonts are OFL.

## Privacy facts (use these in every form)

- No accounts, ads, analytics, tracking, purchases or third-party SDKs.
- Progress, language and settings stay in local storage on the device.
- **Microphone:** used only in speaking and blowing games after the permission prompt. Loudness is analysed on the device. In "Say it" a short replay clip stays in memory while the game is open; it is never saved or uploaded. Every microphone game also works with a button.
- **Speech recognition:** word checks use the system recognizer (Google on Android, Apple on iOS). That service may process the word on its servers under its own policy; Tikitoo receives only the recognised text and discards it. This is disclosed in the privacy policy and in the iOS permission texts.
- **No external links:** the app shell never opens mail, browser or store links. The privacy policy is a bundled page.
- **Parental gate:** the grown-ups' corner opens with press-and-hold.

## Google Play Console

1. **Create app:** name Tikitoo, default language English (US), App, Free.
2. **App content:**
   - Privacy policy URL: see above.
   - App access: everything available without login.
   - Ads: No.
   - Content rating: no violence, no user interaction, no sharing → Everyone / PEGI 3 / USK 0.
   - Target audience: Ages 5 & under and 6–8; join the Families programme.
   - Data safety: no data collected, no data shared (reason: see privacy facts). Uninstalling deletes all local data.
   - Government, financial, health, news: No.
3. **Store listing** (EN master + de-DE + bs-BA, from STORE-COPY.md):
   - Icon `assets/play-store-icon-512.png`, feature graphic `assets/feature-graphic-1024x500.png`.
   - Phone screenshots `screenshots/play-phone/<lang>/`; 7" and 10" tablet screenshots `screenshots/play-tablet/<lang>/`.
   - Category Education; email certidevelopment@gmail.com; website above.
4. **App integrity:** use Play App Signing; the AAB is signed with the upload key.
5. **Testing → Internal testing:** upload `release/Tikitoo-3.6.1.aab`, add your account, install from the Play link and test.
6. **Personal developer account:** a closed test with at least 12 testers for 14 days is required before production access.
7. **Later builds** can go through EAS: `cd mobile && npx eas-cli build -p android --profile production`, then `npx eas-cli submit -p android` (submit profile: internal track, draft). Or build locally: `scripts/build-apk.ps1 -Bundle -OutputName Tikitoo-x.y.z.aab` (bump `version` and `versionCode` in `mobile/app.json` first).

## App Store Connect

1. **Build and upload** (from `mobile/`, any OS):
   ```bash
   npx eas-cli init                               # once, links the Expo project
   npx eas-cli build -p ios --profile production  # EAS manages certificate + profile
   npx eas-cli submit -p ios                      # creates/uses the App Store Connect record
   ```
2. **TestFlight:** install on a real iPhone and iPad. Check the start screen, a speech game (microphone and speech prompts), the sounds and the privacy page. iOS offline bundling has not been tested on a device yet.
3. **App information:**
   - Name Tikitoo, subtitle from STORE-COPY.md.
   - Primary category Education; Kids category Ages 5 & Under.
   - Age rating 4+.
   - Content rights: third-party content (CC0 sounds, MIT emoji art, OFL fonts, Azure TTS voices).
4. **App Privacy:** Data Not Collected; no tracking.
5. **Version:**
   - Description, keywords and promo text from STORE-COPY.md (EN, DE; add BS where offered).
   - Screenshots: iPhone `screenshots/apple-phone/<lang>/`, iPad `screenshots/apple-tablet/<lang>/`.
   - Support URL = website; privacy URL above.
6. **Review notes:** paste the App Review note from STORE-COPY.md.

## Checklist

- [x] Licensed voice pack (Azure AI Speech)
- [x] Signed AAB/APK 3.6.1
- [x] Store copy EN/DE/BS, screenshots for both stores, feature graphic, icons
- [x] Privacy policy live; no external links in the app
- [ ] Play Console: app record, forms, internal test, closed test (12 testers / 14 days if personal)
- [ ] EAS iOS build, TestFlight test on iPhone and iPad, App Store review
- [ ] Put the live store links into `site/main.js` (`STORES`) and republish the site
- [ ] Re-run `scripts/store-shots.mjs` whenever the UI changes noticeably

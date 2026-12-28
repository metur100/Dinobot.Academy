# Learn & Play — publishing guide for Google Play & the App Store

> **3.0 update (current).** The app is **Learn & Play Kids: 100 Games**, version **3.0.0** (versionCode 3), with **10 categories × 10 games = 100 activities**. The store screenshots, `STORE-COPY.md` and `listing.json` have been regenerated for 3.0. The support/privacy contact is already set to **Medin Turkes — certidevelopment@gmail.com** in the listing and privacy page. Android now hides both system bars and the privacy page back-navigation bug is fixed. The exact 3.0 app facts are in the root README; where older sections below mention 16 games, four categories, Music Pals, 3.0.0 or a placeholder email, those details are superseded by this update and the listing files.

This folder contains every **store-facing asset and text** that can be prepared without your private accounts: listing copy in three languages, 32 screenshots, icons, feature graphic, a social image and this guide. The remaining steps need your legal identity, accounts, URLs, email address and signing keys. Nothing here should be uploaded with placeholders still in it.

## 0. Current status — read this first

| Item | Status |
| --- | --- |
| App name | **Learn & Play** — store title **“Learn & Play Kids: 100 Games”** (30 characters) |
| Web app / PWA | Built and passing tests; English, German, Bosnian; **100 games in 10 categories of 10** |
| Android APK | `release/LearnAndPlay-3.0.0.apk` — **debug-signed test/sideload APK**, fully offline, no Internet permission. **Not** a Play upload build |
| iOS build | Not built or tested (no macOS/Xcode available here). Expo shell supports a remote URL; the iOS shell still loads your deployed web URL rather than the embedded bundle |
| Store copy | Ready in [STORE-COPY.md](STORE-COPY.md) and [listing.json](listing.json), including DE and BS |
| Screenshots | 8 phone + 8 tablet per store, 4 sets total — see below |
| Icons / graphics | App Store 1024², Play 512², Play feature graphic 1024×500, 1200×630 social image — in `assets/` |
| Accounts, credentials, domains | **Not supplied.** Must be done by you |
| Production signing / AAB / IPA | **Not done.** Use EAS (or Xcode/Gradle) with your own keys |
| Support email | **certidevelopment@gmail.com** (Medin Turkes) — already filled in the policy and listing |
| Public URLs | Placeholders `[YOUR_…]` — replace before uploading |

**Do not submit the local `release/LearnAndPlay-3.0.0.apk` to Google Play.** It is signed with the Android debug keystore; Play requires an Android App Bundle (AAB) signed with your upload key (Play App Signing recommended). The APK is for testing and sideloading only.

**iOS needs work before it is truly offline.** The React Native shell loads `file:///android_asset/web/index.html` only on Android. On iOS the current code loads `EXPO_PUBLIC_WEB_URL` (a deployed HTTPS site). For a first iOS release either (a) deploy the web build and set that URL, or (b) finish iOS local-asset bundling and test on a real device/Mac. That work has not been done or verified. The iOS build also cannot be produced on this Windows machine; use a Mac with Xcode or EAS Build.

**Names / legal checks.** “Learn & Play” is a suggestion chosen for a searchable, playful brand. It is not a legal trademark clearance. There is an old WordPress popup product with the same name and a small metronome app called “Learn & Play Pop”, so run a proper trademark search in the countries where you will publish. A name like “Tala” was avoided because a children’s AAC app named Tala exists. Do not use medical claims such as “treats speech delay” in the listing or screenshots.

**Voice licensing.** The spoken clips are generated with edge-tts neural voices. Downloading generated MP3s does not, by itself, settle commercial redistribution rights for every voice. Before a commercial release, confirm the terms for the voices you use (or regenerate the voice pack with a licensed TTS provider/your own recorded voices). The animal recordings are CC0 and credited in [../docs/ANIMAL-SOUNDS.md](../docs/ANIMAL-SOUNDS.md).

## 1. What only you can provide

Replace these placeholders in `listing.json`, `STORE-COPY.md`, `public/privacy.html`, the store consoles and the app config where relevant:

| Placeholder | What to use |
| --- | --- |
| Support email | Already supplied: **certidevelopment@gmail.com** (Medin Turkes) — replace only if you prefer a different monitored mailbox |
| `[YOUR_SUPPORT_URL]` | A public support page (can be your site’s contact page) |
| Website | `https://metur100.github.io/tikitoo/` (repo metur100/tikitoo, GitHub Pages) |
| `[YOUR_WEBSITE_URL]` | Your marketing/site URL (optional for Apple) |
| Developer / seller name | Already supplied as **Medin Turkes**; use your registered company if you publish as one |
| `com.learnandplay.kids` | A bundle ID / application ID you control (change in `mobile/app.json` and regenerate) |
| EAS `projectId` | Run `eas init` / `eas project:init` in `mobile/` and let it write the ID |

You also need:

- **Google Play Console**: one-time US$25 registration fee, identity verification, and agreement to the Developer Distribution Agreement. New personal accounts may need 12 testers for 14 days before production access.
- **Apple Developer Program**: US$99/year, Apple ID + two-factor authentication. You may need to wait for enrolment approval. App Store Connect app record.
- **Upload keys**: Android upload keystore (or Play App Signing), iOS distribution certificate + provisioning profile managed by EAS (recommended).
- **Legal pages**: host `public/privacy.html` at a public HTTPS URL. A support page with an email is strongly recommended. If you publish in the EU/UK, check your local legal requirements yourself; this package is not legal advice.

## 2. Asset checklist

| Store | Field | File/dimensions |
| --- | --- | --- |
| Google Play | App icon | `assets/play-store-icon-512.png` — 512×512, 32-bit PNG, under 1 MB |
| Google Play | Feature graphic | `assets/feature-graphic-1024x500.png` — 1024×500, PNG, no transparency |
| Google Play | Phone screenshots | `screenshots/phone/01-home.png` … `08-settings.png` — 1080×1920 (8) |
| Google Play | 10-inch tablet screenshots | `screenshots/tablet/01-home.png` … `08-settings.png` — 1600×2560 (8) |
| Google Play | 7-inch tablet screenshots | Optional. The 8 `tablet/` images meet the aspect-ratio requirement for 10-inch; upload the same 8 for 7-inch if Play asks |
| App Store | App icon | `assets/app-store-icon-1024.png` — 1024×1024 PNG, RGB, **no alpha** |
| App Store | iPhone 6.7-inch screenshots | `screenshots/apple-phone/01-home.png` … `08-settings.png` — 1290×2796 (8) |
| App Store | iPad 12.9-inch screenshots | `screenshots/apple-tablet/01-home.png` … `08-settings.png` — 2048×2732 (8) |
| App Store | App preview video | Not required. None provided |
| Both | Privacy policy | `public/privacy.html` — host publicly |

Screenshot order and captions are listed at the bottom of [STORE-COPY.md](STORE-COPY.md). They show: home categories, category grid, Animal Voices quiz, Echo Pals, Picture Puzzle, Shape Nest, Balloon Pop and Settings. All app screens in them are real captures from the current build (with example stars/progress seeded).

## 3. Google Play Console — step by step

### 3.1 Account and app

1. Create an organisation or personal developer account at <https://play.google.com/console>. Complete identity and payments setup. Free apps still need a developer account.
2. **Create app**: app name **Learn & Play**; default language **English (United States)**; type **App**; pricing **Free**.
3. In **Dashboard → View tasks**, accept the developer programme policies and complete the app declarations below.
4. Under **Test and release → Testing → Internal testing**, upload the EAS-built AAB first and test with your own account before production.

### 3.2 App content / policy declarations

- **Privacy policy**: enter `https://metur100.github.io/tikitoo/privacy.html`.
- **App access**: all functionality is available without special access; no login or test account is needed.
- **Ads**: **No ads**.
- **In-app purchases**: none.
- **Content rating**: complete the questionnaire. Expected: Everyone / PEGI 3 / IARC equivalent. Answer no to violence, sexual content, profanity, controlled substances, gambling, user-generated content and unrestricted web access. The app opens only a link to its own privacy page from grown-up settings.
- **Target audience and content**: select the age groups that match **ages 3–6** (e.g. 3–5 and 6–8 on the Play age picker as available) and complete the **Families** declaration. Mark the app as designed for children. Confirm no ads, no data collection, no social features, no external purchases.
- **Data safety**: **Does your app collect or share user data? No.** No data types selected. No tracking. No third-party SDKs. No ads. Data is not collected, so encryption-in-transit is not applicable. Account deletion: no accounts; users can clear app data/history by clearing Android app storage or site data. Do not falsely declare analytics or crash logs — none are integrated.
- **Government app**: No.
- **Financial features / health**: No. Learn & Play is playful practice, not a health service.
- **News app**: No.
- **COVID-19 contact tracing**: No.
- **App categories**: **Education**; tags/type: educational games / kids learning if Play offers them. Do not select “Kids” as a category where it implies an age-inappropriate content type; the Families declaration handles child-directed status.

### 3.3 Main store listing

- **App name / title (30 max):** `Learn & Play Kids: 100 Games`
- **Short description (80 max):** `100 calm learning games for kids 3–6. Sounds, letters, numbers. Offline.`
- **Full description:** copy from [STORE-COPY.md](STORE-COPY.md) for EN, and the DE / BS versions for those locales.
- **Application icon:** `assets/play-store-icon-512.png`
- **Feature graphic:** `assets/feature-graphic-1024x500.png`
- **Screenshots:** phone `screenshots/phone/` and tablet `screenshots/tablet/`.
- **Contact details:** your support email, website and support URL (replace placeholders).
- Add **localizations** for **German (de-DE)** and **Bosnian (bs-BA)** using the DE and BS entries in `STORE-COPY.md`.

### 3.4 Build, signing and upload

The local debug-signed APK is **not** uploadable. Use an Android App Bundle signed by your own upload key.

Recommended path using EAS:

```bash
cd mobile
npx eas-cli login
npx eas-cli init                       # accepts projectId
# edit eas.json: set EXPO_PUBLIC_WEB_URL to YOUR deployed HTTPS site in preview + production
npx eas-cli build --platform android --profile production
npx eas-cli submit --platform android --profile production
```

- `eas.json` currently has placeholder `https://YOUR-DOMAIN.example/` for remote-mode builds on purpose. Replace it with your deployed HTTPS address (the repo includes a PWA; deploy it to Netlify/Cloudflare Pages/GitHub Pages) or set up offline EAS bundling.
- The `offline-android` EAS profile has no `EXPO_PUBLIC_WEB_URL`; it makes an **APK** for internal testing. To get a truly offline **AAB** via EAS cloud you must make `dist/` available to the cloud build (e.g. a `eas-build-post-install` hook that installs and builds the root web app, or commit the built `dist/`), then set the Android build type to `app-bundle`. This has not been verified in EAS cloud in this environment. The local `scripts/build-apk.ps1` proves the offline prebuild path works and produces a signed APK for local testing; it does not produce an upload AAB.
- **First-release alternative:** use production remote mode with your deployed PWA URL. Then the app is a WebView shell with Internet permission; the PWA caches the content after first load. It is not identical to the no-Internet sideload APK. Be accurate in the listing about “offline” if you choose this.
- In **Play Console → App integrity**, use Play App Signing. Keep your upload keystore safe and out of git.
- Upload the production AAB to **Production → Create new release**, add release notes from `STORE-COPY.md` → “What’s new”, review countries/pricing and roll out.

### 3.5 Google Play review risks / checks

- Family policy: target audience and Families questionnaire must be truthful. No ads/analytics/IAP are present.
- Privacy policy URL must be publicly reachable, not a placeholder.
- Don’t include unverifiable medical/therapy claims.
- If you use remote-URL mode, ensure the site is HTTPS and loads without a login.
- Store listing title and short description character counts have been validated; keep within 30 / 80 if you edit them.
- App bundle package must match a package you control. `com.learnandplay.kids` is reserved-looking only; confirm availability/ownership before publishing.
- The app includes a link to `privacy.html` in Settings → For grown-ups. Review whether your chosen target-audience/Families answers match that; Google Play normally allows privacy-policy links for parents.

## 4. App Store Connect — step by step

### 4.1 Apple account and app record

1. Enrol in the **Apple Developer Program** (<https://developer.apple.com/programs/>) using the Apple ID that will own the app. Complete agreements/tax/banking in App Store Connect as required (for a free app you still need the agreements accepted).
2. In **App Store Connect → Apps → + → New App**: platform **iOS**, name **Learn & Play** (display name inside the app may be Learn & Play; App Store name can differ — see listing), primary language **English (U.S.)**, **Bundle ID** matching `mobile/app.json` after you change it (suggested placeholder `com.learnandplay.kids`), **SKU** e.g. `pippity-001`, user access Full.
3. The app name shown on the device is **Learn & Play**; the App Store listing name field can use **Learn & Play Kids: 100 Games** (30 chars, checked).
4. In **App Information** choose primary category **Education**. You can leave secondary empty. Kids Category is optional and has extra rules: if you select it, the privacy-page link in grown-up settings should be behind a parental gate (see risks). For a first submission, Education + age rating 4+ is the safer route.

### 4.2 Version information (version 3.0.0)

- **Subtitle:** `Calm learning games, ages 3–6` (29 chars)
- **Promotional text:** from `STORE-COPY.md`
- **Description:** English full description from `STORE-COPY.md`; add German/Bosnian localisations if App Store Connect offers them (German is widely supported; Bosnian availability varies by storefront/UI version).
- **Keywords:** English list from `STORE-COPY.md` (92/100 chars). DE and BS lists are also validated ≤100.
- **Support URL / Marketing URL / Privacy Policy URL:** replace placeholders. Privacy policy must be live.
- **Category:** Education · **Age Rating:** 4+ (answer content questionnaire; no objectionable content).
- **App Icon:** `assets/app-store-icon-1024.png` (1024×1024, RGB, no alpha).
- **iPhone screenshots:** `screenshots/apple-phone/` (1290×2796). **iPad screenshots:** `screenshots/apple-tablet/` (2048×2732).
- **App Preview:** none.
- **Content Rights:** does the app contain third-party content? Yes — CC0 animal recordings and OFL fonts (check “contains third-party content” and describe: CC0 animal sounds, OFL Fredoka/Nunito fonts, original art). Neural voice licence should be confirmed before release.
- **Age Rating 4+** content answers: no violence, sexual content, profanity, drugs, gambling, unrestricted web access, user-generated content or ads. Link to privacy policy in Settings is a controlled support page, not a browser.

### 4.3 App Privacy — Data Not Collected

In **App Privacy → Get Started**:

- “Do you or your third-party partners collect data from this app?” → **No**.
- **Data Not Collected**; no Tracking; no third-party analytics/ads SDKs. The app stores language, sound, voice speed and stars locally on the device. That is not data collection transmitted off-device.
- If you later add analytics/crash reporting, update this and Play Data safety before shipping that build.

### 4.4 Build and upload for iOS

You cannot build iOS from Windows. Use EAS cloud build or a Mac:

```bash
cd mobile
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform ios --profile production
npx eas-cli submit --platform ios --profile production
```

- Set `EXPO_PUBLIC_WEB_URL` to your deployed HTTPS site for the iOS remote-URL shell; current `eas.json` has a placeholder that you must replace. Without a reachable URL the iOS app will show the retry screen.
- You need an Apple distribution certificate and provisioning profile; EAS can generate/manage them with your Apple ID.
- App Store Connect build number: EAS auto-increments with `autoIncrement: true` in production profile. `app.json` version is 3.0.0.
- After the build appears in TestFlight, test on a physical iPhone and iPad before submitting to review.
- **Minimum functionality risk:** App Review Guideline 4.2 can reject apps that are just a repackaged website/WebView. This shell is interactive and (on Android) offline, but it is still a WebView wrapper. If rejected, add native-quality functionality (offline iOS bundle, local notifications, native sharing/settings, etc.) or consider a native build. No guarantee of approval is implied.
- **iOS offline:** not implemented/verified. Do not claim “fully offline iOS” in metadata until the bundle is embedded and tested.

### 4.5 App Review notes

A suggested note (fill the URL first):

> Learn & Play is a calm play-and-practice app for ages 3–6. No account or login is required. There are no ads, analytics, tracking, purchases or user-generated content. Settings are available from the gear icon: English/German/Bosnian, sound on/off and 3 voice speeds. “For grown-ups” contains co-play tips and a link to the privacy policy at [URL]. Android build is offline; iOS build loads the HTTPS web app at [URL]. Contact: [SUPPORT EMAIL].

## 5. Privacy/data-safety answers at a glance

| Question | Answer |
| --- | --- |
| Collects personal data? | **No** |
| Shares data with third parties? | **No** |
| Uses advertising ID? | **No** |
| Tracks across apps/websites? | **No** |
| Accounts / sign-in? | **No** |
| In-app purchases? | **None** |
| Third-party ads/analytics SDKs? | **None** |
| Data stored locally | chosen language, sound on/off, voice speed, stars per game. Clear by clearing app/site data. |
| Internet | Offline APK: no Internet permission. Web/remote shell: technically requests the host when loading; standard server logs may include an IP address. PWA caches assets as a service worker. |
| External links | Privacy page opened from Settings. Not open web browsing. |

## 6. Release notes for 3.0.0

Use the three bullets from `STORE-COPY.md` / `listing.json` (“What’s new — version 3.0.0”) directly in the store forms:

- **EN:** New 3.0: a fresh name and design — 10 categories, 100 games, real animal-only recordings, no automatic spoken intros, rising balloons that pop, more animation, clearer sound and settings buttons, full-screen Android, and fixed privacy back navigation.
- **DE:** Neu in 3.0: neuer Name und neues Design — 10 Kategorien, 100 Spiele, echte Tierlaute ohne Ansagen, keine automatischen Sprach-Intros, aufsteigende Ballons, mehr Animation, klarere Ton- und Einstellungsknöpfe, Android-Vollbild und reparierte Zurück-Navigation im Datenschutz.
- **BS:** Novo u 3.0: novo ime i dizajn — 10 kategorija, 100 igara, pravi glasovi životinja bez najava, bez automatskih govornih uvoda, baloni koji lete odozdo i pucaju, više animacija, jasniji zvuk i postavke, Android cijeli ekran i popravljen povratak iz privatnosti.

## 7. Final pre-submission checklist

### Product / content

- [ ] Confirm “Learn & Play” trademark and store-name availability in your territories.
- [ ] Confirm commercial licence for neural voice clips (or replace with licensed/own recordings); regenerate voice pack/manifest if you change it.
- [ ] Update bundle ID (`com.learnandplay.kids`) if needed in `mobile/app.json`; update EAS project ID.
- [ ] Confirm every game/level is appropriate for ages 3–6 in EN, DE and BS; have a native speaker proofread the UI/localisation.
- [ ] Confirm no broken UI in all three languages, on a small phone, a tall phone and a tablet.
- [ ] Keep the “playful practice, not therapy/diagnosis” disclaimer in the listing.

### Android

- [ ] Create Play Console account and app record.
- [ ] Replace all placeholders in listing, privacy page and console.
- [ ] Upload the 512 icon, 1024×500 feature graphic, 8 phone and 8 tablet screenshots.
- [ ] Complete App content/Families/Data safety/content rating; mark target audience children 3–6.
- [ ] Build a **production-signed AAB** (EAS or Gradle) — **not** the debug APK.
- [ ] Test the AAB via Internal testing on a physical device and emulator.
- [ ] Commit privacy policy to a public HTTPS URL and test that link.
- [ ] Submit with staged rollout (e.g. 20% first).

### iOS

- [ ] Apple Developer Program enrolment active; agreements/tax set up.
- [ ] Create App Store Connect app record with final bundle ID.
- [ ] Replace `EXPO_PUBLIC_WEB_URL` in `mobile/eas.json` with your real URL, or complete offline iOS bundling.
- [ ] Build + upload iOS build via EAS or Xcode; confirm TestFlight installs on iPhone and iPad.
- [ ] App Privacy → Data Not Collected; age rating 4+; primary category Education.
- [ ] Upload 1024 icon, 8 iPhone and 8 iPad screenshots, copy, keywords and links.
- [ ] Verify all external links (privacy page) and any parental-gate/Kids Category requirements.
- [ ] Test on physical iPhone and iPad; submit with App Review notes.
- [ ] Decide whether to add offline iOS bundling before release; do not claim full offline if using remote mode.

### After release

- [ ] Respond to support/privacy emails promptly; keep the privacy page date/URL stable.
- [ ] Keep version/build numbers increasing; update release notes and re-test signing.
- [ ] Re-check voice/audio licences whenever the voice pack changes.
- [ ] Update store screenshots if UI changes.

## 8. Test evidence for this build

- Web typecheck and production build pass.
- Phone and tablet layouts checked at 360×640, 390×688, 390×844, 600×960, 768×1024 and 1280×800: no page scroll (root scrollHeight equals viewport), game stage fits.
- Automated interaction checks: category chooser fits, settings (language/sound/3 speeds), exit confirmation, hardware-back bridge, drag-and-drop (puzzle, shapes, story, letters, food, pattern, math), tap fallbacks, animal quiz, Echo Pals sequence, Memory pair, Balloon Pop pop-and-reveal, Pip’s Path solution, Music Pals worlds, Sticker Studio scenes, Coloring completion, Cloud Hop start/move.
- Voice pack regenerated: **288 clips** for 3 languages (short intros, vocabulary, numbers, math helpers); **12 real CC0 animal recordings** replace synthesized animal speech; all clips trimmed and normalised.
- No old “praise/correct”/syllable/animal-TTS clips are present in the built bundle.
- Final APK (`release/LearnAndPlay-3.0.0.apk`, 49.96 MB, SHA-256 `BEA9039BDF1D13B3BA58070A71FC866B88B86AB2AD9352F63A58C1C15578B7CB`) was installed on an Android 17 emulator in airplane mode. Launched to the category home, opened Animal Voices quiz, dragged a Picture Puzzle piece into place with touch, opened Settings, confirmed the Leave game dialog via hardware Back, navigated category→root with hardware Back, and exited to the launcher at root. No user permissions, no INTERNET; `apksigner` v2 valid with the debug certificate. It is a **test-signed APK**, not an upload artifact. See `release/README.md` for the full evidence and screenshots.

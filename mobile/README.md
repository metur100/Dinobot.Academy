# Learn & Play — Android APK + iOS/Android React Native shell

This folder is an Expo React Native WebView shell around the **Learn & Play** web app. The offline Android build embeds the whole web app in the APK: 100 games in 10 categories, the bundled voice clips, 12 real animal sounds and the privacy page all work without internet.

## Ready APK

The test APK is at [`../release/LearnAndPlay-3.0.0.apk`](../release/LearnAndPlay-3.0.0.apk). See [`../release/README.md`](../release/README.md) for its size, SHA-256 and device test record.

- Package `com.learnandplay.kids` (placeholder — use one you own for a store release), version **3.0.0** (versionCode **3**), min Android 7.0 (API 24), target API 36.
- Architectures: `arm64-v8a`, `armeabi-v7a`, `x86_64`.
- **Permissions:** none — the offline APK does not request Internet, storage, location or microphone permission.
- **Signing:** local Android debug keystore (v2). It is installable for testing/sideloading; this is **not** a Play Store upload key. Use EAS with your own production keystore and an AAB for a store build.
- **Offline:** all web assets, art, voice clips, animal recordings and the privacy page are bundled. Android defaults to `file:///android_asset/web/index.html` when no `EXPO_PUBLIC_WEB_URL` is set.
- **Full-screen:** `expo-navigation-bar` hides the Android navigation bar and `expo-status-bar` hides the status bar on Android. The bars are re-hidden when the app becomes active again. Only a small top/bottom safety margin remains for camera cutouts and rounded corners.
- **Privacy back:** the privacy page links back to `./index.html` and handles the `tala-request-back` hardware-back event. The React Native shell only bridges the hardware back; it no longer traps the user in WebView history.

To install manually on a phone, copy the APK, allow “Install unknown apps” for your file manager if asked, and open it. Or with adb:

```powershell
adb install -r release/LearnAndPlay-3.0.0.apk
```

## Rebuilding the APK locally

Requirements: Node.js 20+, JDK 17 or 21, Android SDK with platform/build-tools 37 and NDK 27.1.12297006 (Android Studio can install these), `npm install` in both the project root and `mobile/`, plus ffmpeg on PATH only if you regenerate audio.

From the project root:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/build-apk.ps1
```

The script:

1. builds the web app (`npm run build`);
2. stages `mobile/` and `dist/` in a temporary one-letter root folder (`C:\a` … `C:\z`) — React Native's NDK object paths exceed the 260-character Windows limit under a normal user profile path;
3. runs `expo prebuild`, applying [`plugins/with-pippity-android.cjs`](plugins/with-pippity-android.cjs), which embeds `dist/` into `android/app/src/main/assets/web`, strips unused permissions, disables cloud backup and handles the offline/remote permission split;
4. compiles the release APK for `arm64-v8a,armeabi-v7a,x86_64` and copies it to `release/LearnAndPlay-3.0.0.apk`.

The generated `android/` folder is ignored; Expo's prebuild regenerates it. First compile takes roughly 8–10 minutes while Gradle/NDK caches fill. Optional parameters: `-OutputName "LearnAndPlay-3.0.1.apk"`, `-Architectures "arm64-v8a"`.

The script always produces the **embedded offline** APK: it removes `EXPO_PUBLIC_WEB_URL` from its environment and excludes any local `.env`.

## Bundled/remote modes and back behaviour

- **Default Android release (offline):** no `EXPO_PUBLIC_WEB_URL` → loads the bundled file and requests no Internet permission. The service worker is not registered on `file:` pages.
- **Remote mode (iOS, Expo Go, or EAS remote profiles):** set `EXPO_PUBLIC_WEB_URL` to your deployed web app URL. Expo CLI loads `.env` during build/dev; EAS loads env from `eas.json`. The plugin then keeps `INTERNET`. Current `eas.json` remote/preview/production values are the placeholder `https://YOUR-DOMAIN.example/` — **replace with your own deployed HTTPS URL** before building. `offline-android` has no URL and produces an internal APK.
- **Back button:** Android hardware back is injected into the web app as `tala-request-back`. Inside a game the web app asks “Leave game?”, from a category it returns home, and from the root it posts `exit-app` so the React Native `onMessage` handler can exit. On the privacy page the page itself handles the same event and returns to the app. The on-screen home arrow opens the same exit confirmation.
- **iOS:** currently remote-URL only (loads your deployed PWA); no iOS build was made or tested on this Windows machine. True offline iOS bundling remains future work. See [store/PUBLISHING.md](../store/PUBLISHING.md).

This is a **React Native WebView shell**, not a native rewrite of each game. It is the quickest way to keep web and store builds in sync. For native haptics or App Store minimum-functionality concerns, see the publishing guide's risks section.

## Development with a live URL

```bash
cd mobile
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run start
```

Then press `a` for Android or `i` for iOS (macOS), or scan the QR code. `react-native-webview` is included in Expo Go, or use a development build. Set `.env`'s `EXPO_PUBLIC_WEB_URL` to your deployed Learn & Play site. For offline Android behaviour use the local build script above; it always embeds the web build.

## Store builds (EAS)

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform android --profile preview       # internal APK, remote-URL mode
npx eas-cli build --profile production --platform all         # store binaries, remote URL
npx eas-cli submit --platform ios                             # after App Store Connect setup
npx eas-cli submit --platform android                         # after Play Console setup
```

Before submitting:

1. Change `android.package` / `ios.bundleIdentifier` (`com.learnandplay.kids` is a placeholder) and set a real EAS `projectId`.
2. Replace `https://YOUR-DOMAIN.example/` in `mobile/eas.json` with your deployed HTTPS URL (or finish an offline EAS bundling strategy as described in the publishing guide).
3. Use your own production signing key/Play App Signing (never the debug keystore included in the local test APK).
4. Complete [the pre-submission checklist](../store/PUBLISHING.md#7-final-pre-submission-checklist).
5. Test on physical Android and iOS devices. Only Android emulator testing has been done for the offline APK; iOS not built/tested.

For a fully offline **EAS cloud** Android App Bundle, `dist/` must be built/available during the cloud build and the Android profile must output an app-bundle — the local script proves the prebuild/embedding flow, but EAS cloud bundling was not verified here. The `offline-android` profile currently outputs an internal APK. See `store/PUBLISHING.md` for details.

Contact and support: **Medin Turkes · certidevelopment@gmail.com**.

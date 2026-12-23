# Tala & Tiko — iOS + Android shell (React Native / Expo)

This folder is a small React Native app that wraps the deployed Tala & Tiko web app with a native shell. It uses one `WebView`, so the PWA and both app-store builds stay in sync. It includes:

- safe-area handling and a light status bar,
- a warm loading state,
- a friendly error screen with “Try again” when offline or unreachable,
- external links opened by the OS browser,
- Android hardware-back handling when the web view has history.

## Requirements

- Node.js 20+
- Expo Go for quick device testing, or a development build for `react-native-webview`
- EAS CLI + an Expo account for cloud builds
- macOS + Xcode for iOS local builds; Android Studio for Android local builds

## First run

```bash
cd mobile
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run start
```

Then press `a` for Android or `i` for iOS (macOS), or scan the QR code with Expo Go. For `react-native-webview`, use a development build (`npx expo run:android` / `npx expo run:ios`) or an EAS preview build.

## Pointing the shell at your deployment

The default URL is:

```
https://metur100.github.io/Dinobot.Academy/
```

Change `EXPO_PUBLIC_WEB_URL` in `.env` (local builds) and in `eas.json` (EAS builds) to your production URL after the GitHub Pages workflow finishes, or to your own domain. The web app is built with relative asset paths, so it works from a root domain or a sub-path.

## Building

```bash
npx eas-cli login
npx eas-cli build --profile preview --platform android   # internal APK
npx eas-cli build --profile production --platform all    # store binaries
npx eas-cli submit --platform ios                        # after App Store Connect setup
npx eas-cli submit --platform android                    # after Play Console setup
```

Before submitting:

1. Change `android.package`, `ios.bundleIdentifier` and the EAS `projectId` to values you own.
2. Run through the [pre-submission checklist](../docs/LAUNCH-NOTES.md#8-pre-submission-checklist).
3. Test on physical iOS and Android devices; this shell has not been built on-device from the Windows development environment.

## Scope note

This is a **React Native shell around the web app**, not a native rewrite of each game. That keeps one content source and is fine for a first store release. If you later need fully offline launch, haptics or game-centre features, bundle `../dist` inside the app (or port the components to React Native primitives) and use the platform-neutral data in `../src/data`.

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  AppState,
  BackHandler,
  Platform,
  Pressable,
  SafeAreaView,
  StatusBar as RNStatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { NavigationBar } from "expo-navigation-bar";
import { WebView } from "react-native-webview";
import { ExpoSpeechRecognitionModule } from "expo-speech-recognition";
import { Paths } from "expo-file-system";

/**
 * Tikitoo — React Native (Expo) shell for iOS and Android.
 *
 * The games, artwork and voice pack are the same offline-ready web app in
 * ../dist. The shell adds what a WebView cannot do alone: the system speech
 * recognizer for the speaking games (bridged as `bb-stt` events).
 */
const FALLBACK_URL = "https://metur100.github.io/tikitoo/app/";
const envUrl = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
  ?.EXPO_PUBLIC_WEB_URL;
const WEB_URL = envUrl && /^https?:\/\//.test(envUrl) ? envUrl : FALLBACK_URL;
const WEB_ORIGIN = WEB_URL.match(/^https?:\/\/[^/]+/)?.[0] ?? WEB_URL;

// Android APKs built with scripts/build-apk.ps1 include ../dist in
// android/app/src/main/assets/web. Loading those files directly makes the APK
// fully offline. An explicit EXPO_PUBLIC_WEB_URL still wins (remote mode).
const BUNDLED_ANDROID_URL = "file:///android_asset/web/index.html";
const BUNDLED_ANDROID_PREFIX = "file:///android_asset/web/";
const REMOTE = !!(envUrl && /^https?:\/\//.test(envUrl));
const USE_BUNDLED_ANDROID = Platform.OS === "android" && !REMOTE;
// iOS builds carry the same files in the app bundle (Tikitoo.app/web), copied
// by plugins/with-pippity-android.cjs, so the iPhone/iPad app is offline too.
const IOS_BUNDLE = (() => {
  if (Platform.OS !== "ios" || REMOTE) return null;
  try {
    const uri = Paths.bundle.uri;
    return uri.endsWith("/") ? uri : `${uri}/`;
  } catch {
    return null;
  }
})();
const BUNDLED_IOS_PREFIX = IOS_BUNDLE ? `${IOS_BUNDLE}web/` : null;
const SOURCE_URL = USE_BUNDLED_ANDROID
  ? BUNDLED_ANDROID_URL
  : BUNDLED_IOS_PREFIX
    ? `${BUNDLED_IOS_PREFIX}index.html`
    : WEB_URL;
// The Android app is fully immersive: status and navigation bars are hidden.
// Only a small safety margin remains for rounded corners / camera cutouts.
const ANDROID_INSETS =
  Platform.OS === "android"
    ? { paddingTop: 20, paddingBottom: 8 }
    : null;

/** Tells the page a native recognizer is present, before the app script runs. */
const BEFORE_LOAD = "window.__BB_NATIVE_STT = true; true;";

type SttMsg = { type: "stt-start"; lang: string; hints?: string[] } | { type: "stt-stop" } | { type: "stt-abort" };

export default function App() {
  const webRef = useRef<any>(null);
  const sttLang = useRef("en-US");
  const sttHints = useRef<string[]>([]);
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (Platform.OS === "android") {
      const hideBars = () => {
        NavigationBar.setHidden(true);
        RNStatusBar.setHidden(true, "fade");
      };
      hideBars();
      // Re-assert after transient system gestures, notifications or app resume.
      const sub = AppState.addEventListener("change", (state) => {
        if (state === "active") hideBars();
      });
      return () => sub.remove();
    }
  }, []);

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      // Let the web app decide: it asks before leaving a game, goes back from
      // a category, or posts `exit-app` when the child is on the root screen.
      if (failed) return false;
      webRef.current?.injectJavaScript(
        "window.dispatchEvent(new Event('tala-request-back')); true;"
      );
      return true;
    });
    return () => subscription.remove();
  }, [failed]);

  const toPage = useCallback((detail: object) => {
    webRef.current?.injectJavaScript(
      `window.dispatchEvent(new CustomEvent("bb-stt", { detail: ${JSON.stringify(detail)} })); true;`
    );
  }, []);

  const startStt = useCallback((lang: string) => {
    sttLang.current = lang;
    ExpoSpeechRecognitionModule.start({
      lang,
      interimResults: true,
      maxAlternatives: 5,
      continuous: false,
      contextualStrings: sttHints.current,
      volumeChangeEventOptions: { enabled: true, intervalMillis: 120 },
      androidIntentOptions: { EXTRA_LANGUAGE_MODEL: "web_search" },
    });
  }, []);

  // Speech recognition events go straight into the page.
  useEffect(() => {
    const subs = [
      ExpoSpeechRecognitionModule.addListener("result", (e) => {
        toPage({ type: "result", isFinal: e.isFinal, transcripts: e.results.map((r) => r.transcript).filter(Boolean) });
      }),
      ExpoSpeechRecognitionModule.addListener("error", (e) => {
        // Bosnian is not offered everywhere: Croatian understands the same words.
        if (e.error === "language-not-supported" && sttLang.current === "bs-BA") { startStt("hr-HR"); return; }
        toPage({ type: "error", error: e.error });
      }),
      ExpoSpeechRecognitionModule.addListener("nomatch", () => toPage({ type: "error", error: "nomatch" })),
      ExpoSpeechRecognitionModule.addListener("end", () => toPage({ type: "end" })),
      ExpoSpeechRecognitionModule.addListener("volumechange", (e) => toPage({ type: "level", level: e.value })),
    ];
    return () => subs.forEach((sub) => sub.remove());
  }, [toPage, startStt]);

  const onSttMessage = useCallback(async (msg: SttMsg) => {
    if (msg.type === "stt-start") {
      try {
        const perm = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (!perm.granted) { toPage({ type: "error", error: "not-allowed" }); return; }
        if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) { toPage({ type: "error", error: "service-not-allowed" }); return; }
        sttHints.current = msg.hints ?? [];
        startStt(msg.lang);
      } catch {
        toPage({ type: "error", error: "unknown" });
      }
    } else if (msg.type === "stt-stop") {
      ExpoSpeechRecognitionModule.stop();
    } else if (msg.type === "stt-abort") {
      ExpoSpeechRecognitionModule.abort();
    }
  }, [toPage, startStt]);

  const retry = useCallback(() => {
    setFailed(false);
    setLoading(true);
    setReloadKey((n) => n + 1);
  }, []);

  return (
      <SafeAreaView style={[styles.safe, ANDROID_INSETS]}>
        <NavigationBar hidden style="light" />
        <StatusBar hidden={Platform.OS === "android"} style="dark" />
        <View style={styles.shell}>
          <WebView
            key={`${reloadKey}-${SOURCE_URL}`}
            ref={webRef}
            source={{ uri: SOURCE_URL }}
            style={styles.webview}
            containerStyle={styles.webviewContainer}
            originWhitelist={["*"]}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            allowFileAccess
            allowFileAccessFromFileURLs
            allowingReadAccessToURL={BUNDLED_IOS_PREFIX ?? undefined}
            allowUniversalAccessFromFileURLs
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            mediaCapturePermissionGrantType="grant"
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures={false}
            overScrollMode="never"
            bounces={false}
            injectedJavaScriptBeforeContentLoaded={BEFORE_LOAD}
            onMessage={(event) => {
              const data = event.nativeEvent.data;
              if (data === "exit-app" && Platform.OS === "android") {
                BackHandler.exitApp();
                return;
              }
              if (data === "app-ready") { setLoading(false); return; }
              if (data.startsWith("{")) {
                try {
                  const msg = JSON.parse(data) as SttMsg;
                  if (msg && typeof msg.type === "string" && msg.type.startsWith("stt-")) void onSttMessage(msg);
                } catch {
                  // not ours
                }
              }
            }}
            contentInsetAdjustmentBehavior="never"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setTimeout(() => setLoading(false), 6000)}
            onError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onHttpError={() => {
              setLoading(false);
              setFailed(true);
            }}
            onShouldStartLoadWithRequest={(request) => {
              const url = request.url;
              if (
                url.startsWith(WEB_ORIGIN) ||
                url.startsWith(BUNDLED_ANDROID_PREFIX) ||
                (BUNDLED_IOS_PREFIX !== null && url.startsWith(BUNDLED_IOS_PREFIX)) ||
                url.startsWith("about:") ||
                url.startsWith("data:") ||
                url.startsWith("blob:")
              ) {
                return true;
              }
              // Kids-category rule: never leave the app (mail, browser, store) without a
              // parental gate. External links simply do nothing; addresses stay readable.
              return false;
            }}
          />

          {loading && !failed && (
            <View style={styles.loading} pointerEvents="none">
              <Image source={require("./assets/icon.png")} style={styles.loadingBee} />
              <Text style={styles.loadingTitle}>Tikitoo</Text>
              <ActivityIndicator size="large" color="#E0A23A" />
            </View>
          )}

          {failed && (
            <View style={styles.error} accessibilityRole="alert">
              <View style={styles.errorBadge}>
                <Text style={styles.errorBadgeText}>✦</Text>
              </View>
              <Text style={styles.errorTitle}>Tikitoo</Text>
              <Text style={styles.errorText}>
                We couldn&apos;t reach the games. Please check your internet connection and try again.
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Try again"
                onPress={retry}
                style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}
              >
                <Text style={styles.buttonText}>Try again</Text>
              </Pressable>
            </View>
          )}
        </View>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FBF3E4" },
  shell: { flex: 1, backgroundColor: "#FBF3E4" },
  webviewContainer: { flex: 1, backgroundColor: "#FBF3E4" },
  webview: { flex: 1, backgroundColor: "#FBF3E4" },
  loading: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 28,
    backgroundColor: "#FBF3E4",
  },
  loadingBee: { width: 120, height: 120, borderRadius: 30 },
  loadingTitle: { marginTop: 4, marginBottom: 10, color: "#5A3E2E", fontSize: 30, fontWeight: "800" },
  loadingText: { color: "#6F667D", fontSize: 16, fontWeight: "600" },
  error: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 32,
    backgroundColor: "#FBF3E4",
  },
  errorBadge: {
    width: 76,
    height: 76,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 26,
    backgroundColor: "#7CC8E0",
  },
  errorBadgeText: { color: "#F8CD62", fontSize: 42, fontWeight: "700" },
  errorTitle: { marginTop: 6, color: "#443D50", fontSize: 28, fontWeight: "700", textAlign: "center" },
  errorText: { maxWidth: 340, color: "#6F667D", fontSize: 16, fontWeight: "600", lineHeight: 24, textAlign: "center" },
  button: {
    marginTop: 8,
    minHeight: 54,
    paddingHorizontal: 30,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: "#EF8C76",
  },
  buttonPressed: { opacity: 0.82, transform: [{ scale: 0.98 }] },
  buttonText: { color: "#FFFFFF", fontSize: 17, fontWeight: "800" },
});

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  AppState,
  BackHandler,
  Linking,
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

/**
 * Pippity — React Native (Expo) shell for iOS and Android.
 *
 * The games, artwork and voice pack are the same offline-ready web app in
 * ../dist, deployed to the URL below. Keeping one codebase means the PWA and
 * both app-store builds stay in sync. Set EXPO_PUBLIC_WEB_URL to your own
 * deployed URL after publishing (see README.md).
 */
const FALLBACK_URL = "https://metur100.github.io/Dinobot.Academy/";
const envUrl = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env
  ?.EXPO_PUBLIC_WEB_URL;
const WEB_URL = envUrl && /^https?:\/\//.test(envUrl) ? envUrl : FALLBACK_URL;
const WEB_ORIGIN = WEB_URL.match(/^https?:\/\/[^/]+/)?.[0] ?? WEB_URL;

// Android APKs built with scripts/build-apk.ps1 include ../dist in
// android/app/src/main/assets/web. Loading those files directly makes the APK
// fully offline. An explicit EXPO_PUBLIC_WEB_URL still wins (remote mode).
const BUNDLED_ANDROID_URL = "file:///android_asset/web/index.html";
const BUNDLED_ANDROID_PREFIX = "file:///android_asset/web/";
const USE_BUNDLED_ANDROID = Platform.OS === "android" && !(envUrl && /^https?:\/\//.test(envUrl));
const SOURCE_URL = USE_BUNDLED_ANDROID ? BUNDLED_ANDROID_URL : WEB_URL;
// The Android app is fully immersive: status and navigation bars are hidden.
// Only a small safety margin remains for rounded corners / camera cutouts.
const ANDROID_INSETS =
  Platform.OS === "android"
    ? { paddingTop: 20, paddingBottom: 8 }
    : null;

export default function App() {
  const webRef = useRef<any>(null);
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
            allowUniversalAccessFromFileURLs
            allowsInlineMediaPlayback
            mediaPlaybackRequiresUserAction={false}
            mediaCapturePermissionGrantType="grant"
            setSupportMultipleWindows={false}
            allowsBackForwardNavigationGestures={false}
            overScrollMode="never"
            bounces={false}
            onMessage={(event) => {
              if (event.nativeEvent.data === "exit-app" && Platform.OS === "android") {
                BackHandler.exitApp();
              }
            }}
            contentInsetAdjustmentBehavior="never"
            onLoadStart={() => setLoading(true)}
            onLoadEnd={() => setLoading(false)}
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
                url.startsWith("about:") ||
                url.startsWith("data:") ||
                url.startsWith("blob:")
              ) {
                return true;
              }
              Linking.openURL(url).catch(() => undefined);
              return false;
            }}
          />

          {loading && !failed && (
            <View style={styles.loading} pointerEvents="none">
              <ActivityIndicator size="large" color="#EF8C76" />
              <Text style={styles.loadingTitle}>Pippity</Text>
              <Text style={styles.loadingText}>Getting your games ready…</Text>
            </View>
          )}

          {failed && (
            <View style={styles.error} accessibilityRole="alert">
              <View style={styles.errorBadge}>
                <Text style={styles.errorBadgeText}>✦</Text>
              </View>
              <Text style={styles.errorTitle}>Pippity</Text>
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
  safe: { flex: 1, backgroundColor: "#FFF8EE" },
  shell: { flex: 1, backgroundColor: "#FFF8EE" },
  webviewContainer: { flex: 1, backgroundColor: "#FFF8EE" },
  webview: { flex: 1, backgroundColor: "#FFF8EE" },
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
    backgroundColor: "#FFF8EE",
  },
  loadingTitle: { marginTop: 8, color: "#443D50", fontSize: 26, fontWeight: "700" },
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
    backgroundColor: "#FFF8EE",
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

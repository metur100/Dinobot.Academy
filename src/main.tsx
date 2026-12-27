import React from "react";
import ReactDOM from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import App from "./App";
import "./index.css";
import "./game-styles.css";
import "./expansion.css";
import "./playroom.css";
import "./babble.css";
import "./cozy.css";
import { sounds } from "./audio/sound";

// The Android APK already adds the system-bar insets in its native shell.
// Marking file:// pages avoids counting the device safe area twice.
if (location.protocol === "file:") {
  document.documentElement.classList.add("native-shell");
}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Let the app shell drop its loading screen once the first screen has painted.
requestAnimationFrame(() => requestAnimationFrame(() => {
  try {
    (window as Window & { ReactNativeWebView?: { postMessage: (m: string) => void } }).ReactNativeWebView?.postMessage("app-ready");
  } catch {
    // not inside the app shell
  }
}));

// The PWA update worker only applies to the web build. The bundled Android
// assets load from file:// and do not use a service worker.
if (location.protocol !== "file:" && "serviceWorker" in navigator) {
  registerSW({ immediate: true });
}

// Mobile browsers start audio suspended; wake it inside the first user gesture.
const unlock = () => {
  sounds.unlock();
  window.removeEventListener("pointerdown", unlock);
  window.removeEventListener("keydown", unlock);
};
window.addEventListener("pointerdown", unlock, { passive: true });
window.addEventListener("keydown", unlock);

const fs = require("fs");
const path = require("path");
const { withAndroidManifest, withDangerousMod } = require("@expo/config-plugins");

/**
 * Build-time Android hardening for Pippity:
 *  - strip unused storage / overlay / vibration permissions,
 *  - disable cloud backup of local play data,
 *  - embed the built web app (../dist) into android/app/src/main/assets/web,
 *    so the APK plays completely offline.
 */
module.exports = function withPippityAndroid(config) {
  config = withAndroidManifest(config, (cfg) => {
    const manifest = cfg.modResults.manifest;
    // A remote-URL build needs INTERNET; the default bundled APK does not.
    // The offline build therefore requests no network permission at all.
    const remoteMode = /^https?:\/\//.test(process.env.EXPO_PUBLIC_WEB_URL || "");
    const blocked = remoteMode
      ? /(READ|WRITE)_EXTERNAL_STORAGE|SYSTEM_ALERT_WINDOW|VIBRATE/
      : /(READ|WRITE)_EXTERNAL_STORAGE|SYSTEM_ALERT_WINDOW|VIBRATE|INTERNET/;
    manifest["uses-permission"] = (manifest["uses-permission"] || []).filter(
      (p) => !blocked.test(p.$?.["android:name"] || "")
    );
    // Some transitive libraries add legacy storage permissions with
    // maxSdkVersion=32. Explicit removal markers keep even those out of the
    // merged manifest and the app-store permission listing.
    const removals = [
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
    ];
    if (!remoteMode) removals.push("android.permission.INTERNET");
    for (const name of removals) {
      manifest["uses-permission"].push({
        $: { "android:name": name, "tools:node": "remove" },
      });
    }
    const app = manifest.application?.[0];
    if (app) {
      app.$ = app.$ || {};
      app.$["android:allowBackup"] = "false";
    }
    return cfg;
  });

  config = withDangerousMod(config, [
    "android",
    async (cfg) => {
      const mobileRoot = path.resolve(__dirname, "..");
      const dist = path.resolve(mobileRoot, "..", "dist");
      if (!fs.existsSync(path.join(dist, "index.html"))) {
        throw new Error("Web build not found. Run `npm run build` in the project root before prebuilding.");
      }
      const destination = path.join(cfg.modRequest.platformProjectRoot, "app", "src", "main", "assets", "web");
      fs.rmSync(destination, { recursive: true, force: true });
      fs.mkdirSync(path.dirname(destination), { recursive: true });
      fs.cpSync(dist, destination, { recursive: true });
      return cfg;
    },
  ]);

  return config;
};

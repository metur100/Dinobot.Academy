const fs = require("fs");
const path = require("path");
const { withAndroidManifest, withDangerousMod, withXcodeProject, IOSConfig } = require("@expo/config-plugins");

/**
 * Build-time Android hardening for Pippity:
 *  - strip unused storage / overlay / vibration permissions,
 *  - disable cloud backup of local play data,
 *  - embed the built web app (../dist) into android/app/src/main/assets/web,
 *    so the APK plays completely offline,
 *  - iOS: copy the same web app into the app bundle (<App>.app/web) as a folder
 *    reference, so the iPhone/iPad app is offline too (loaded via Paths.bundle).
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

  // ---------- iOS: bundle ../dist as <App>/web ----------
  const copyDist = (destination) => {
    const dist = path.resolve(__dirname, "..", "..", "dist");
    if (!fs.existsSync(path.join(dist, "index.html"))) {
      throw new Error("Web build not found. Run `npm run build` in the project root before prebuilding.");
    }
    fs.rmSync(destination, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(destination), { recursive: true });
    fs.cpSync(dist, destination, { recursive: true });
  };
  config = withDangerousMod(config, [
    "ios",
    async (cfg) => {
      const projectName = cfg.modRequest.projectName;
      copyDist(path.join(cfg.modRequest.platformProjectRoot, projectName, "web"));
      return cfg;
    },
  ]);
  const isWebRef = (r) => r && typeof r === "object" && (String(r.name).replace(/"/g, "") === "web" || /(^|\/)web$/.test(String(r.path).replace(/"/g, "")));
  config = withXcodeProject(config, (cfg) => {
    const project = cfg.modResults;
    const projectName = cfg.modRequest.projectName;
    const filepath = `${projectName}/web`;
    const refs = project.pbxFileReferenceSection();
    const exists = Object.values(refs).some(isWebRef);
    if (!exists) {
      IOSConfig.XcodeUtils.addResourceFileToGroup({ filepath, groupName: projectName, isBuildFile: true, project, verbose: true });
    }
    // A blue folder reference keeps the whole tree (icons/, audio/, assets/) inside the .app.
    for (const ref of Object.values(project.pbxFileReferenceSection())) {
      if (isWebRef(ref)) {
        ref.lastKnownFileType = "folder";
        delete ref.explicitFileType;
        delete ref.fileEncoding;
      }
    }
    return cfg;
  });

  return config;
};

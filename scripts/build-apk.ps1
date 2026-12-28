#requires -Version 5.1
<#
.SYNOPSIS
  Builds the offline Learn & Play Android APK.

.DESCRIPTION
  Requires Node.js 20+, Java 17/21, the Android SDK (platform + build tools) and
  an installed/emulated Android device for testing.

  The build runs from a deliberately short staging folder (for example C:\a\m).
  React Native's NDK codegen generates CMake object paths that can exceed the
  260-character Windows path limit when the project sits under a long profile
  path. The staging folder is removed again at the end.

  Signing: when the upload keystore is found (-Keystore, default
  %USERPROFILE%\Tikitoo-signing\tikitoo-upload.jks) the APK/AAB is signed with it
  and is ready for Google Play. The password comes from TIKITOO_KEYSTORE_PASSWORD
  or from the "Keystore password:" line of the credentials file next to the keystore.
  Without a keystore the build falls back to the Expo debug key (testing only).

  -Bundle builds an Android App Bundle (.aab) for Google Play instead of an APK.
#>
param(
  [string]$OutputName = "Tikitoo.apk",
  [string]$Architectures = "arm64-v8a,armeabi-v7a,x86_64",
  [switch]$Bundle,
  [string]$Keystore = (Join-Path $env:USERPROFILE "Tikitoo-signing\tikitoo-upload.jks"),
  [string]$KeyAlias = "tikitoo-upload"
)

$signArgs = @()
if (Test-Path -LiteralPath $Keystore) {
  $pass = $env:TIKITOO_KEYSTORE_PASSWORD
  if (-not $pass) {
    $cred = Join-Path (Split-Path $Keystore) "tikitoo-upload-credentials.txt"
    if (Test-Path $cred) {
      $line = Select-String -Path $cred -Pattern '^Keystore password:\s*(\S+)' | Select-Object -First 1
      if ($line) { $pass = $line.Matches[0].Groups[1].Value }
    }
  }
  if (-not $pass) { throw "Keystore found but no password: set TIKITOO_KEYSTORE_PASSWORD." }
  $signArgs = @(
    "-Pandroid.injected.signing.store.file=$Keystore",
    "-Pandroid.injected.signing.store.password=$pass",
    "-Pandroid.injected.signing.key.alias=$KeyAlias",
    "-Pandroid.injected.signing.key.password=$pass"
  )
  Write-Host "Signing with upload key: $Keystore" -ForegroundColor Green
} else {
  Write-Host "No upload keystore found: signing with the DEBUG key (testing only)." -ForegroundColor Yellow
}

$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$mobile = Join-Path $root "mobile"
$dist = Join-Path $root "dist"

if (-not $env:ANDROID_HOME) {
  $defaultSdk = Join-Path $env:LOCALAPPDATA "Android\Sdk"
  if (Test-Path $defaultSdk) { $env:ANDROID_HOME = $defaultSdk }
}
if (-not $env:ANDROID_HOME -or -not (Test-Path $env:ANDROID_HOME)) {
  throw "Android SDK not found. Set ANDROID_HOME to your Android SDK folder."
}
if (-not $env:JAVA_HOME) {
  $studioJbr = "C:\Program Files\Android\Android Studio\jbr"
  if (Test-Path $studioJbr) { $env:JAVA_HOME = $studioJbr }
}
$env:ANDROID_SDK_ROOT = $env:ANDROID_HOME
# This script always produces the embedded offline APK, even if the caller's
# shell has a remote URL variable exported.
Remove-Item Env:EXPO_PUBLIC_WEB_URL -ErrorAction SilentlyContinue

# Pick a free one-letter folder at the drive root. This keeps compiled C++ paths
# below the Windows limit while never touching a pre-existing folder.
$stage = $null
foreach ($letter in [char[]]'abcdefghijklmnopqrstuvwxyz') {
  $candidate = "C:\$letter"
  if (-not (Test-Path -LiteralPath $candidate)) { $stage = $candidate; break }
}
if (-not $stage) { throw "No free short staging folder (C:\a ... C:\z) is available." }
$stageMobile = Join-Path $stage "m"
$stageDist = Join-Path $stage "dist"
$staged = $false

try {
  Write-Host "`n[1/4] Building the web app..." -ForegroundColor Cyan
  Push-Location $root
  try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "Web build failed." }
  } finally { Pop-Location }

  Write-Host "`n[2/4] Staging sources and dependencies at $stage ..." -ForegroundColor Cyan
  New-Item -ItemType Directory -Force -Path $stage | Out-Null
  $staged = $true
  # Exclude any local .env so the APK always runs from the embedded bundle.
  & robocopy $mobile $stageMobile /E /XD "$mobile\android" "$mobile\.expo" /XF "$mobile\.env" "$mobile\.env.local" /NFL /NDL /NJH /NJS /NP /R:1 /W:1 /MT:8 | Out-Null
  if ($LASTEXITCODE -gt 7) { throw "Could not stage the mobile project (robocopy $LASTEXITCODE)." }
  & robocopy $dist $stageDist /E /NFL /NDL /NJH /NJS /NP /R:1 /W:1 /MT:8 | Out-Null
  if ($LASTEXITCODE -gt 7) { throw "Could not stage the web build (robocopy $LASTEXITCODE)." }

  Write-Host "`n[3/4] Preparing Android and embedding the web app..." -ForegroundColor Cyan
  Push-Location $stageMobile
  try {
    npx expo prebuild --platform android --no-install
    if ($LASTEXITCODE -ne 0) { throw "Expo prebuild failed." }
  } finally { Pop-Location }

  $stageAndroid = Join-Path $stageMobile "android"
  if (-not (Test-Path (Join-Path $stageAndroid "gradlew.bat"))) {
    throw "Android project was not generated at $stageAndroid"
  }
  if (-not (Test-Path (Join-Path $stageAndroid "app\src\main\assets\web\index.html"))) {
    throw "Embedded web assets were not copied by the Expo config plugin."
  }

  Write-Host "`n[4/4] Compiling the APK (first run downloads Gradle dependencies)..." -ForegroundColor Cyan
  Push-Location $stageAndroid
  try {
    $task = if ($Bundle) { "bundleRelease" } else { "assembleRelease" }
    & .\gradlew.bat $task "-PreactNativeArchitectures=$Architectures" @signArgs --no-daemon
    if ($LASTEXITCODE -ne 0) { throw "Gradle build failed." }
  } finally { Pop-Location }

  $apk = if ($Bundle) { Join-Path $stageAndroid "app\build\outputs\bundle\release\app-release.aab" } else { Join-Path $stageAndroid "app\build\outputs\apk\release\app-release.apk" }
  if (-not (Test-Path $apk)) { throw "Build output not found at $apk" }
  $releaseDir = Join-Path $root "release"
  New-Item -ItemType Directory -Force -Path $releaseDir | Out-Null
  $target = Join-Path $releaseDir $OutputName
  Copy-Item -Force -Path $apk -Destination $target
  Write-Host "`nReady: $target" -ForegroundColor Green
  Write-Host ("Size: {0:N1} MB" -f ((Get-Item $target).Length / 1MB))
} finally {
  if ($staged -and $stage -and (Test-Path -LiteralPath $stage)) {
    # Only ever delete the exact one-letter staging folder we created above.
    $resolved = (Resolve-Path -LiteralPath $stage).Path
    if ($resolved -match '^C:\\[a-z]$') { Remove-Item -LiteralPath $resolved -Recurse -Force }
  }
}

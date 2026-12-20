# A-Worthy Adventure for Android

This lightweight Android client opens the production game at https://adventure.a-worthy.com/ in a hardware-accelerated WebView. It needs Android 10 or newer, an up-to-date Android System WebView and a connection for initial launch, sign-in, synchronisation and live matches. Website updates reach the app through the existing game update system.

## Playing the preview

The local APK is named **A-Worthy Preview** on the home screen. It uses a separate app ID and private storage. Let the browser finish syncing your save, then sign in with the same account inside the app. Allow the app to retrieve the cloud save before playing. Downloadable artwork, local settings and the login session are separate from Chrome.

- Rotate without reloading. Swipe from the screen edge to reveal Android controls.
- Use Back to dismiss a game panel. In a live match it opens or closes the match menu. In the world, an unhandled Back backgrounds the game.
- Long-press the launcher icon and choose **Live Arena** on supported launchers.
- Share an A-Worthy invitation link as text to the app through Android’s share sheet, or paste the link in Live PvP. The game asks before joining. Android may send unverified web links directly to the browser.

Each preview build gets a temporary local signing key. Future preview builds may require uninstalling the old preview first. Sync progress before uninstalling because Android deletes the local data. Keep release signing keys outside the repository.

## Building an APK

Use Python 3.9+, a JDK 17 or newer with javac and keytool on PATH, Android SDK Platform 35 and Android Build Tools 35.0.0 on Linux or macOS. Set ANDROID_HOME to the SDK directory. Run from the repository root.

```sh
python3 mobile/android/package.py --out mobile/android/build/preview.apk
```

For a release APK, provide ANDROID_SIGNING_STORE (absolute keystore path), ANDROID_SIGNING_ALIAS, ANDROID_STORE_PASSWORD and ANDROID_KEY_PASSWORD through protected build settings. Increase the version code for each distribution.

```sh
python3 mobile/android/package.py --release --version-code 2 --version-name 1.1 \
  --out mobile/android/build/release.apk
```

The builder invokes aapt2, javac, D8, zipalign and apksigner. ANDROID_BUILD_TOOLS, ANDROID_JAR and ANDROID_RESOURCES can point to compatible preinstalled tools, Android API classes and framework resources respectively. The preview uses com.aworthy.adventure.preview. Release builds use com.aworthy.adventure. Builds reuse the game’s maskable launcher artwork.

## Distribution

The app uses the Android WebView sandbox. It exposes no JavaScript bridge, file picker or native account API. Only game pages on the production HTTPS host can navigate in the main window. Server data and WebSocket traffic continue through the game client. The preview does not enrol any domain in Android App Links or modify the production site’s signing associations.

The build produces a sideloadable APK. A Play Store submission would require an app bundle, a publisher-controlled release identity, store disclosures and device validation. For verified web links, configure Digital Asset Links with the publisher’s actual signing certificate and enable domain verification for the release app after that association is live.

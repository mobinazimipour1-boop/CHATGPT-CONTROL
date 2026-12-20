# ChatGPT Connect & Control

Android-first companion for the Samsung Galaxy A17.

## Current stage
This branch adds a safe starter UI for the Android app and a separate web dashboard. It does **not** yet remotely control the phone, read private files, or capture the screen.

## Safety model
- Pairing must be initiated on the phone.
- Screen sharing, if added, must use Android's visible MediaProjection consent dialog and foreground notification.
- No hidden access, background surveillance, arbitrary shell commands, or unrestricted AccessibilityService control.
- Each future device action must be allowlisted, shown to the user, and approved on the phone.
- Disconnect must immediately stop the session.

## Components
- `android/`: Android app shell.
- `web/`: browser dashboard shell.
- Cloudflare Worker integration is a later step after the existing OAuth Worker routes and bindings are verified.

## Build
Open `android/` in Android Studio and build the `app` configuration. The GitHub Actions workflow in `.github/workflows/android-apk.yml` can also build a debug APK.

# ChatGPT Is My Dad — Android

A native Android prototype built with Kotlin and Jetpack Compose.

## Open in Android Studio
Open this `android/` directory as a project. Android Studio will sync the Gradle files and download the Android dependencies.

## Build
Use JDK 17 and Android SDK 35. From this directory:

```bash
gradle assembleDebug
```

The debug APK is written to `app/build/outputs/apk/debug/app-debug.apk`.

## Current prototype
- Native Android app shell
- Persian-language, touch-friendly game screen
- ChatGPT and Claude as fictional in-game characters
- Choice buttons, simple dialogue, score, and restart
- Offline demo only; no account sign-in, network access, or AI API key is included

Online AI dialogue, story chapters, sound, and Windows support are planned for later versions.

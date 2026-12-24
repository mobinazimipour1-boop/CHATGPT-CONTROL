# JARVIS Phone Control — Android starter

**Publisher/project owner:** Mobin Azimipour  
**Package:** `com.mobin.jarvisphone`  
**Version:** 1.0

This starter app displays the Android device's battery percentage locally. It shows that the bridge is not connected and does not execute remote commands.

## Build APK automatically
A GitHub Actions workflow builds a debug APK on pushes to this Android project. Open the repository's **Actions** tab, select **Build Android APK**, open the latest successful run, and download the **JARVIS-Phone-Control-debug-apk** artifact.

The APK is a debug build for testing, not a Play Store release. Remote phone control is not implemented; a separately installed and authorized bridge and a secure pairing flow are still required.

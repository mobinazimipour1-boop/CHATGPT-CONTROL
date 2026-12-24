# JARVIS Phone Control — Android battery bridge

**Publisher/project owner:** Mobin Azimipour  
**Package:** `com.mobin.jarvisphone`  
**Version:** 1.1

The Android app displays battery percentage locally and can send battery level plus charging state to the Cloudflare Worker over HTTPS. The app sends data only after the user enters the owner token and taps **Connect & send battery status**. The token is held in memory for that app session and is not saved.

## Configure the Worker secret

In Cloudflare Dashboard, open **Workers & Pages → chatgpt-control → Settings → Variables and Secrets**. Add a secret named `PHONE_BRIDGE_TOKEN` with a long, unique random value (at least 24 characters), then deploy the updated Worker. Do not put this token in GitHub or share it publicly.

Enter that same value in the Android app. The Worker accepts only authenticated battery heartbeats at:

`POST /api/phone/heartbeat`

The request contains only `batteryLevel` (0–100) and `charging` (boolean). A successful response confirms the heartbeat was received.

## Security and scope

- HTTPS only; bearer-token authentication is required.
- The app sends data only after a visible button press.
- The app does not read contacts, messages, photos, files, location, microphone, or camera.
- No remote commands, app launching, accessibility control, or background monitoring are implemented.

## Build APK automatically

A GitHub Actions workflow builds a debug APK on pushes to this Android project. Open the repository's **Actions** tab, select **Build Android APK**, open the latest successful run, and download the **JARVIS-Phone-Control-debug-apk** artifact.

The APK is a debug build for testing, not a Play Store release.

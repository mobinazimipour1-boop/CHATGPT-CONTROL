# ChatGPT Connect & Control

Android-first companion for Samsung Galaxy A17, with a separate web pairing dashboard and Cloudflare bridge.

## Cloudflare bridge

- Worker: `chatgpt-connect-control-bridge`
- Endpoint: `https://chatgpt-connect-control-bridge.jarvis11.workers.dev`
- Storage: separate EU KV namespace `CHATGPT_CONNECT_CONTROL_DEVICES_EU`
- Health: `GET /health`

The bridge implements short-lived phone pairing codes, browser pairing requests, explicit approval on the phone, and a limited command queue. The only implemented command is `open_settings`, and the Android app asks before opening Settings.

## Dashboard

- `web/pair.html` is the pairing page.
- It is committed to this branch but has **not** been published to a public website yet.

## Android app

- `android/` contains the Android app.
- Network access is used only for the pairing bridge.
- The app does not read personal files, use the camera or microphone, capture the screen, or run hidden control services.

## Safety model

- Pairing must be approved on the phone.
- Every device action must be allowlisted and confirmed on the phone.
- No hidden access, arbitrary shell commands, or unrestricted AccessibilityService control.
- Any future screen sharing must use Android's visible MediaProjection consent and foreground notification.

## Current limitations

- The APK has not yet been built and installed/tested on a phone.
- The dashboard has not yet been deployed to the public site.
- Live presence/heartbeat is not implemented; status is currently a placeholder.
- Screen sharing and general remote control are not implemented.
- This bridge does not by itself connect ChatGPT directly to the phone. A separately authorized ChatGPT integration is required.

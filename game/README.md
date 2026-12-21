# DOOM: INFINITY WAR — prototype v0.1

A small, original, non-graphic turn-based battle prototype. The player controls Doctor Doom against an Avengers-inspired team. It uses simple emoji/text presentation and does not include official character artwork, film footage, or music.

## Play
Serve this folder over HTTPS or localhost and open `index.html`. It supports keyboard-free touch controls and desktop mouse controls.

## Install on Android and Windows
This is a Progressive Web App (PWA), not yet a signed APK or Windows EXE.
- Android: open the HTTPS game URL in Chrome and choose **Install app** / **Add to Home screen**.
- Windows: open the HTTPS game URL in Edge or Chrome and choose **Install this site as an app**.

## Offline
After the first successful load, the service worker caches the game files for offline play.

## Current limitations
- Local single-player only; no online multiplayer/server yet.
- No native Android APK or Windows installer yet.
- iOS installation can be added later via Safari's Add to Home Screen; native iOS packaging is separate.
- This is a prototype, not a finished production game.

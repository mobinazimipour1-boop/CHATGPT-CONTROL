# CHATGPT-CONTROL — Cross-platform architecture

## Target clients

- Web: responsive browser dashboard (desktop and mobile browsers).
- Windows: desktop companion.
- iOS: native iPhone/iPad companion.
- Android: native Android companion.

All clients use the same versioned HTTPS API. A browser dashboard is not itself a device agent; phones and computers must run their own companion clients.

## Shared device protocol (v1 proposal)

Base URL: the deployed HTTPS service URL configured at build/deploy time.

### Pairing

1. An authenticated owner session requests a short-lived, single-use pairing challenge for a device.
2. The companion displays the challenge and device name/platform. The user explicitly confirms pairing on that device.
3. The server exchanges the challenge for a per-device credential. The credential is stored in the platform's secure storage (Windows protected credential storage, iOS Keychain, Android Keystore).
4. The web dashboard lists only devices belonging to the authenticated owner.
5. Pairing challenges expire quickly, are single-use, and are rate-limited. Never place service secrets in client apps.

### Device presence

Companions send an authenticated heartbeat. The server records last-seen time and reports online/offline based on a server-side timeout. A client must not claim a device is online merely because the dashboard page is open.

### Commands and consent

- Commands are typed, allowlisted JSON actions; never accept arbitrary shell, PowerShell, JavaScript, or terminal text from the public internet.
- Each command has an ID, target device, expiry, and audit record.
- Sensitive actions require a visible confirmation on the target device.
- The companion provides a persistent, obvious stop/disconnect control.
- No hidden monitoring, background screen capture, private-file collection, or bypass of device security controls.
- Owner/admin roles are enforced by the server, not by client-side UI flags.

## API contract outline

- `POST /api/v1/pair/challenges` — create an expiring pairing challenge (owner session).
- `POST /api/v1/pair/claim` — companion claims a challenge after local user confirmation.
- `POST /api/v1/devices/heartbeat` — authenticated companion presence update.
- `GET /api/v1/devices` — list devices for the signed-in owner.
- `POST /api/v1/devices/{deviceId}/commands` — enqueue an allowlisted command.
- `GET /api/v1/devices/{deviceId}/commands` — companion polls for pending commands.
- `POST /api/v1/commands/{commandId}/result` — companion reports result.

This is a target contract, not a claim that these endpoints already exist. Existing deployed Worker routes and the current claimProof pairing flow must be inspected and migrated before clients use this v1 contract.

## Platform implementation notes

### Web
Responsive dashboard, owner sign-in, pairing-code display, device list, presence, command history, and confirmation/result states. Browser-only limitations apply: a website cannot freely launch/manage other apps or control the operating system.

### Windows
A user-launched companion with explicit pairing, heartbeat, allowlisted actions, confirmation dialogs, and disconnect. Start with safe actions such as opening a user-approved URL or showing app status.

### iOS
Native companion using Keychain for device credentials and OS-approved app capabilities. iOS does not permit unrestricted remote control of the device or arbitrary app launching.

### Android
Native companion using Android Keystore and runtime permissions. Only implement actions exposed by Android's public APIs and explicitly granted by the user.

## Delivery sequence

1. Inspect and document the deployed Worker routes, bindings, authentication, and current pairing proof.
2. Freeze and test a versioned API contract and migrate the Worker without breaking existing clients.
3. Implement Windows client and responsive web owner dashboard against a staging Worker.
4. Implement iOS and Android clients against the same contract.
5. Add cross-platform integration tests for pairing, token revocation, heartbeat, command expiry, role checks, and user cancellation.

## Current repository status (verified from current README and desktop source)

The README describes an initial iOS UI and a Node backend whose command endpoint is intentionally disabled. The Windows Tkinter application is a local prototype; its About dialog says it does not connect to Cloudflare or control another device. This document is an implementation plan; it does not claim the four clients are already connected or published.

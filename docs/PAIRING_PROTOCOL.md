# CHATGPT-CONTROL — Cross-platform Pairing Protocol

## Goal

Connect the web panel, Windows companion, Android companion, and iOS companion through the Cloudflare pairing bridge. All four clients use the same device identity and pairing lifecycle.

## Supported clients

- Web panel: device enrollment approval, device list, online/offline state, command approval UI.
- Windows: .NET 8 Windows companion.
- Android: native Android companion (Kotlin).
- iOS: native iOS companion (Swift).

The mobile apps are separate platform clients. A website alone cannot obtain unrestricted access to phone apps, files, or operating-system controls.

## Pairing lifecycle

1. The signed-in owner opens Add device in the web panel.
2. The bridge issues a short-lived, single-use pairing code.
3. The companion displays a confirmation screen showing the device name and requested permissions.
4. The owner enters the code in the companion and explicitly approves pairing.
5. The bridge binds the device to the owner's account and returns a device-scoped credential.
6. The companion stores its credential using platform secure storage (Windows protected storage, Android Keystore, or iOS Keychain).
7. The companion sends periodic presence heartbeats. The panel displays online/offline state.
8. The owner can revoke a device at any time. Revocation invalidates its credential.

## Claim-proof requirement

Pair-result polling must present the one-time claimProof returned by the claim operation as a bearer token. The bridge stores only a hash of the proof. A client must never poll the result endpoint using only a public pairing code.

## Command safety

- Pairing does not grant blanket remote control.
- Each companion exposes only a small, documented allowlist of user-approved actions.
- The device shows the requested action and requires local confirmation before execution.
- No hidden screen capture, keylogging, message/contact collection, private-file browsing, or background command shell.
- A persistent, visible connected indicator and an immediate disconnect/revoke control are required.
- Commands are authenticated, scoped to one paired device, expire quickly, and are protected against replay with unique request IDs.

## Initial milestone

Implement and test the shared pairing lifecycle and presence reporting first. Do not enable remote actions until pairing, authentication, revocation, and consent tests pass on each platform.

## Platform notes

- Windows: retain the existing .NET 8 WinForms companion and add pairing UI.
- Android: build a Kotlin companion using Android Keystore and Android's visible permission/consent flows.
- iOS: extend the existing Swift app using Keychain and iOS-supported app capabilities. iOS does not permit unrestricted remote operation of other apps.
- Web: the panel is the management interface; it does not itself execute commands on a phone or computer.
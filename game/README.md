# DOOM: INFINITY WAR — cross-platform prototype

A non-graphic, turn-based superhero battle game with offline single-player and a two-player online room mode.

## Installable builds
- Android debug APK and Windows installer are produced by GitHub Actions.
- Open the repository Actions tab, select the latest successful workflow, and download its artifact.
- Android output is a debug APK for testing, not a Play Store-signed release.
- The Windows installer is built as an unsigned test installer.

## Online play
1. Open the game over HTTPS.
2. Player one chooses Create room — Doctor Doom.
3. Share the six-character room code with a friend.
4. Player two enters the code and joins as the Avengers.
5. The server validates turns and broadcasts the shared game state.

Online play requires the Cloudflare multiplayer Worker to be deployed and its API URL in game/multiplayer.js to match the deployed workers.dev address. The game has no free-text chat and does not ask players for personal details.

## Offline play
The service worker caches the game shell and single-player files after the first successful load. Online rooms require an internet connection.

## Prototype safety and limitations
- Room codes are invitations; only share them with people you know.
- This is an early prototype. It does not yet include public matchmaking, accounts, parental moderation, rate limiting, or production abuse protection.
- Do not use real names, addresses, phone numbers, passwords, or other personal information in room names or messages.
- APK is a debug build; EXE is unsigned. Windows may show a security warning for unsigned installers.


## Creative world and solo practice
- The creative sandbox lets players place grass, water, stone, trees, gold, lava, and empty tiles on a small grid. The world is saved locally in that browser/device.
- Solo mode starts with the optional always-win setting enabled. It is a local practice/fun setting only; it does not change online match rules or grant server-owner privileges.
- This is a small 2D building prototype inspired by creative sandbox games, not a full Roblox clone or shared persistent 3D world.

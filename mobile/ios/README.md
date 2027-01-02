# A-Worthy Adventure for iPhone and iPad

**To play immediately**, open [the iPhone installer](https://adventure.a-worthy.com/iphone/),
choose **Share → Add to Home Screen**, keep **Open as Web App** enabled if
shown and tap **Add**. Launch **A-Worthy** from its icon and sign in. The
[Solo installer](https://adventure-3d.a-worthy.com/iphone/) offers a separate
download for offline play.

## Install from a Mac using Xcode

Open `AWorthy.xcodeproj` with Xcode 16 or newer on a Mac. Select the **AWorthy** scheme. The deployment target is iOS 16.4. The project uses Apple frameworks and includes the game’s icons, so the project folder can be opened on its own.

## Build and sign

1. For a simulator build, choose an iPhone or iPad simulator and select Product → Build.
2. To install on your own iPhone, add your Apple Account in Xcode Settings, connect the phone and accept the trust prompt. In **Signing & Capabilities** on the AWorthy target, select your team, enable automatic signing and use a unique bundle ID you control. Choose your iPhone as the run destination and select **Product → Run**. Follow Apple's Developer Mode prompt if shown. A free Personal Team development install normally expires after seven days and needs another run from Xcode. Let your character sync before replacing an install.
3. For distribution, set your version and build numbers, choose a generic iOS destination, and select Product → Archive. Export through Organizer using the appropriate Apple distribution identity. Review the game’s account, privacy and store requirements before distribution.

This source package includes no signing identity, provisioning profiles or signed IPA. It has not been compiled on macOS or played on a device.

## How the app works

The fullscreen WebKit view loads [the live game](https://adventure.a-worthy.com/) and uses persistent storage separate from Safari. Let the existing character finish syncing, then sign in with the same account. The app needs a connection to open the game and verify the account. The recovery screen offers a manual retry if the page cannot load or iOS terminates the web process. Switching apps leaves normal game saves and server handoff settings in control.

The app uses the game’s existing safe-area layout in both orientations. The native window honours the silent switch and prompts for confirmation when the game asks about actions such as forfeiting a duel. The network rules allow the game origin and its existing Arena version, public ladder and socket endpoints. 3D practice and the gallery open in the same window. Returning to the main game respects the camera selection. If the server moves, update the rules in `GameViewController.swift` and the app-bound domain in `Info.plist`. The app passes validated Arena routes to the active game and exposes no native APIs to game scripts.

## Open the Arena

Hold the app icon and select **Live Arena**. The custom URL scheme supports `aworthy-adventure://arena` and `aworthy-adventure://duel/ABCDEFGH`. Replace the example with a live eight-character room code. The game opens the invitation for review and the player chooses whether to join. The app accepts no credentials or saved game data through these links.

HTTPS invitations open on the web by default. The project recognises `https://adventure.a-worthy.com/?open=arena` and `https://adventure.a-worthy.com/#duel=ABCDEFGH` if iOS delivers them as Universal Links. Enabling that delivery requires the Associated Domains entitlement for `applinks:adventure.a-worthy.com` and an Apple app site association file on that domain using your team’s application identifier. Until then, the Home Screen shortcut and room code work independently.

To refresh the icon assets from the full game repository, run `sh mobile/ios/prepare-icons.sh` with ImageMagick 7 installed. It packages the existing 512-pixel maskable icon as the 1024-pixel app icon and the launch artwork.

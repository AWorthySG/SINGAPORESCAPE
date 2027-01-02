# A-Worthy Adventure for desktop

Visit [adventure.a-worthy.com/download](https://adventure.a-worthy.com/download)
or go directly to the [Mac app](https://aworthy-adventure-downloads.jeremylimguanfong.workers.dev/#mac)
or [Windows installer](https://aworthy-adventure-downloads.jeremylimguanfong.workers.dev/#windows).
Both use their own Electron runtime. No Safari, Chrome, Edge, Node or local server is
needed to play.

## Install

- **Apple silicon Mac with macOS 13 or later** — Unzip the file and drag
  A-Worthy Adventure into Applications. This version uses an ad hoc signature.
  It has no Apple Developer ID or Apple notarization. If blocked, verify the file
  and use **System Settings → Privacy & Security → Open Anyway** only if you
  trust it and macOS offers that choice. Keep Gatekeeper enabled.
- **64-bit Windows 10 or 11 on x64** — Run Setup. It installs for the current
  user, adds a Start menu shortcut and offers a desktop shortcut. This version
  has no Authenticode publisher signature, so Windows may show SmartScreen.
  Verify the file and only proceed if you trust the download.

Each download shows its size and SHA-256. Allow at least 2 GB of free space
for the download, installation and temporary files. The Mac download targets
M-series chips. Intel Macs, phones and tablets can still use the web editions.

## Characters and updates

- **Play online** uses the current account game and multiplayer. Finish syncing
  in your old window and sign in with the same account. Wait for **Saved to
  cloud** before switching devices. Your browser login stays in the browser.
- **Offline solo** has its own character and no account requirement. It
  includes 2.5D, 3D, practice and the gallery. For a separate browser-edition
  character, download its backup first. From the app’s solo title screen choose
  **Import or back up a save**, review the backup and confirm. Import replaces
  the destination character. It cannot merge inventories.
- Use **Command + Shift + H** on Mac or **Ctrl + Shift + H** on Windows to
  return to the chooser. Toggle full screen with **Control + Command + F**
  on Mac or **F11** on Windows. See the [controls guide](../docs/desktop-play.md).
- Online content updates when you open it. For game engine or offline updates,
  back up the solo character, quit, then replace the Mac app or run the new
  Windows installer. Saves live in the app’s user profile. Deleting the app
  or running its uninstaller leaves that profile in place. Sign out before
  giving another person access to your device.

## Release packaging

Build from the repository root on Linux using Node 24, Python 3, ImageMagick 7,
Info-ZIP, NSIS 3.11 and apple-codesign 0.29.0. Put `makensis` and `rcodesign`
on PATH or point `MAKENSIS` and `RCODESIGN` at them. Use a dedicated external
working directory. The game itself has no new npm dependencies.

```sh
work="$(pwd)/../adventure-release"
mkdir -p "$work/npm" "$work/cache"
npm install --prefix "$work/npm" --ignore-scripts --no-audit --no-fund \
  @electron/packager@20.3.1 @electron/asar@4.3.4 @electron/fuses@2.1.3
for platform in darwin-arm64 win32-x64; do
  file="electron-v45.8.3-$platform.zip"
  curl -fL "https://github.com/electron/electron/releases/download/v45.8.3/$file" -o "$work/cache/$file"
done
node desktop/build.mjs --work "$work"
```

The builder pins both Electron archive hashes. It runs the normal static
build with the offline session, embeds only that public build and the files
in `desktop/standalone`, and creates the app, icons, integrity records and
installer. Staging files are removed after the build. Use `--platform mac` or
`--platform windows` for a single platform without a download site. For public
releases, bump the version in `standalone/package.json` first.

- `published/` contains the two files and SHA-256 sidecars.
- `downloads/` is the static website. Publish this directory without the
  surrounding toolchain to **aworthy-adventure-downloads** using Workers Static
  Assets with `desktop/download-headers.txt` as the header rules. Keep the
  workers.dev address enabled. The release page needs HTTPS. No script Worker,
  billing change, database or API credentials belong in this upload.
- The page fetches only the selected product. It verifies each part, assembles
  one download, and can retry missing parts while the page stays open. Both
  installers share identical pieces of the offline archive. Publish the entire
  directory in a single version to keep the manifest and parts together.
- Publish the web game separately per [the hosting guide](../tools/hosting/README.md).
  Replacing a web build leaves the desktop installers available.

The launcher has a local start screen with two fixed choices. Both games use
sandboxed renderers without a preload bridge. Solo maps a reserved HTTPS origin
to packaged files in-process, with no listening port. Online loads the account
site in a separate persistent session. The display marker in the user agent
never grants access to an account or selects the session type.

## Legacy shortcuts

`package.py`, `mac.c`, `windows.c` and `Start here.txt` describe the older
browser shortcuts. They are kept for compatibility. Do not publish those ZIPs
as desktop game installers.

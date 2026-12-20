# A-Worthy Adventure on desktop

The optional launchers open the live game at https://adventure.a-worthy.com/.
They look for Google Chrome first, then Microsoft Edge in standard system or
user installation folders. Either browser can run the game in a dedicated
window. If neither is found the system opens the URL in the default browser.
Each ZIP also includes a web shortcut for direct use in the default browser.

The launcher exits after asking the browser to open the game. It never installs
a browser, changes the default browser, reads account data, or closes existing
sessions. Browser profiles have separate local save data. For a guest character,
stay in the original profile.

## Packaging

Use Python 3, Zig 0.13.0 and ImageMagick 7 on Linux or macOS. From the project
root, choose an output directory outside the repository.

```sh
python3 desktop/package.py --out ../desktop-builds
```

Supply `--zig /absolute/path/to/zig` if the compiler is outside the search path.
The build embeds the existing game icon from `assets/app/icon-512.png`.

- `A-Worthy-Adventure-Mac.zip` contains a universal macOS 11+ app for Apple
  Silicon and Intel.
- `A-Worthy-Adventure-Windows.zip` contains an x64 Windows GUI executable.

These are unsigned distribution builds. The Mac binary uses ad hoc signing for
Apple Silicon, without Developer ID or notarization. The Windows executable has
no Authenticode signature. If Gatekeeper or SmartScreen blocks the launcher,
keep protections enabled and use the web shortcut or browser install option
described in `Start here.txt`.

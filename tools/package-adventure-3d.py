"""Pack a production build with a private, single-computer account service.

python3 tools/package-adventure-3d.py path/to/site path/to/Adventure-3D.zip
No server is started. Each piece of artwork is stored only once.
"""
import argparse
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
FOLDER = "A-Worthy Adventure 3D/"

MAC = """#!/bin/sh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo 'Please install Node.js 22 or newer from nodejs.org, then reopen this launcher.'
  read -r answer
  exit 1
fi
node Play.mjs
if [ "$?" -ne 0 ]; then read -r answer; fi
"""
WINDOWS = """@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22 or newer from nodejs.org, then reopen this launcher.
  pause
  exit /b 1
)
node Play.mjs
if errorlevel 1 pause
"""

NOTICE = """<style>
#account-overlay .acct-card #acct-title::after, .acct-card #acct-title::after {
content:"Private 3D edition · Create a separate local account. Use a new password.";
display:block; color:#164236; background:#d7f5e0; padding:.65rem; border-radius:12px;
margin:.65rem 0 .2rem; font:800 1rem/1.35 Nunito,sans-serif; letter-spacing:normal;
}
</style>"""

START = """A-Worthy Adventure
Private 3D edition

This is the three-country game with a separate set of characters on this
computer. You do not need your live credentials or a hosted game account.

1. Fully extract this folder. Use Node.js 22 or newer from nodejs.org.
2. Open Play.command on a Mac or Play.cmd on Windows.
   You can also open a terminal in this folder and run node Play.mjs
3. The game opens in your browser at http://127.0.0.1:8273/?view=3d
   Choose Create account the first time. Pick a local name and a new
   password. Email is optional. Keep your recovery code somewhere safe.
4. Keep the terminal window open while you play. After saving, close the
   game tab and use Ctrl+C in the terminal to stop the local service.

Play
Move with WASD or click the ground. Click a person or object to interact.
For combat, the active skill bar shows your current keyboard shortcuts.
Drag with the middle mouse button or drag the camera control by the minimap
to look around. Scroll to zoom. Use the camera menu for Explore, Street and
Battle. On touch, use two fingers to turn, tilt and pinch. The 3D view
requires WebGL. If it is unavailable, the game retains the 2.5D view.

Progress
Your browser's game saves and the account service both stay on this
computer. The service writes its files under .a-worthy-adventure-3d in
your home folder. Keep that folder private. Copy it only when the game
is stopped. Wording such as Cloud in the game refers to the copy on this
computer. Nothing syncs to the live game. Online arenas, shared islands,
remote trades and hosted away-play services require the hosted game.

For a shorter practice session with all classes available right away,
visit http://127.0.0.1:8273/preview-3d/index.html while this app is running.
"""


def package(site, output):
    manifest = json.loads((site / 'content-pack-files.json').read_text())
    art = {item['url'] for item in manifest['files']}
    with ZipFile(output, 'w', compression=ZIP_DEFLATED, compresslevel=6) as out:
        def put(name, body, executable=False):
            info = ZipInfo(FOLDER + name)
            info.create_system = 3
            info.external_attr = (0o100755 if executable else 0o100644) << 16
            info.compress_type = ZIP_DEFLATED
            out.writestr(info, body)

        put('Read me first.txt', START)
        put('Play.command', MAC, True)
        put('Play.cmd', WINDOWS.replace('\n', '\r\n'))
        put('Play.mjs', (ROOT / 'tools' / 'desktop-3d' / 'Play.mjs').read_bytes())
        put('package.json', '{"private":true,"type":"module","engines":{"node":">=22"}}')
        for name in ['accounts.js', 'http.js', 'store.js', 'security.js']:
            put('private/' + name, (ROOT / 'api' / '_lib' / name).read_bytes())
        for path in sorted(site.rglob('*')):
            name = path.relative_to(site).as_posix()
            if not path.is_file() or name in art or name.endswith('.map') or name.startswith('.'):
                continue
            body = path.read_bytes()
            if name == 'index.html':
                body = body.replace(b'</head>', NOTICE.encode() + b'</head>')
            put('game/' + name, body)
    print(f'{output}  {output.stat().st_size / (1 << 20):.1f} MiB')


if __name__ == '__main__':
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument('site', type=Path)
    args.add_argument('output', type=Path)
    options = args.parse_args()
    package(options.site.resolve(), options.output)

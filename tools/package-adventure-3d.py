"""Pack a production build with a private, single-computer account service.

python3 tools/package-adventure-3d.py path/to/site path/to/Adventure-3D.zip
No server is started. Each piece of artwork is stored only once.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / 'tools' / 'desktop-3d'))
sys.dont_write_bytecode = True
from runtimes import include

FOLDER = "A-Worthy Adventure 3D/"

MAC = """#!/bin/sh
cd "$(dirname "$0")" || exit 1
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
case "$(uname -m)" in
  arm64) bundled="./runtime/darwin-arm64/node" ;;
  x86_64) bundled="./runtime/darwin-x64/node" ;;
  *) bundled="" ;;
esac
if [ -n "$bundled" ] && [ -x "$bundled" ]; then
  runner="$bundled"
elif command -v node >/dev/null; then
  runner="$(command -v node)"
else
  echo 'Please install Node.js 22 or newer from nodejs.org, then reopen this launcher.'
  read -r answer
  exit 1
fi
"$runner" Play.mjs
if [ "$?" -ne 0 ]; then read -r answer; fi
"""
WINDOWS = r"""@echo off
setlocal
cd /d "%~dp0"
set "runtime=win-x64"
if /i "%PROCESSOR_ARCHITECTURE%"=="ARM64" set "runtime=win-arm64"
if /i "%PROCESSOR_ARCHITEW6432%"=="ARM64" set "runtime=win-arm64"
if exist ".\runtime\%runtime%\node.exe" (
  ".\runtime\%runtime%\node.exe" Play.mjs
  if errorlevel 1 pause
  exit /b
)
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22 or newer from nodejs.org, then reopen this launcher.
  pause
  exit /b 1
)
node Play.mjs
if errorlevel 1 pause
"""

NOTICE = '<meta name="aw-edition" content="private-3d">'


START = """A-Worthy Adventure
Private 3D edition

This is the three-country game with a separate set of characters on this
computer. You do not need your live credentials or a hosted game account.

1. Fully extract this folder. Use Node.js 22 or newer from nodejs.org.
2. Open Play.command on a Mac or Play.cmd on Windows.
   You can also open a terminal in this folder and run node Play.mjs
3. The game opens in your browser at http://127.0.0.1:8273/?view=3d
   Choose Create local account the first time. Pick a local name and a new
   password. Keep your recovery code somewhere safe.
4. Keep the terminal window open while you play. After saving, close the
   game tab and use Ctrl+C in the terminal to stop the local service.

Play
Move with WASD or click the ground. Click a person or object to interact.
For combat, the active skill bar shows your current keyboard shortcuts.
Drag with the middle mouse button or drag the camera control by the minimap
to look around. Scroll to zoom. Use the camera menu for Explore, Street,
Follow and Battle. On touch, use two fingers to turn, tilt and pinch. The 3D view
requires WebGL. If it is unavailable, the game retains the 2.5D view.

Open 3D Player Guide.html for controls and a searchable guide to all 57
classes. Its practice links open the selected class or awakening path
while the launcher is running. In the game, choose 3D player guide beside
the minimap or in Settings → Display. Press ? for keyboard shortcuts.

In Settings, enable Game controller. The right stick turns the 3D camera.
Use the class skill previews to slow down a move or jump to an impact.
For a portrait, press O and choose Pose while standing still outside combat.

Progress
Your browser's game saves and the account service both stay on this
computer. The service writes its files under .a-worthy-adventure-3d in
your home folder. Keep that folder private. Copy it only when the game
is stopped. The browser and local profile have separate copies of the save.
Nothing syncs to the live game. Online arenas, shared islands, remote trades
and hosted away-play services require the hosted game.

You can make a backup in Settings → Export save. Only use Import save on
a character you want to replace. The same ownership rules apply to items
received through trading. Keep your save code and recovery code private.

Play without signing in
These modes appear on the welcome screen. None changes your adventure save.
You can also use these links while the launcher is running.

Practise in 3D  http://127.0.0.1:8273/preview-3d/
Try all 57 classes in Kampong Glam. Use WASD to move, drag to look around
and scroll to zoom. Open Help to see the current skill shortcuts.

3D gallery      http://127.0.0.1:8273/gallery-3d/
Browse models and abilities. Keep outfits for practice and save pictures.

Local Arena     http://127.0.0.1:8273/gallery-3d/#match=arena
Fight friends on one screen or choose computer opponents.

Party bosses    http://127.0.0.1:8273/gallery-3d/#match=party
Choose up to four players or computer allies and a raid boss to face.
"""


def package(site, output, system='portable', runtimes=None, guide=None):
    manifest = json.loads((site / 'content-pack-files.json').read_text())
    art = {item['url'] for item in manifest['files']}
    with ZipFile(output, 'w', compression=ZIP_DEFLATED, compresslevel=6) as out:
        def put(name, body, executable=False):
            info = ZipInfo(FOLDER + name)
            info.create_system = 3
            info.external_attr = (0o100755 if executable else 0o100644) << 16
            info.compress_type = ZIP_DEFLATED
            out.writestr(info, body)

        start = START
        if system != 'portable':
            platform = 'Mac' if system == 'mac' else 'Windows'
            launcher = 'Play.command' if system == 'mac' else 'Play.cmd'
            start = start.replace('Use Node.js 22 or newer from nodejs.org.',
                                  'A private copy of Node.js is included for ' + platform + '.')
            start = start.replace('Open Play.command on a Mac or Play.cmd on Windows.',
                                  'Open ' + launcher + ' inside the extracted folder.')
            start = start.replace('   You can also open a terminal in this folder and run node Play.mjs',
                                  '   The launcher is unsigned. Your OS may ask for confirmation.\n'
                                  '   Alternatively, if you already use Node.js 22 or newer, run\n'
                                  '   node Play.mjs from this folder.')
            include(put, runtimes, system)
        put('Read me first.txt', start)
        handbook = (guide.read_bytes() if guide else subprocess.check_output(
            ['node', str(ROOT / 'tools' / 'desktop-3d' / 'guide.mjs')]))
        put('3D Player Guide.html', handbook)
        if system != 'windows':
            put('Play.command', MAC, True)
        if system != 'mac':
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
    args.add_argument('--system', choices=['portable', 'mac', 'windows'], default='portable')
    args.add_argument('--runtimes', type=Path)
    args.add_argument('--guide', type=Path, help='Optional prebuilt copy of the illustrated player guide')
    options = args.parse_args()
    if options.system != 'portable' and not options.runtimes:
        args.error('Supply the directory of official Node.js releases using --runtimes')
    package(options.site.resolve(), options.output, options.system, options.runtimes, options.guide)

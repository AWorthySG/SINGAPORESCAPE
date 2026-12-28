#!/bin/bash
# A-Worthy artist tool. Installs the model only on explicit request, outside the game.
set -euo pipefail
umask 077
cd "$(dirname "$0")"
KIT="$PWD"
ROOT="$HOME/A-Worthy-Queens-2.1"
PORT="$ROOT/mps"
TOOLS="$ROOT/python/bin"
MODEL="$PORT/Hunyuan3D-2.1"
export PATH="/opt/homebrew/bin:/usr/local/bin:/Library/Frameworks/Python.framework/Versions/3.11/bin:$PATH"
export PYTHONNOUSERSITE=1 PYTHONDONTWRITEBYTECODE=1
export HF_HOME="$ROOT/hf" HF_HUB_DISABLE_TELEMETRY=1 GRADIO_ANALYTICS_ENABLED=False
export PYTORCH_ENABLE_MPS_FALLBACK=1 HY3D_RASTER=torch
# Keep PyTorch's allocation safety limit. The community launcher otherwise
# disables it on Macs. A paint job may be declined on a busy machine.
export PYTORCH_MPS_HIGH_WATERMARK_RATIO=1.7
export PYTORCH_MPS_LOW_WATERMARK_RATIO=1.4
export GIT_LFS_SKIP_SMUDGE=1 GIT_TERMINAL_PROMPT=0
export PIP_DISABLE_PIP_VERSION_CHECK=1 PIP_NO_CACHE_DIR=1
fail(){ printf '\n%s\n' "$1" >&2; exit 1; }
pause_at_end(){
    result=$?
    if [[ "$result" != 0 ]]; then
        printf '\nStopped. Previous shapes and paint jobs have been preserved.\n'
    fi
    if [[ -t 0 ]]; then read -r -p 'Press Return to close. ' _ || true; fi
}
trap pause_at_end EXIT
[[ "$(uname -s)" == Darwin && "$(uname -m)" == arm64 ]] || fail 'Use Terminal on an Apple Silicon Mac with Rosetta turned off.'
mkdir -p "$ROOT" "$ROOT/Results"
checkout(){
    local path="$1" repo="$2" revision="$3"
    if [[ ! -d "$path/.git" ]]; then
        [[ ! -e "$path" ]] || fail "An unrelated folder is already here. Please move it first. $path"
        git init -q "$path"
        git -C "$path" remote add origin "https://github.com/$repo.git"
    fi
    [[ "$(git -C "$path" remote get-url origin)" == "https://github.com/$repo.git" ]] || fail "Unexpected code source in $path"
    if ! git -C "$path" rev-parse --verify HEAD >/dev/null 2>&1; then
        git -C "$path" fetch --depth=1 --no-tags origin "$revision"
        git -C "$path" checkout --quiet --detach "$revision"
    fi
    [[ "$(git -C "$path" rev-parse HEAD)" == "$revision" ]] || fail "This kit requires revision $revision in $path"
}
available(){
    df -Pk "$ROOT" | awk 'END {printf "%d", $4/1048576}'
}
setup(){
    local mode="$1"
    xcode-select -p >/dev/null 2>&1 || fail 'Install Apple Command Line Tools with xcode-select --install and reopen this file when installation completes.'
    command -v python3.11 >/dev/null || fail 'Install the universal macOS release of Python 3.11 or use brew install python@3.11. Then reopen this file.'
    local need=20
    if [[ ! -d "$TOOLS" ]]; then need=42; fi
    [[ "$(available)" -ge "$need" ]] || fail "Please free at least $need GiB before setup."
    printf '\nThis downloads code from GitHub, packages from PyPI and weights from Hugging Face.\n'
    printf 'It installs under %s and does not use a hosted GPU.\n' "$ROOT"
    printf 'Read Tencent’s licence and the setup notes in Start here.html first.\n'
    printf 'The terms restrict using or displaying outputs in the EU, UK and South Korea.\n'
    read -r -p 'Type INSTALL if you are eligible and want to continue. ' choice
    [[ "$choice" == INSTALL ]] || return 0
    checkout "$PORT" VladimirTalyzin/hunyuan3d-2.1-mac-rocm 6f4b63bd6419406f40291bca23a7c849bcaae2a3
    checkout "$MODEL" Tencent-Hunyuan/Hunyuan3D-2.1 cb8965df64dd1b462fd77cbe86d7728e6b2e23ef
    [[ -x "$TOOLS/python" ]] || python3.11 -m venv "$ROOT/python"
    export PATH="$TOOLS:$PATH"
    "$TOOLS/python" -m pip install --upgrade pip 'setuptools<81' wheel
    "$TOOLS/python" -m pip install torch torchvision torchaudio
    "$TOOLS/python" -m pip install -r "$KIT/shape.txt"
    if [[ "$mode" == paint ]]; then
        "$TOOLS/python" -m pip install -r "$KIT/shape.txt" -r "$KIT/paint.txt"
        "$TOOLS/python" -m pip install --no-build-isolation basicsr==1.4.2 realesrgan==0.3.0
        (cd "$PORT" && "$TOOLS/python" scripts/build_extensions.py --raster torch)
    fi
    "$TOOLS/python" "$KIT/queens.py" install "$mode"
    printf '\nSetup complete. Open Queens.command again and select a queen.\n'
}
printf '\n   A-WORTHY    /    THE TWO QUEENS\n   Hunyuan3D 2.1    ·    Apple Silicon\n\n'
printf '   S   Set up shapes first                       ~15 GB of weights\n'
printf '   1   Sculpt Bunian Queen\n'
printf '   2   Sculpt Queen of a Thousand Lamps\n\n'
printf '   T   Add the optional paint tools               ~11 GB more\n'
printf '   3   Paint the last Bunian Queen shape\n'
printf '   4   Paint the last Queen of a Thousand Lamps shape\n\n'
printf '   L1 / L2   Lighter sculpt      L3 / L4   Lighter paint\n'
printf '             Smaller work buffers for 24 GB Macs\n\n'
printf '   F   Show results in Finder      ?   Open instructions      Q   Quit\n\n'
read -r -p 'Choose one action and press Return. ' action
case "$action" in
    S|s) setup shape ;;
    T|t) [[ -f "$ROOT/shape.ready" ]] || fail 'Run S first.'; setup paint ;;
    1|2|3|4|[Ll][1-4])
        if [[ "$action" == [Ll]* ]]; then
            action="${action:1}"
            export QUEENS_LITE=1 HY3D_SDPA_BUDGET_GIB=1.5
        else
            export QUEENS_LITE=0
        fi
        [[ -f "$ROOT/shape.ready" ]] || fail 'Run S first.'
        if [[ "$action" -ge 3 && ! -f "$ROOT/paint.ready" ]]; then fail 'Run T first.'; fi
        [[ "$(available)" -ge 12 ]] || fail 'Allow at least 12 GiB of free space for swap and results.'
        export HF_HUB_OFFLINE=1 TRANSFORMERS_OFFLINE=1 PATH="$TOOLS:$PATH"
        cd "$PORT"
        /usr/bin/caffeinate -i "$TOOLS/python" -u "$KIT/queens.py" create "$action"
        ;;
    f|F) open "$ROOT/Results" ;;
    '?') open "$KIT/Start here.html" ;;
    q|Q) exit 0 ;;
    *) fail 'Use S, 1, 2, T, 3, 4, L1, L2, L3, L4, F or Q.' ;;
esac

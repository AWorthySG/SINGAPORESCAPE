"""Build portable A-Worthy launchers with Python 3, Zig 0.13 and ImageMagick 7."""

import argparse
import plistlib
from pathlib import Path
import shutil
from struct import pack, unpack_from
import subprocess
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile

HERE = Path(__file__).resolve().parent
ICON = HERE.parent / "assets/app/icon-512.png"
GAME = "A-Worthy Adventure"
URL = "https://adventure.a-worthy.com/"


def build_windows(folder, work, zig):
    subprocess.run(["magick", ICON, "-define", "icon:auto-resize=256,128,64,48,32,24,16",
                    "launcher.ico"], cwd=work, check=True)
    shutil.copy(HERE / "launcher.rc", work)
    subprocess.run([zig, "rc", "launcher.rc", "launcher.res"], cwd=work, check=True)
    subprocess.run([zig, "cc", "-target", "x86_64-windows-gnu", "-Oz", "-fno-stack-protector",
                    "-c", HERE / "windows.c", "-o", "windows.obj"], cwd=work, check=True)
    subprocess.run([zig, "build-exe", "-target", "x86_64-windows-gnu", "-O", "ReleaseSmall",
                    "-fsingle-threaded", "--subsystem", "windows", "-fentry=WinMainCRTStartup", "windows.obj",
                    "launcher.res", "-lshell32", "-luser32", "-lkernel32",
                    f"-femit-bin={folder / GAME}.exe"], cwd=work, check=True)
    (folder / "Open in browser.url").write_bytes(f"[InternetShortcut]\r\nURL={URL}\r\n".encode())


def build_icns():
    # Each ICNS entry contains a PNG at its native pixel size.
    entries = {16: [b"icp4"], 32: [b"icp5", b"ic11"], 64: [b"icp6", b"ic12"],
               128: [b"ic07"], 256: [b"ic08", b"ic13"], 512: [b"ic09", b"ic14"]}
    body = bytearray()
    for size, labels in entries.items():
        png = subprocess.check_output(["magick", ICON, "-resize", f"{size}x{size}", "PNG:-"])
        for label in labels:
            body.extend(label + pack(">I", len(png) + 8) + png)
    return b"icns" + pack(">I", len(body) + 8) + body


def universal_binary(work, zig):
    # Keep each Mach-O slice intact, including Zig's ad hoc arm64 signature.
    architectures = ("x86_64", "aarch64")
    header = bytearray(pack(">II", 0xCAFEBABE, len(architectures)))
    binary = bytearray(8 + 20 * len(architectures))
    align = 14  # 16 KiB page boundary
    for arch in architectures:
        output = work / arch
        subprocess.run([zig, "cc", "-target", f"{arch}-macos.11.0", "-Oz", "-s",
                        HERE / "mac.c", "-o", output], cwd=work, check=True)
        data = output.read_bytes()
        cpu, subtype = unpack_from("<II", data, 4)
        binary.extend(bytes(-len(binary) % (1 << align)))
        header.extend(pack(">IIIII", cpu, subtype, len(binary), len(data), align))
        binary.extend(data)
    binary[:len(header)] = header
    return binary


def build_mac(folder, work, zig):
    contents = folder / f"{GAME}.app/Contents"
    (contents / "MacOS").mkdir(parents=True)
    (contents / "Resources").mkdir()
    launcher = contents / "MacOS/AWorthy"
    launcher.write_bytes(universal_binary(work, zig))
    launcher.chmod(0o755)
    (contents / "Resources/AWorthy.icns").write_bytes(build_icns())
    (contents / "Info.plist").write_bytes(plistlib.dumps(dict(
        CFBundleName=GAME, CFBundleDisplayName=GAME, CFBundleExecutable="AWorthy",
        CFBundleIconFile="AWorthy.icns", CFBundleIdentifier="com.a-worthy.adventure.desktop",
        CFBundlePackageType="APPL", CFBundleInfoDictionaryVersion="6.0",
        CFBundleVersion="1", CFBundleShortVersionString="1.0", LSMinimumSystemVersion="11.0",
        NSHighResolutionCapable=True,
    )))
    (folder / "Open in browser.webloc").write_bytes(plistlib.dumps({"URL": URL}))


def package(platform, builder, out, zig):
    with tempfile.TemporaryDirectory(dir=out) as tmp:
        work = Path(tmp)
        folder = work / GAME
        folder.mkdir()
        builder(folder, work, zig)
        shutil.copy(HERE / "Start here.txt", folder)
        destination = out / f"A-Worthy-Adventure-{platform}.zip"
        with ZipFile(destination, "w", compression=ZIP_DEFLATED) as archive:
            for path in sorted(folder.rglob("*")):
                if path.is_file():
                    archive.write(path, path.relative_to(work))
        print(destination, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True, help="Folder outside the repository")
    parser.add_argument("--zig", default="zig", help="Zig executable name or absolute path")
    args = parser.parse_args()
    destination = args.out.resolve()
    if HERE.parent in (destination, *destination.parents):
        parser.error("Select a destination outside the repository.")
    destination.mkdir(parents=True, exist_ok=True)
    package("Mac", build_mac, destination, args.zig)
    package("Windows", build_windows, destination, args.zig)

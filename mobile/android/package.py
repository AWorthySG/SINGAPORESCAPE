#!/usr/bin/env python3
"""Build the Android launcher with Android SDK tools, separate from the game site."""
import argparse
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import tempfile
from zipfile import ZipFile, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ART = HERE.parents[1] / 'assets' / 'app'
SDK = Path(os.getenv('ANDROID_HOME', os.getenv('ANDROID_SDK_ROOT', '')))
TOOLS = Path(os.getenv('ANDROID_BUILD_TOOLS', SDK / 'build-tools/35.0.0'))
PLATFORM = Path(os.getenv('ANDROID_JAR', SDK / 'platforms/android-35/android.jar'))
FRAMEWORK = Path(os.getenv('ANDROID_RESOURCES', PLATFORM))
PACKAGE = 'com.aworthy.adventure'


def run(*args, env=None, cwd=None):
    subprocess.run(args, check=True, env=env, cwd=cwd)


def preview_key(folder):
    store = folder / 'preview.p12'
    env = dict(os.environ, APK_PREVIEW_PASSWORD=secrets.token_urlsafe(30))
    run('keytool', '-genkeypair', '-keyalg', 'RSA', '-keysize', '3072', '-validity', '365',
        '-alias', 'preview', '-keystore', store, '-storetype', 'PKCS12',
        '-storepass:env', 'APK_PREVIEW_PASSWORD', '-dname', 'CN=A-Worthy Local Preview',
        '-noprompt', env=env)
    return ['--ks', store, '--ks-key-alias', 'preview', '--ks-pass', 'env:APK_PREVIEW_PASSWORD'], env


def release_key():
    return ['--ks', Path(os.environ['ANDROID_SIGNING_STORE']).resolve(),
            '--ks-key-alias', os.environ['ANDROID_SIGNING_ALIAS'],
            '--ks-pass', 'env:ANDROID_STORE_PASSWORD', '--key-pass', 'env:ANDROID_KEY_PASSWORD'], os.environ


def package(options, folder):
    preview = not options.release
    name = 'A-Worthy Preview' if preview else 'A-Worthy Adventure'
    package_id = PACKAGE + '.preview' if preview else PACKAGE
    resources = folder / 'res'
    shutil.copytree(HERE / 'res', resources)
    (resources / 'values/name.xml').write_text(
        '<resources><string name="app_name">' + name + '</string></resources>', encoding='utf-8')
    (resources / 'drawable-nodpi').mkdir()
    shutil.copyfile(ART / 'icon-maskable-512.png', resources / 'drawable-nodpi/game_icon.png')
    objects = folder / 'res.zip'
    run(TOOLS / 'aapt2', 'compile', '--dir', resources, '-o', objects)
    raw = folder / 'compiled.apk'
    generated = folder / 'generated'
    generated.mkdir()
    run(TOOLS / 'aapt2', 'link', '-o', raw, '-I', FRAMEWORK, '--manifest', HERE / 'AndroidManifest.xml',
        '--rename-manifest-package', package_id, '--custom-package', PACKAGE,
        '--version-code', str(options.version_code), '--version-name', options.version_name,
        '--java', generated, objects)
    classes = folder / 'classes'
    classes.mkdir()
    sources = sorted((HERE / 'src').rglob('*.java')) + sorted(generated.rglob('*.java'))
    run('javac', '-encoding', 'UTF-8', '-source', '8', '-target', '8',
        '-classpath', PLATFORM, '-d', classes, *sources)
    run(TOOLS / 'd8', '--release', '--min-api', '29', '--lib', PLATFORM,
        '--output', folder, *sorted(classes.rglob('*.class')))
    with ZipFile(raw, 'a') as archive:
        archive.write(folder / 'classes.dex', 'classes.dex', compress_type=ZIP_DEFLATED)
    aligned = folder / 'aligned.apk'
    run(TOOLS / 'zipalign', '-f', '4', raw, aligned)
    signing_args, signing_env = preview_key(folder) if preview else release_key()
    signed = folder / 'signed.apk'
    run(TOOLS / 'apksigner', 'sign', '--v4-signing-enabled', 'false',
        *signing_args, '--out', signed, aligned, env=signing_env)
    options.out.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(signed, options.out)
    print(f'{package_id} → {options.out}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--release', action='store_true', help='require an external release keystore')
    parser.add_argument('--out', type=Path, required=True)
    parser.add_argument('--version-code', type=int, default=1)
    parser.add_argument('--version-name', default='1.0')
    with tempfile.TemporaryDirectory(prefix='aworthy-apk-') as scratch:
        package(parser.parse_args(), Path(scratch))

// Release tooling only. Keep packages, Electron downloads, and products out
// of the game repository. See desktop/README.md for the pinned toolchain.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream, cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync,
  statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import { buildSite } from '../tools/build-site.mjs';
import { writeDownloads } from './publish.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const { values } = parseArgs({ options: {
  work: { type: 'string' }, platform: { type: 'string', default: 'both' }
} });
if (!values.work || !['both', 'mac', 'windows'].includes(values.platform))
  throw new Error('Specify --work /absolute/path/outside/repo [--platform mac|windows|both]');
const work = resolve(values.work);
if (work === root || work.startsWith(root + sep)) throw new Error('Use a separate build folder');
const cache = join(work, 'cache');
const out = join(work, 'published');
const load = createRequire(join(work, 'npm', 'package.json'));
const getTool = name => import(pathToFileURL(load.resolve(name)));
const { packager } = await getTool('@electron/packager');
const { createPackage, getRawHeader } = await getTool('@electron/asar');
const { flipFuses, FuseVersion, FuseV1Options: fuse } = await getTool('@electron/fuses');
const spec = JSON.parse(readFileSync(join(here, 'standalone/package.json')));
const { productName: game, version } = spec;
const electronVersion = '45.8.3';
const targets = {
  mac: { platform: 'darwin', arch: 'arm64', file: 'A-Worthy-Adventure-' + version + '-Mac-Apple-Silicon.zip',
    sha256: '84f1ec67f762bcdefc201c230cbbf289259e9e095ff7327094f6a3c9776a9cb2' },
  windows: { platform: 'win32', arch: 'x64', file: 'A-Worthy-Adventure-' + version + '-Windows-x64-Setup.exe',
    sha256: 'ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600' }
};

async function digest(file) {
  const hash = createHash('sha256');
  for await (const bytes of createReadStream(file)) hash.update(bytes);
  return hash.digest('hex');
}

function run(cmd, args, cwd = here) {
  execFileSync(cmd, args, { cwd, stdio: 'inherit' });
}

function bundle(dir) {
  cpSync(join(here, 'standalone'), dir, { recursive: true,
    filter: file => file === join(here, 'standalone') || /\.(cjs|js|html|css|json)$/.test(file) });
  const solo = join(dir, 'solo');
  buildSite({ out: solo, browser3D: true });
  for (const name of readdirSync(join(solo, 'js'))) {
    if (name.endsWith('.map')) rmSync(join(solo, 'js', name));
  }
  const page = join(solo, 'index.html');
  writeFileSync(page, readFileSync(page, 'utf8')
    .replace('Your character is saved in this browser.', 'Your solo character is saved on this computer.'));
}

async function lockRuntime(binary) {
  await flipFuses(binary, {
    version: FuseVersion.V1,
    [fuse.RunAsNode]: false,
    [fuse.EnableCookieEncryption]: true,
    [fuse.EnableNodeOptionsEnvironmentVariable]: false,
    [fuse.EnableNodeCliInspectArguments]: false,
    [fuse.EnableEmbeddedAsarIntegrityValidation]: true,
    [fuse.OnlyLoadAppFromAsar]: true,
    [fuse.GrantFileProtocolExtraPrivileges]: false
  });
}

// Cross-packaging on Linux has no Apple codesign command. Use Electron's v1
// digest in its existing arm64 slot and seal the *whole* bundle with rcodesign
// after all mutations. A distribution certificate is a separate release step.
function sealMac(bundle, asar) {
  const framework = join(bundle, 'Contents/Frameworks/Electron Framework.framework/Electron Framework');
  const bytes = readFileSync(framework);
  const tag = Buffer.from('AGbevlPCksUGKNL8TSn7wGmJEuJsXb2A');
  const at = bytes.indexOf(tag);
  if (at < 0 || at + tag.length + 34 > bytes.length || bytes.lastIndexOf(tag) !== at)
    throw new Error('The arm64 Electron integrity slot changed');
  const hash = createHash('sha256').update(getRawHeader(asar).headerString).digest('hex');
  const integrity = createHash('sha256').update('Resources/app.asar').update('SHA256').update(hash).digest();
  Buffer.concat([Buffer.from([1, 1]), integrity]).copy(bytes, at + tag.length);
  writeFileSync(framework, bytes);
  run(process.env.RCODESIGN || 'rcodesign', ['sign', bundle]);
}

async function mac(runtime, file, asar) {
  const app = join(runtime, game + '.app');
  const resources = join(app, 'Contents/Resources');
  for (const name of ['LICENSE', 'LICENSES.chromium.html']) {
    cpSync(join(runtime, name), join(resources, name));
  }
  await lockRuntime(app);
  sealMac(app, asar);
  const pkg = game + '.app/Contents/Resources/app.asar';
  cpSync(join(here, 'Mac install.txt'), join(runtime, 'Mac install.txt'));
  run('zip', ['-qy', '-r', '-6', file, game + '.app', 'Mac install.txt', '-x', pkg], runtime);
  run('zip', ['-q', '-0', file, pkg], runtime);
}

async function windows(runtime, file, icon, temp) {
  await lockRuntime(join(runtime, game + '.exe'));
  const remove = join(temp, 'remove.nsh');
  const folders = [], files = [];
  let size = 0;
  for (const name of readdirSync(runtime, { recursive: true })) {
    if (/[$"\r\n]/.test(name)) throw new Error('Unexpected path in Electron archive');
    const info = statSync(join(runtime, name));
    const quoted = '"$INSTDIR\\' + name.replaceAll('/', '\\') + '"';
    if (info.isDirectory()) folders.push('RMDir ' + quoted);
    else { files.push('Delete ' + quoted); size += info.size; }
  }
  writeFileSync(remove, [...files, ...folders.sort((a, b) => b.length - a.length)].join('\n') + '\n');
  run(process.env.MAKENSIS || 'makensis', ['-V2', '-INPUTCHARSET', 'UTF8', '-DOUTPUT=' + file,
    '-DVERSION=' + version, '-DSOURCE=' + runtime, '-DICON=' + icon, '-DREMOVE=' + remove,
    '-DSIZE=' + Math.ceil(size / 1024), join(here, 'installer.nsi')]);
}

async function build(temp) {
  const appDir = join(temp, 'client');
  const asar = join(temp, 'app.asar');
  bundle(appDir);
  await createPackage(appDir, asar);
  const products = {};
  for (const [key, target] of Object.entries(targets)) {
    if (values.platform !== 'both' && key !== values.platform) continue;
    const { platform, arch } = target;
    const zip = join(cache, ['electron-v' + electronVersion, platform, arch].join('-') + '.zip');
    if (await digest(zip) !== target.sha256) throw new Error('Unrecognised Electron archive: ' + zip);
    const icon = join(temp, platform === 'darwin' ? 'Adventure.icns' : 'Adventure.ico');
    if (platform === 'darwin') {
      run('python3', ['-B', '-c', 'import package,sys; package.Path(sys.argv[1]).write_bytes(package.build_icns())', icon]);
    } else {
      run('magick', [join(root, 'assets/app/icon-512.png'), '-define', 'icon:auto-resize=256,128,64,48,32,24,16', icon]);
    }
    const [runtime] = await packager({
      platform, arch, dir: appDir, name: game, appBundleId: 'com.a-worthy.adventure.game',
      appCategoryType: 'public.app-category.games', appVersion: version, buildVersion: version,
      win32metadata: { CompanyName: spec.author }, icon, prebuiltAsar: asar,
      electronVersion, electronZipDir: cache, asarIntegrityDigest: false, osxSign: false,
      out: join(temp, 'runtimes'), tmpdir: temp
    });
    const archive = join(temp, target.file);
    if (platform === 'darwin') await mac(runtime, archive, asar);
    else await windows(runtime, archive, icon, temp);
    const sha256 = await digest(archive);
    const final = join(out, target.file);
    cpSync(archive, final);
    writeFileSync(final + '.sha256', sha256 + '  ' + target.file + '\n');
    products[key] = { file: target.file, sha256 };
    console.log(final, statSync(final).size, sha256);
  }
  if (values.platform === 'both') writeDownloads(out, join(work, 'downloads'), products, version, asar);
}

mkdirSync(out, { recursive: true });
const temp = mkdtempSync(join(work, 'build-'));
try { await build(temp); }
finally { rmSync(temp, { recursive: true, force: true }); }

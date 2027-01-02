'use strict';

const byId = id => document.getElementById(id);
const platforms = document.querySelectorAll('[data-os]');
const download = byId('download');
const progress = document.querySelector('progress');
const save = byId('save');
const message = byId('message');
const mb = bytes => Math.round(bytes / 1e6) + ' MB';
const sizeText = product => mb(product.size);
let release, os, active;
const pieces = new Map();
const preferred = () => location.hash === '#mac' || location.hash === '#windows'
  ? location.hash.slice(1) : /Windows/i.test(navigator.userAgent) ? 'windows' : 'mac';

function discard() {
  if (save.hasAttribute('href')) URL.revokeObjectURL(save.href);
  save.removeAttribute('href');
  save.hidden = true;
  pieces.clear();
}

function select(platform) {
  if (active) return;
  if (os !== platform) {
    discard();
    message.textContent = '';
  }
  os = platform;
  const mac = os === 'mac';
  for (const tab of platforms) tab.setAttribute('aria-pressed', tab.dataset.os === os ? 'true' : 'false');
  for (const steps of document.querySelectorAll('[data-steps]')) steps.hidden = steps.dataset.steps !== os;
  byId('system').textContent = mac ? 'Apple silicon (M-series) · macOS 13 or later' : 'Windows 10 or 11 · 64-bit x64';
  byId('shortcuts').textContent = mac
    ? 'Use Command + Shift + H to return to the start screen and Control + Command + F for full screen.'
    : 'Use Ctrl + Shift + H to return to the start screen and F11 for full screen.';
  byId('hashHelp').textContent = mac
    ? 'In Terminal, type “shasum -a 256 ”, drag the ZIP into the window and press Return.'
    : 'In PowerShell, type “Get-FileHash ”, drag the setup file into the window and press Enter.';
  if (!release) return;
  const product = release.products[os];
  byId('label').textContent = (mac ? 'Download for Mac' : 'Download for Windows') + ' · ' + sizeText(product);
  byId('filename').textContent = product.file;
  byId('digest').textContent = product.sha256;
  download.disabled = false;
}

async function loadRelease() {
  download.disabled = true;
  message.textContent = '';
  try {
    const response = await fetch('release.json', { cache: 'no-store' });
    if (!response.ok) throw new Error();
    const data = await response.json();
    for (const platform of ['mac', 'windows']) {
      const packageInfo = data.products[platform];
      if (!/^A-Worthy-Adventure-[\d.]+-(Mac-Apple-Silicon\.zip|Windows-x64-Setup\.exe)$/.test(packageInfo.file) ||
          !/^[a-f0-9]{64}$/.test(packageInfo.sha256) || !packageInfo.parts.length ||
          !packageInfo.parts.every(p => /^[a-f0-9]{64}$/.test(p.hash) && Number.isSafeInteger(p.size) && p.size > 0) ||
          packageInfo.parts.reduce((sum, part) => sum + part.size, 0) !== packageInfo.size) throw new Error();
    }
    release = data;
    byId('version').textContent = 'Version ' + release.version;
    select(os);
  } catch {
    message.textContent = 'Couldn’t load the download details. Check your connection and retry.';
    byId('label').textContent = 'Retry';
    download.disabled = false;
  }
}

async function readPart(part, signal) {
  for (let attempt = 0; attempt < 4; attempt++) {
    if (signal.aborted) throw signal.reason;
    const request = new AbortController();
    const stop = () => request.abort();
    signal.addEventListener('abort', stop, { once: true });
    const timer = setTimeout(stop, 45000);
    try {
      const response = await fetch('parts/' + part.hash + '.part', {
        signal: request.signal, cache: attempt ? 'reload' : 'default'
      });
      if (!response.ok) throw new Error('Interrupted transfer');
      const bytes = await response.arrayBuffer();
      if (bytes.byteLength !== part.size) throw new Error('Incomplete part');
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      const hash = Array.from(digest, n => n.toString(16).padStart(2, '0')).join('');
      if (hash !== part.hash) throw new Error('Unexpected part');
      // Blob storage lets the browser move completed data off the JS heap.
      return new Blob([bytes]);
    } catch (error) {
      if (signal.aborted || attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 650 * (2 ** attempt)));
    } finally {
      clearTimeout(timer);
      signal.removeEventListener('abort', stop);
    }
  }
}

async function startDownload() {
  if (active) return;
  if (!release) return loadRelease();
  if (!crypto.subtle) {
    message.textContent = 'Open this page in an up-to-date browser over HTTPS to verify downloads.';
    return;
  }
  if (!save.hidden) { save.click(); return; }
  const product = release.products[os];
  const job = active = new AbortController();
  const signal = job.signal;
  download.disabled = true;
  platforms.forEach(tab => { tab.disabled = true; });
  byId('activity').hidden = false;
  let cursor = 0, received = 0;
  const update = () => {
    progress.value = received / product.size;
    byId('label').textContent = 'Downloading · ' + Math.floor(100 * progress.value) + '%';
    message.textContent = mb(received) + ' of ' + sizeText(product) + ' verified';
  };
  const consume = async () => {
    while (!signal.aborted && cursor < product.parts.length) {
      const part = product.parts[cursor++];
      if (!pieces.has(part.hash)) {
        const blob = await readPart(part, signal);
        if (signal.aborted) return;
        pieces.set(part.hash, blob);
      }
      received += part.size;
      update();
    }
  };
  try {
    update();
    await Promise.all(Array.from({ length: 4 }, consume));
    if (signal.aborted) throw signal.reason;
    const file = new Blob(product.parts.map(part => pieces.get(part.hash)), { type: 'application/octet-stream' });
    if (file.size !== product.size) throw new Error('Incomplete file');
    discard();
    save.href = URL.createObjectURL(file);
    save.download = product.file;
    save.hidden = false;
    save.click();
    message.textContent = 'All parts verified. If your download didn’t start, use the save link below.';
  } catch {
    if (signal.aborted) {
      discard();
      message.textContent = 'Download cancelled.';
    } else {
      job.abort();
      message.textContent = 'The download was interrupted. Retry to continue from the parts already verified.';
    }
  } finally {
    active = null;
    byId('activity').hidden = true;
    platforms.forEach(tab => { tab.disabled = false; });
    select(os);
    if (pieces.size) byId('label').textContent = 'Resume download';
    if (!save.hidden) byId('label').textContent = 'Save ' + (os === 'mac' ? 'Mac ZIP' : 'Windows setup');
  }
}

for (const tab of platforms) {
  tab.addEventListener('click', () => {
    if (active) return;
    history.replaceState(null, '', '#' + tab.dataset.os);
    select(tab.dataset.os);
  });
}
window.addEventListener('hashchange', () => select(preferred()));
byId('cancel').addEventListener('click', () => active?.abort());
download.addEventListener('click', startDownload);
const iphone = /iPhone|iPod|iPad/i.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
if (location.hash === '#iphone' || (iphone && !['#windows', '#mac'].includes(location.hash))) {
  location.replace(byId('iphone').href);
} else {
  select(preferred());
  loadRelease();
}

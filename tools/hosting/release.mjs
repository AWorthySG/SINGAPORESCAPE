// One directory per publication. Both sites must stay available until the
// uploader has accepted the last asset. A build-only call still keeps its
// output for the caller, as expected by packaging tools and GitHub Pages.
import { spawn } from 'node:child_process';
import { lstatSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { buildSite } from '../build-site.mjs';

export async function withRelease(publish, { parent = tmpdir(), build = buildSite } = {}) {
  const root = mkdtempSync(join(resolve(parent), 'aworthy-release-'));
  const { dev, ino } = lstatSync(root);
  const online = join(root, 'online'), browser = join(root, 'browser');
  function remove() {
    // Never sweep scratch, previous backups, a concurrent release or even a
    // replacement directory at the same path. All upload metadata stays here.
    const current = lstatSync(root, { throwIfNoEntry: false });
    if (!current) return;
    if (!current.isDirectory() || current.dev !== dev || current.ino !== ino) {
      throw new Error('Release directory changed. Left it untouched at ' + root);
    }
    rmSync(root, { recursive: true, maxRetries: 3, retryDelay: 180 });
  }
  process.once('exit', remove);
  try {
    await build({ online: true, out: online });
    await build({ browser3D: true, iphone: true, out: browser });
    return await publish({ root, online, browser });
  } finally {
    process.off('exit', remove);
    remove();
  }
}

function upload(command, args, { online, browser }, signal) {
  return new Promise((done, fail) => {
    const child = spawn(command, [...args, online, browser], { stdio: 'inherit', signal });
    child.on('error', fail);
    child.on('close', (code, stopped) => {
      if (code === 0) done();
      else fail(new Error('Publisher exited with ' + (stopped || code)));
    });
  });
}

// A connector runs outside Node. Its caller holds stdin open while publishing
// and writes "published" when both sites accept the release. EOF cancels.
async function connector({ root }, signal) {
  const lines = createInterface({ input: process.stdin, terminal: false, signal });
  try {
    console.log('Release directory ' + root);
    for await (const line of lines) {
      if (line.trim() === 'published') return;
      break;
    }
    throw new Error('Connector publication was interrupted');
  } finally {
    lines.close();
    process.stdin.pause();
  }
}

async function main([cmd, ...args]) {
  if (!cmd || cmd === '--connector' && args.length) {
    throw new Error('Usage: node tools/hosting/release.mjs --connector | <publisher> [arguments]');
  }
  const stop = new AbortController();
  const cancel = () => stop.abort();
  const signals = ['SIGINT', 'SIGTERM', 'SIGHUP'];
  for (const sig of signals) process.once(sig, cancel);
  try {
    await withRelease(paths => cmd === '--connector'
      ? connector(paths, stop.signal)
      : upload(cmd, args, paths, stop.signal));
    console.log('Removed temporary release files.');
  } finally {
    for (const sig of signals) process.off(sig, cancel);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}

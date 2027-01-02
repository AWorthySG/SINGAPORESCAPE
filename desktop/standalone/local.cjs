'use strict';

const { readFile } = require('node:fs/promises');
const { join, extname } = require('node:path');

const SOLO = 'https://solo.aworthy.invalid';
const ONLINE = 'https://adventure.a-worthy.com';
const BROWSER = 'https://adventure-3d.a-worthy.com';
const START = 'https://start.aworthy.invalid';
const pages = new Set(['/', '/index.html', '/preview-3d', '/preview-3d/', '/preview-3d/index.html',
  '/gallery-3d', '/gallery-3d/', '/gallery-3d/index.html']);

function pageMode(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || !pages.has(url.pathname)) return null;
    if (url.origin === ONLINE) return 'online';
    if (url.origin === SOLO || url.origin === BROWSER) return 'solo';
  } catch { /* Malformed URL */ }
  return null;
}

const contentTypes = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon',
  '.avif': 'image/avif', '.gif': 'image/gif', '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.webm': 'video/webm',
  '.glb': 'model/gltf-binary', '.txt': 'text/plain; charset=utf-8'
};

// A stable secure origin lets the normal module workers, canvas, import and
// local save code run without a server, an open TCP port or file: permissions.
function soloAsset(value) {
  try {
    const url = new URL(value);
    if (url.origin !== SOLO || url.protocol !== 'https:' || url.username || url.password) return null;
    const parts = url.pathname.split('/').slice(1).map(decodeURIComponent);
    if (parts.at(-1) === '') parts[parts.length - 1] = 'index.html';
    if (parts.some(s => !s || s.startsWith('.') || /[\\/:?\x00-\x1f]/.test(s) || /[. ]$/.test(s))) return null;
    return join(__dirname, 'solo', ...parts);
  } catch { return null; }
}

const startFiles = new Set(['home.html', 'home.css', 'home.js', 'solo/assets/title/kampong-evening.webp',
  'solo/assets/title/kampong-guide.webp', 'solo/assets/fonts/nunito-latin-wght-normal.woff2']);

async function serveStart(req) {
  const url = new URL(req.url);
  const name = url.pathname.slice(1);
  if (url.origin !== START || !startFiles.has(name) || req.method !== 'GET') {
    return new Response(null, { status: 403 });
  }
  return readAsset(req, join(__dirname, name));
}

async function serveSolo(req) {
  if (!['GET', 'HEAD'].includes(req.method)) return new Response(null, { status: 405 });
  const file = soloAsset(req.url);
  if (!file) return new Response(null, { status: 403 });
  if (['/preview-3d', '/gallery-3d'].includes(new URL(req.url).pathname)) {
    const dst = new URL(req.url);
    dst.pathname += '/';
    return Response.redirect(dst, 308);
  }
  return readAsset(req, file);
}

async function readAsset(req, file) {
  try {
    const bytes = await readFile(file);
    const headers = { 'Content-Type': contentTypes[extname(file).toLowerCase()] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'no-store',
      'Content-Length': String(bytes.length), 'Accept-Ranges': 'bytes' };
    if (req.method === 'HEAD') return new Response(null, { headers });
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
    if (range && (range[1] || range[2])) {
      const start = range[1] ? Number(range[1]) : Math.max(0, bytes.length - Number(range[2]));
      const end = range[1] && range[2] ? Math.min(Number(range[2]), bytes.length - 1) : bytes.length - 1;
      if (start > end) return new Response(null, { status: 416, headers: { 'Content-Range': 'bytes */' + bytes.length } });
      headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + bytes.length;
      headers['Content-Length'] = String(end - start + 1);
      return new Response(bytes.subarray(start, end + 1), { status: 206, headers });
    }
    return new Response(bytes, { headers });
  } catch { return new Response(null, { status: 404 }); }
}

module.exports = { START, SOLO, ONLINE, pageMode, soloAsset, serveStart, serveSolo };

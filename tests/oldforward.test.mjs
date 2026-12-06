// The inline script at the top of index.html sends visitors of the old
// github.io address to the new home before the page loads anything else. It
// must do exactly what forwardToNewHome (src/game/transfer.js) does, and
// nothing anywhere else.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const START = '<!-- old-address forward', END = '<!-- /old-address forward -->';
const block = html.slice(html.indexOf(START), html.indexOf(END));
const source = /<script>([\s\S]*?)<\/script>/.exec(block)?.[1];

const storage = (data = {}, broken = false) => ({
  getItem(k) { if (broken) throw new Error('blocked'); return k in data ? data[k] : null; },
  setItem(k, v) { data[k] = String(v); }, removeItem(k) { delete data[k]; },
});

/** Run the inline script as the browser would; returns where it sent the page and what it wrote. */
function run(hostname, { hash = '', store = storage(), noStorage = false } = {}) {
  const out = { went: null, written: [] };
  const location = { hostname, hash, replace(u) { out.went = u; } };
  const context = {
    location, TextEncoder, btoa,
    document: { write(s) { out.written.push(s); } },
  };
  Object.defineProperty(context, 'localStorage', { get() { if (noStorage) throw new Error('denied'); return store; } });
  vm.runInNewContext(source, context);
  return out;
}

test('the forward script sits at the very top of the page, before any stylesheet or module', () => {
  assert.ok(source, 'index.html has the old-address forward script');
  const at = html.indexOf(START);
  assert.ok(at > 0 && at < html.indexOf('<link'), 'it comes before every <link>');
  assert.ok(at < html.indexOf('modulepreload'), 'and before the module preloads');
  assert.ok(at < html.indexOf('<script type="module"'), 'and before the game');
});

test('the forward script does nothing on the new home, localhost or anywhere else', () => {
  for (const h of ['adventure.a-worthy.com', 'localhost', '127.0.0.1', '', 'aworthysg.github.io.evil.example']) {
    const r = run(h, { store: storage({ 'singaporescape:save:v1': '{"v":1}' }) });
    assert.equal(r.went, null, h);
    assert.deepEqual(r.written, [], h);
  }
});

test('on the old address it forwards with the same link forwardToNewHome makes, and stops the page loading', async () => {
  const { forwardToNewHome, NEW_HOME } = await import('../src/game/transfer.js');
  const raw = JSON.stringify({ version: 1, name: 'Ah Boy 阿弟 ✨', coins: 2468, filler: 'x'.repeat(70000) });
  const data = { 'singaporescape:save:v1': raw };
  const before = globalThis.localStorage;
  globalThis.localStorage = storage(data);
  try {
    const want = { hostname: 'aworthysg.github.io', went: null, replace(u) { this.went = u; } };
    assert.equal(forwardToNewHome(want), true);
    const r = run('aworthysg.github.io', { store: storage(data) });
    assert.equal(r.went, want.went);
    assert.ok(r.went.startsWith(NEW_HOME + '#transfer='));
    assert.deepEqual(r.written, ['<plaintext hidden>']);
    // No save: forwarded all the same, without one (as forwardToNewHome does).
    globalThis.localStorage = storage();
    const bare = { hostname: 'aworthysg.github.io', went: null, replace(u) { this.went = u; } };
    forwardToNewHome(bare);
    assert.equal(run('aworthysg.github.io').went, bare.went);
    assert.equal(bare.went, NEW_HOME);
  } finally { globalThis.localStorage = before; }
  // Storage blocked: still forwarded, just without a save.
  assert.equal(run('aworthysg.github.io', { noStorage: true }).went, NEW_HOME);
  assert.equal(run('aworthysg.github.io', { store: storage({}, true) }).went, NEW_HOME);
});

test('a link bringing a save in (#transfer=) is left to the game, which imports it first', () => {
  const r = run('aworthysg.github.io', { hash: '#transfer=AWA1:abc:00000000' });
  assert.equal(r.went, null);
  assert.deepEqual(r.written, []);
});

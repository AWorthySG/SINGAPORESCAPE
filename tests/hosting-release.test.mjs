import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { withRelease } from '../tools/hosting/release.mjs';

function workspace(t) {
  const parent = mkdtempSync(join(tmpdir(), 'adventure-staging-'));
  t.after(() => rmSync(parent, { force: true, recursive: true }));
  for (const name of ['first', 'second']) mkdirSync(join(parent, name));
  return parent;
}

function build({ online, browser3D, out }) {
  assert.equal(!!online, out.endsWith('online'));
  assert.equal(!!browser3D, out.endsWith('browser'));
  mkdirSync(out);
  writeFileSync(join(out, 'index.html'), 'game');
}

test('a release keeps both sites until the uploader finishes and only removes its own output', async t => {
  const parent = workspace(t);
  const result = await withRelease(async ({ root, online, browser }) => {
    writeFileSync(join(root, 'manifest.json'), '{}');
    await withRelease(async other => {
      assert.notEqual(other.root, root);
    }, { parent, build });
    for (const path of [online, browser]) assert.ok(existsSync(join(path, 'index.html')));
    return 'published';
  }, { parent, build });
  assert.equal(result, 'published');
  assert.deepEqual(readdirSync(parent).sort(), ['first', 'second']);
});

test('partial builds and interrupted publications do not leave temporary files', async t => {
  const parent = workspace(t);
  await assert.rejects(withRelease(() => assert.fail('should not publish a partial build'), {
    parent,
    build(opts) {
      if (opts.browser3D) throw new Error('browser build stopped');
      build(opts);
    },
  }), /browser build stopped/);
  await assert.rejects(withRelease(async ({ root }) => {
    writeFileSync(join(root, 'partial-upload'), 'scratch');
    throw new Error('upload cancelled');
  }, { parent, build }), /upload cancelled/);
  assert.deepEqual(readdirSync(parent).sort(), ['first', 'second']);
});

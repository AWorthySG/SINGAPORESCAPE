// Fetch only a public, release-pinned layout while the account is being
// verified. Don't delay a slow link or make startup depend on an extra file.
const published = typeof __AWA_ISLAND__ === 'undefined' ? null : __AWA_ISLAND__;
let pending;
export function warmIsland() {
  if (!published || navigator.connection?.saveData || !globalThis.crypto?.subtle) return;
  pending = fetch(published.path, { cache: 'force-cache', priority: 'low', credentials: 'omit' }).then(async r => {
    if (!r.ok) return;
    const bytes = await r.arrayBuffer();
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (Array.from(hash, x => x.toString(16).padStart(2, '0')).join('') === published.digest) {
      return new TextDecoder().decode(bytes);
    }
  }).catch(() => null);
}

/** The island in a prepared JSON file (tools/prepare-island.mjs writes it):
 *  its terrain back from runs, and its seeded placements (bakedPlacements.js)
 *  as they were recorded. Null when the file doesn't hold a whole map. */
export function readIsland(json) {
  const { runs, ...island } = JSON.parse(json);
  const terrain = new Uint8Array(island.width * island.height);
  let offset = 0;
  for (let i = 0; i < runs.length; i += 2) {
    terrain.fill(runs[i + 1], offset, offset + runs[i]);
    offset += runs[i];
  }
  if (offset !== terrain.length) return null;
  island.terrain = terrain;
  return island;
}

export async function launchIsland() {
  if (!pending) return null;
  const json = await Promise.race([pending, new Promise(r => setTimeout(r, 90, null))]);
  if (!json) return null;
  return readIsland(json);
}

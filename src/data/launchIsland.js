// Fetch only a public, release-pinned layout while the account is being
// verified. Startup never depends on it: without it (Save-Data, a failed
// fetch, or a link too slow for ISLAND_WAIT_MS) the island is built on the
// device. It runs at normal priority because the world build waits on it.
//
// index.html starts this same download earlier, while the game's script is
// still loading (a <link rel="preload"> on the same terms as here), and this
// fetch then takes that response. The browser only pairs the two if they ask
// in the same way (URL, destination, mode and credentials), or it downloads
// the file twice. A fetch() is destination '' and mode 'cors', which the link
// matches with as="fetch" and crossorigin="anonymous". That attribute sends
// same-origin credentials, and no value of crossorigin can ask for 'omit', so
// this fetch sends same-origin credentials too (the file is our own and
// public: that only adds the site's cookies, if any). The cache mode isn't
// part of the match: force-cache still lets a fetch that finds no preload use
// a stored copy without asking the server.
const published = typeof __AWA_ISLAND__ === 'undefined' ? null : __AWA_ISLAND__;
let pending;
export function warmIsland() {
  if (!published || navigator.connection?.saveData || !globalThis.crypto?.subtle) return;
  pending = fetch(published.path, { cache: 'force-cache', credentials: 'same-origin' }).then(async r => {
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

// How long the world build waits for the prepared file. Building the island
// on the device instead costs seconds of CPU on a slow phone (the whole map,
// then every placement search), while the file is about 170 KB on the wire,
// so it's worth waiting for while the title is on screen. A failed or missing
// fetch settles at once and never waits this long.
const ISLAND_WAIT_MS = 3000;

export async function launchIsland() {
  if (!pending) return null;
  const json = await Promise.race([pending, new Promise(r => setTimeout(r, ISLAND_WAIT_MS, null))]);
  if (!json) return null;
  return readIsland(json);
}

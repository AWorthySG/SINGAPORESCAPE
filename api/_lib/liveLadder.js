// The ranked live ladder lives in the live match Worker (tools/live-arena),
// which can't check account tokens. This action checks the signed-in
// account here, then asks the Worker for that account's standing with a
// shared key that never reaches a browser.
//
// Environment (Vercel):
//   LIVE_LADDER_SECRET  the same value as the Worker's LADDER_SECRET secret
//                       (16+ characters). Unset: { configured: false }, and
//                       the lobby shows the ladder as "coming soon".
//   LIVE_ARENA_URL      optional, the Worker's https origin; defaults to the
//                       workers.dev address the game connects to.
import { HttpError } from './http.js';
import { LIVE_HOST } from '../../src/arena/liveProtocol.js';

const FORMATS = new Set(['1v1', '2v2', 'ffa4']);

export function ladderConfig(env = process.env) {
  const secret = env.LIVE_LADDER_SECRET || '';
  const url = (env.LIVE_ARENA_URL || 'https://' + LIVE_HOST).replace(/\/+$/, '');
  return secret.length >= 16 && /^https:\/\//.test(url) ? { url, secret } : null;
}

export async function liveLadder(deps, user, { format = '1v1' } = {}) {
  if (!FORMATS.has(format)) throw new HttpError(400, 'Choose 1v1, 2v2 or free-for-all.', 'bad_format');
  const config = deps.ladder !== undefined ? deps.ladder : ladderConfig();
  if (!config) return { configured: false };
  const fetcher = deps.fetch || globalThis.fetch;
  try {
    const response = await fetcher(config.url + '/ladder/me?user=' + encodeURIComponent(user) + '&format=' + format, {
      headers: { 'X-Ladder-Key': config.secret }, redirect: 'error', signal: AbortSignal.timeout(5000),
    });
    // An older Worker (404) or one without the secret (403, 503).
    if (!response.ok) return { configured: true, available: false };
    return { configured: true, available: true, ...(await response.json()) };
  } catch {
    return { configured: true, available: false };
  }
}

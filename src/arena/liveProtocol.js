// Which live server the client talks to. The Worker in tools/live-arena is
// published by hand, separately from the site, so a new site can meet an
// old Worker. awa-v3 (this version) runs the battleground with 1v1, 2v2
// and four-player free-for-all; awa-v2 only knows the classic 1v1 court.
//
// A v3 Worker answers GET /v3/version with { protocol: 3 } (CORS-enabled
// for the game's origins) and names its protocol again in every 'match'
// message. A v2 Worker answers 404 there, which fetch reports as an error
// or a non-OK response; the client then falls back to the v2 court so
// live PvP keeps working until the Worker is republished.
export const LIVE_HOST = 'singaporescape-duels.jeremylimguanfong.workers.dev';
export const LIVE_PROTOCOL = 'awa-v3';
export const LEGACY_PROTOCOL = 'awa-v2';
export const LIVE_FORMATS = ['1v1', '2v2', 'ffa4'];
export const FORMAT_SIZE = { '1v1': 2, '2v2': 4, ffa4: 4 };

export async function detectLiveProtocol(fetcher = globalThis.fetch, host = LIVE_HOST) {
  if (typeof fetcher !== 'function') return LEGACY_PROTOCOL;
  try {
    const response = await fetcher('https://' + host + '/v3/version', { cache: 'no-store' });
    if (!response?.ok) return LEGACY_PROTOCOL;
    const info = await response.json();
    return info?.protocol >= 3 ? LIVE_PROTOCOL : LEGACY_PROTOCOL;
  } catch {
    return LEGACY_PROTOCOL;
  }
}

// Where to connect and what will actually be played. On a v2 server every
// request becomes the classic 1v1 court; `downgraded` says the player
// asked for something else so the lobby can tell them.
export function liveRoute(protocol, format = '1v1', host = LIVE_HOST) {
  const wanted = LIVE_FORMATS.includes(format) ? format : '1v1';
  if (protocol === LIVE_PROTOCOL) {
    return { url: 'wss://' + host + '/v3', protocol, format: wanted, map: 'battleground', legacy: false, downgraded: false };
  }
  return { url: 'wss://' + host + '/v2', protocol: LEGACY_PROTOCOL, format: '1v1', map: 'court', legacy: true,
    downgraded: wanted !== '1v1' };
}

// Fill in what a v2 server leaves out of its messages and frames.
export function normaliseLiveMatch(message, route) {
  return {
    ...message,
    format: message.format || route.format,
    map: message.map || route.map,
    protocol: message.protocol || (route.legacy ? 2 : 3),
  };
}

// Frames from a v2 Worker predate seats, teams and maps. Fill them in so
// the board, the targeting helpers and Auto read every frame the same way.
export function normaliseLiveState(state) {
  if (!state?.fighters) return state;
  state.map ??= 'court';
  state.mode ??= '1v1';
  state.fighters.forEach((f, i) => {
    f.seat ??= i;
    f.team ??= i;
  });
  return state;
}

// Only the public room code belongs in a share link. Using a fragment keeps
// it out of navigation requests, referrer headers and the offline page cache.
export const ROOM_CODE = /^[A-HJ-NP-Z2-9]{8}$/;
const HOME = 'https://adventure.a-worthy.com/';

export function duelLink(code) {
  return typeof code === 'string' && ROOM_CODE.test(code) ? HOME + '#duel=' + code : '';
}

export function duelFragment(hash) {
  if (typeof hash !== 'string' || !hash.startsWith('#duel=')) return '';
  const code = hash.slice(6).toUpperCase();
  return ROOM_CODE.test(code) ? code : '';
}

// Pasting is explicit. Never open the supplied text as a URL or read the
// clipboard in the background.
export function readInvitation(text) {
  const trimmed = String(text ?? '').trim();
  if (trimmed.startsWith(HOME)) return duelFragment(trimmed.slice(HOME.length));
  const code = trimmed.replace(/[\s-]/g, '').toUpperCase();
  return ROOM_CODE.test(code) ? code : '';
}

export function playerSeats(room) {
  const size = room.size === 4 || (!room.size && ['2v2', 'ffa4'].includes(room.format)) ? 4 : 2;
  const seat = Number.isInteger(room.seat) && room.seat >= 0 && room.seat < size ? room.seat : 0;
  const joined = Number.isInteger(room.joined) ? Math.max(1, Math.min(size, room.joined)) : 1;
  return { size, seat, joined };
}

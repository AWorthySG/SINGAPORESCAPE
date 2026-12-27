// The public island and the invite-only channels share one wire format.
// Short codes are for meeting up, never for logging in or changing saves.
export const ISLAND_PROTOCOL = 'awa-island-v1';
export const HALL_PROTOCOL = 'awa-island-v2';
export const ISLAND_RANGE = 32;
export const ISLAND_CAP = 48;
export const EMOTE_MS = 2000;
export const ACTIVITIES = ['idle', 'walk', 'fight', 'mine', 'chop', 'fish', 'gather'];
export const REACTIONS = ['wave', 'cheer', 'heart', 'here'];
export const validChannel = s => typeof s === 'string' && (s === 'public' || /^[A-Z0-9]{8}$/.test(s));
export const validNickname = s => typeof s === 'string' && /^[A-Za-z][A-Za-z0-9 ]{2,15}$/.test(s) && s === s.trim();

// Names, identity, class and channel belong to the ticket. Only presentation
// data may change on a movement packet, never a save or a gameplay outcome.
export function readPose(input,includeModels=false) {
  if (!input || typeof input !== 'object' || !Number.isFinite(input.x) || !Number.isFinite(input.y) ||
      input.x < 0 || input.y < 0 || input.x >= 1032 || input.y >= 680 ||
      !ACTIVITIES.includes(input.activity)) return null;
  const facing = n => Number.isFinite(n) ? Math.sign(n) : 0;
  const result = { x: Math.floor(input.x * 32) / 32, y: Math.floor(input.y * 32) / 32,
    dx: facing(input.dx), dy: facing(input.dy), activity: input.activity };
  // An absent country is Singapore, including legacy Hall clients. The two
  // 300 × 204 overseas maps share tile numbers but never share a location.
  if (input.country != null) {
    if (!includeModels || (input.country !== 'Malaysia' && input.country !== 'Indonesia') ||
        input.x >= 300 || input.y >= 204) return null;
    result.country = input.country;
  }
  // Optional Hall presentation. No free-form text or arbitrary look object.
  // Basic island clients continue seeing their original pose.
  if(includeModels&&Array.isArray(input.wear)&&input.wear.length===13&&
    input.wear.every(n=>Number.isSafeInteger(n)&&n>=0&&n<=4294967295)){
    result.wear=input.wear.slice();
    if(Number.isInteger(input.cue)&&input.cue>0&&input.cue<=48)result.cue=input.cue;
  }
  return result;
}

export function nearby(a, b) {
  return !!(a && b && (a.country || null) === (b.country || null) &&
    (a.x - b.x) ** 2 + (a.y - b.y) ** 2 <= ISLAND_RANGE ** 2);
}

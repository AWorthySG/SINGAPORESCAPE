import { getItem } from '../data/items.js';
import { formatNumber } from '../core/utils.js';

export const RIFT_OUTPOST_LAMPS = 'town_rift_ward_lamps';
export const RIFT_OUTPOST_ESME = 'town_rift_esme';
export const RIFT_WARD_MATERIALS = [['steel_bar', 2], ['chaos_rune', 10]];
export const RIFT_REST_COST = 600;
export const RIFT_REST_COOLDOWN_MS = 5 * 60_000;
export const RIFT_KIT_COST = 7_200;
export const RIFT_KIT = [['grilled_dorado', 3], ['rift_eel_claypot', 1]];

export const riftLampsActive = (quests) => quests?.[RIFT_OUTPOST_LAMPS]?.state === 'done';
export const riftWardActive = (quests) => riftLampsActive(quests) && quests[RIFT_OUTPOST_LAMPS].riftWard === true;

export function riftOutpostStatus(game) {
  const q = game.quests?.[RIFT_OUTPOST_LAMPS];
  const unlocked = riftLampsActive(game.quests), ward = riftWardActive(game.quests);
  const choice = game.story?.picks?.ch9;
  const legacy = !choice && game.story?.done?.has('ch9') && !game.story.open?.has('ch9');
  const wardRoute = !unlocked || ward ? null : choice === 'good' ? 'share' : choice === 'evil' || legacy ? 'materials' : null;
  const until = Number.isFinite(q?.riftRestUntil) ? q.riftRestUntil : 0;
  const restWaitMs = Math.max(0, until - (game.playMs || 0));
  return { unlocked, ward, wardRoute, restWaitMs, restReady: unlocked && !restWaitMs,
    resupplyReady: unlocked && q.riftSupplyDay !== game.todayKey() };
}

const supplies = (items) => items.map(([id, qty]) => `${qty} × ${getItem(id).name}`).join(' and ');
const restShare = (ward) => ward ? 0.7 : 0.4;

export function riftOutpostDialogue(game, speaker) {
  const { ward, wardRoute, restWaitMs, restReady, resupplyReady } = riftOutpostStatus(game);
  const rest = restReady ? 'A bed is ready.' : `The bed will be ready in ${Math.ceil(restWaitMs / 60_000)} min of play.`;
  const kit = resupplyReady ? 'Today’s patrol pack is available.' : 'Today’s patrol pack has been issued.';
  const options = [];
  if (restReady) options.push({ label: `Rest for ${formatNumber(RIFT_REST_COST)} coins`, action: 'rq:rift:rest', next: 'said' });
  if (resupplyReady) options.push({ label: `Buy patrol pack for ${formatNumber(RIFT_KIT_COST)} coins`, action: 'rq:rift:resupply', next: 'said' });
  let wardText = '';
  if (ward) wardText = ' The ward is lit.';
  if (wardRoute === 'share') {
    wardText = ' Kamal sent the runes you shared. I can light the ward with them now.';
    options.push({ label: 'Light the ward with Kamal’s runes', action: 'rq:rift:ward', next: 'said' });
  } else if (wardRoute === 'materials') {
    wardText = ` I can get the ward going with ${supplies(RIFT_WARD_MATERIALS)}.`;
    options.push({ label: 'Give Esme the ward materials', action: 'rq:rift:ward', next: 'said' });
  }
  options.push({ label: 'Back to Esme', next: 'start' });
  return { speaker, text: `${rest} Rest restores up to ${restShare(ward) * 100}% of your max Life once every five minutes of play, outside combat. ${kit} One pack a day contains ${supplies(RIFT_KIT)}.${wardText}`, options };
}

export function riftOutpostAction(game, verb) {
  const esme = game._rqGivers?.[RIFT_OUTPOST_ESME];
  const status = riftOutpostStatus(game);
  const bag = game.inventory;
  const say = (message, ok = false) => {
    game._rqSaid = message;
    game.msg(message, 'system');
    if (ok) game.saveSoon = true;
    return ok;
  };
  if (!status.unlocked || !esme || !game.player.alive || !game._isReached(esme, true)) return say('Speak to Esme beside the repaired lamps to use the outpost.');
  if (game.waves?.active || game._inCombat() || game.hasNpcAttacker()) return say('Esme asks you to finish the fight before using the outpost.');
  const quest = game.quests[RIFT_OUTPOST_LAMPS];
  if (verb === 'rest') {
    if (!status.restReady) return say('Esme is still airing the bedding. Try again in a little while.');
    const max = game.maxHp(), hp = game.player.hp;
    if (hp >= max) return say('Your Life is already full. Esme keeps the bed ready.');
    if (!bag.has('coins', RIFT_REST_COST)) return say(`Esme asks for ${formatNumber(RIFT_REST_COST)} coins to cover the bed.`);
    quest.riftRestUntil = game.playMs + RIFT_REST_COOLDOWN_MS;
    bag.remove('coins', RIFT_REST_COST);
    game.player.hp = Math.min(max, hp + Math.max(1, Math.round(max * restShare(status.ward))));
    game.bus.emit('hp');
    return say(`You rest by the lamps and recover ${formatNumber(game.player.hp - hp)} Life.`, true);
  }
  if (verb === 'resupply') {
    if (!status.resupplyReady) return say('Esme has already issued your patrol pack today.');
    if (!bag.has('coins', RIFT_KIT_COST)) return say(`You need ${formatNumber(RIFT_KIT_COST)} coins for the patrol pack.`);
    const noRoom = 'Make room for the whole patrol pack before buying it.';
    if (RIFT_KIT.some(([id, qty]) => bag.canAdd(id, qty) < qty)) return say(noRoom);
    const held = bag.hold();
    try {
      const received = RIFT_KIT.map(([id, qty]) => [id, bag.add(id, qty)]);
      if (received.some(([, qty], i) => qty !== RIFT_KIT[i][1])) {
        for (const [id, qty] of received) if (qty > 0) bag.remove(id, qty);
        return say(noRoom);
      }
      bag.remove('coins', RIFT_KIT_COST);
      quest.riftSupplyDay = game.todayKey();
    } finally {
      if (held) bag.release();
    }
    return say(`Esme hands you the patrol pack with ${supplies(RIFT_KIT)}.`, true);
  }
  if (verb !== 'ward') return false;
  if (!status.wardRoute) return say(status.ward ? 'The ward is already lit.' : 'Speak to Kamal about the Wraith’s hoard first.');
  if (status.wardRoute === 'materials') {
    if (!RIFT_WARD_MATERIALS.every(([id, qty]) => bag.has(id, qty))) return say(`Esme needs ${supplies(RIFT_WARD_MATERIALS)} to light the ward.`);
    const held = bag.hold();
    try {
      for (const [id, qty] of RIFT_WARD_MATERIALS) bag.remove(id, qty);
    } finally {
      if (held) bag.release();
    }
  }
  quest.riftWard = true;
  game.bus.emit('sfx', 'interact:quest');
  return say('Esme lights the ward. You can now recover up to 70% of your max Life when you rest here.', true);
}

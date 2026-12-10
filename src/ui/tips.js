// First-time tips: which one to show next, and remembering which were seen.
//
// Each tip shows once per save (the seen ids are saved with the game, see
// save.js), and Settings > Tips: Off (or "Don't show tips" on a tip) stops them
// altogether. The card is drawn in the notification lane (ui.js showTip);
// this part has no DOM so it can be tested headlessly.
import { STONE as UP_STONE } from '../game/mastery.js';
import { gearMarker } from '../game/gearmark.js';
import { gearMarkIcon } from './gearmarkui.js';

// How long a tip card stays up before it puts itself away (about two
// readings of its one or two lines; a tap closes it sooner).
export const TIP_MS = 6000;

// The old per-device list of seen tips (before they were saved per character).
export const TIPS_KEY = 'singaporescape:tips';

export const TIPS = {
  // (Kept short: each shows as a slim strip in the notification lane.)
  move: 'Move with <b>WASD</b>. Press <b>E</b> to interact nearby.',
  auto: '<b>Auto battle</b> hunts monsters for you; its &#9881; sets when to eat and what to fight.',
  gear: `A green ${gearMarkIcon('up')} marks gear <b>Equip best</b> would wear. <b>Hold</b> (or hover) the item for details.`,
  dodge: 'A boss marked the ground in <b>red</b>! Walk out before it fills up.',
  champion: 'A gold-ringed <b>&#9733; Champion</b> is near: tougher, with extra loot.',
  bounty: '<b>Daily bounties</b> in the Quest Journal pay coins. The Objectives point the way.',
  upgrade: 'Kills give your gear <b>mastery</b>. Spend upgrade stones to <b>enchant</b> it in Worn Equipment.',
  // Shown the first time the immersive HUD fades (immersivehud.js).
  calm: 'The buttons fade while you walk and come back when you stop. <b>Tap</b> any of them to bring them back sooner (Settings: Immersive HUD).',
};

export function tipText(id, touch) {
  if (touch && id === 'move') return 'Drag the <b>joystick</b> to move. Tap <b>Talk</b> when you’re near someone.';
  if (!touch && id === 'calm') return 'The buttons fade while you walk and come back when you stop. <b>Point at</b> any of them, or press a key, to bring them back sooner (Settings: Immersive HUD).';
  return TIPS[id];
}

/** The seen-tip ids for this save (created on first use). */
export function tipsSeen(game) {
  if (!(game.tipsSeen instanceof Set)) game.tipsSeen = new Set(Array.isArray(game.tipsSeen) ? game.tipsSeen : []);
  return game.tipsSeen;
}

/** The tip to show now, or null: none while tips are off, and never one this
 *  save has already seen. In order of urgency (a boss marker first). */
export function nextTip(game) {
  if (game.tipsOn === false) return null;
  const seen = tipsSeen(game);
  const p = game.player;
  const want = (id, cond) => !seen.has(id) && cond();
  if (want('dodge', () => game.hazards.length > 0)) return 'dodge';
  // The others wait while a region's title card or a boss's entrance banner is
  // up (game.cine, cinematics.js): the owner asked for the tip to give way, as
  // both sit in the same place at the top of the screen.
  if (game.cine?.title || game.cine?.intro) return null;
  if (want('move', () => game.tickCount > 3)) return 'move';
  if (want('calm', () => game.hudCalmed === true)) return 'calm';
  // (Only the crowd near you: the whole world's monsters, every tick, was one
  // of the costliest things an idle game did.)
  const near = () => (game.nearbyNpcs ? game.nearbyNpcs() : game.npcs);
  if (want('champion', () => near().some((n) => n.alive && n.champion && Math.abs(n.x - p.x) <= 10 && Math.abs(n.y - p.y) <= 10))) return 'champion';
  if (want('auto', () => game.totalKills >= 1)) return 'auto';
  if (want('gear', () => {
    if (game.tickCount % 5 !== 0) return false;
    const mark = gearMarker(game);
    return game.inventory.slots.some((s) => s && mark(s.id, s.q) === 'up');
  })) return 'gear';
  if (want('bounty', () => game.tickCount > 150)) return 'bounty';
  if (want('upgrade', () => game.inventory.count(UP_STONE) >= 10)) return 'upgrade';
  return null;
}

/** Mark a tip seen as soon as it shows (so a reload mid-tip can't repeat it),
 *  and have the game save soon. */
export function markTipSeen(game, id) {
  tipsSeen(game).add(id);
  game.saveSoon = true;
}

/** Every tip counted as seen (an imported character, or a save from before
 *  tips were saved whose device had already dismissed them all). */
export function markAllTipsSeen(game) {
  for (const id of Object.keys(TIPS)) tipsSeen(game).add(id);
  game.saveSoon = true;
}

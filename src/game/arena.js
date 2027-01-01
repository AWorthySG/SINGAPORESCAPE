// The Arena: opt-in duels against other players' ghosts (accounts only).
//
// Opening Rated ghosts (src/ui/arenaui.js) sends your fighter card to the server
// (api/_lib/arena.js): your class, fight level, life, damage a second, max hit,
// swing time and what you wear. Challenging someone fetches their card with a
// one-use duel ticket, and their ghost rises a few tiles away: an AI fighter
// with their look, life and damage, which you fight like any monster. Beat it
// and the server pays coins and a piece of gear (picked here, one you can
// wear); fall and you are simply healed, with nothing lost. Duels are fought
// in town, so no wild monster joins in.
//
// Each ghost uses its class deck on the world clock. Its opening ward
// gives both sides time to react and honours the server's minimum duel time.
//
// This module is loaded only when the Arena is opened, and game.js reaches it
// only through game.arenaDuel (playerDeath asks it first), so nothing here
// runs in an ordinary session or in the headless tests.
import { ghostTactics } from './arenaGhosts.js';
import { resetManualCombo } from './manualCombos.js';
import { cloud } from './cloud.js';
import { dpsNow, maxHitNow, speedNow } from './statsheet.js';
import { npcAttackVsPlayer } from './combat.js';
import { EQUIP_SLOTS } from './equipment.js';
import { gearBySlot } from './gear.js';
import { equippedWeaponAppearance } from './appearance.js';
import { ITEMS, getItem } from '../data/items.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { TICK_MS } from '../config.js';
import { removeNpcs } from './removeNpcs.js';

export const DUEL_TICKS = 250;        // 2.5 minutes to win
export const DUEL_LEASH = 16;         // run this far from the duel and you forfeit
export const GHOST_HP = 1.5;          // the ghost's life, as a share of its owner's
export const GHOST_DMG = 1.15;        // and its damage a second
const GHOST_LAND = 0.875;             // about how often its blows land (see ghostAttack)
const AVG_ROLL = 0.625;               // a landed blow averages 5/8 of the max (combat.js rollAttack)

/** The server, as the signed-in player. -> { ok, data, error, signedOut, unavailable, offline } */
export async function arenaCall(action, extra = {}) {
  const c = cloud();
  const token = c.account?.token;
  if (!token) return { ok: false, signedOut: true, error: 'Log in to an account to enter the Arena.' };
  // A live seat has a 12 s grace period. Leave room for another attempt if
  // one resume request is stranded during a mobile network change.
  const timeoutMs = action === 'liveTicket' && extra.mode === 'resume' ? 3500 : undefined;
  const r = await c.api.call('arena', { method: 'POST', body: { action, ...extra }, token, timeoutMs });
  if (r.status === 401) {
    if (token === c.account?.token) c._signedOut();
    return { ...r, signedOut: true, error: 'Please log in again.' };
  }
  return r;
}

/** Your fighter card: what a ghost of you needs, as the stat sheet works it out. */
export function fighterCard(game) {
  const gear = {};
  for (const slot of EQUIP_SLOTS) {
    const id = game.equipment.get(slot);
    // The arena accepts 48 characters for appearance IDs. Combat stats
    // below still use the actual fitted copy, even for longer material IDs.
    if (id) gear[slot] = id.length > 48 && ITEMS[id]?.fieldTemplate ? ITEMS[id].fieldBase : id;
  }
  return {
    cls: game.jobClass, style: game.combatMode(), lvl: game.fightLevel(), hp: game.maxHp(),
    dps: Math.round(dpsNow(game).perSec * 10) / 10, hit: maxHitNow(game).max,
    spd: Math.round(speedNow(game).secs * 100) / 100, gear,
  };
}

/** A ghost's swing in ticks, and its max hit so its damage a second matches its card. */
export function ghostStats(card) {
  const ticks = Math.min(6, Math.max(2, Math.round((card.spd || 2.4) * 1000 / TICK_MS)));
  const secs = ticks * TICK_MS / 1000;
  return {
    maxHp: Math.max(10, Math.round((card.hp || 10) * GHOST_HP)),
    maxHit: Math.max(1, Math.round((card.dps || 1) * secs * GHOST_DMG / (GHOST_LAND * AVG_ROLL))),
    attackSpeed: ticks + 2,   // an NPC swings every attackSpeed - 2 ticks (npc.js)
    level: Math.max(1, Math.round(card.lvl || 1)),
  };
}

/** The ghost's Attack level against you: its roll is four times your defence
 *  roll, so about 7 blows in 8 land, however heavy your armour (like your own
 *  hits, which always land). */
export function ghostAttack(game) {
  const { defRoll } = npcAttackVsPlayer({ attack: 1, maxHit: 1 }, game.skills, game.equipment);
  return Math.max(1, Math.ceil(4 * defRoll / 64) - 8);
}

/** What the ghost looks like: its owner's class hero, holding their weapon. */
export function ghostLook(card) {
  if (!Object.hasOwn(CLASS_BY_ID, card.cls)) return null;
  const gear = Object.fromEntries(Object.entries(card.gear || {}).filter(([, id]) => ITEMS[id]));
  return {
    jobClass: card.cls,
    style: ['melee', 'ranged', 'magic', 'dance'].includes(card.style) ? card.style : 'melee',
    weapon: equippedWeaponAppearance({ get: (slot) => gear[slot] || null, isDualWielding: () => false }, card.cls),
  };
}

/** Why a duel can't start here and now, or null. */
export function duelBlocker(game) {
  const p = game.player;
  if (!p.alive) return 'You need to be on your feet to duel.';
  if (game.arenaDuel) return 'You are already in a duel.';
  if (game.waves?.active) return 'Finish the Endless Gate first.';
  if (!game._worldBossInTown?.(p.x, p.y)) return 'Duels are fought in town: head to Kampong Glam, Chinatown or another town first.';
  if (game.npcs.some((n) => n.alive && n.target === p && n.def.attackable)) return 'Something is already fighting you.';
  return null;
}

/** Raise the ghost of `ticket.opponent` beside you and start the duel.
 *  `onEnd(outcome)` hears how it ended (see finishDuel). */
export function startDuel(game, ticket, onEnd = null) {
  const why = duelBlocker(game);
  if (why) { game.msg(why, 'system'); return null; }
  const card = ticket.opponent, p = game.player;
  const spot = game._nearestFree(p.x + 4, p.y) || game._nearestFree(p.x - 4, p.y);
  if (!spot) { game.msg('There is no room for a duel here.', 'system'); return null; }
  const stats = ghostStats(card);
  // An untrusted fighter card cannot import a billion hit points into
  // the world's per-hit XP or kill-reward calculations.
  stats.maxHp = Math.min(stats.maxHp, game.maxHp() * 3);
  const cls = Object.hasOwn(CLASS_BY_ID, card.cls) ? CLASS_BY_ID[card.cls] : null;
  const ghost = game.spawnNpc('arena_rival', spot.x, spot.y, { temporary: true, wander: 8 });
  if (game.autoBattle) game.toggleAutoBattle(false);
  game._cancelCast?.();
  game.cancelQueuedAbility?.();
  game.armedAbility = game._strikeAb = null;
  resetManualCombo(game);
  ghost.def = {
    ...ghost.def, ...stats,
    name: `${card.user}'s ghost`, examine: `The ghost of ${card.user}, a level ${card.lvl} ${cls?.name || 'fighter'}.`,
    attackable: true, aggressive: true, ignoreLevelGate: true, aggroRange: 16,
    attack: ghostAttack(game), strength: stats.level, defence: stats.level,
  };
  ghost.maxHp = ghost.hp = stats.maxHp;
  ghost.heavyEvery = 0;              // its class deck supplies the telegraphs
  ghost.stepMul = 1.8;               // a fighter's pace (the base definition is a bystander's)
  ghost.heroLook = ghostLook(card);  // drawn as its owner's hero (renderer.js)
  ghost.artId = 'mercenary_duellist';   // ...or as a duellist if that can't be drawn
  ghost.arenaGhost = ghostTactics(game, ghost, card);
  ghost.target = p;
  p.hp = game.maxHp();               // both start at full life
  game.bus.emit('hp');
  game.spawnSparkle(ghost, '#b28cff', 16);
  game.bus.emit('sfx', 'interact:revive');
  const duel = game.arenaDuel = {
    id: ticket.duel, card, ghost, rating: ticket.rating,
    at: { x: p.x, y: p.y }, endTick: game.tickCount + DUEL_TICKS, onEnd, over: false,
    // playerDeath asks this first: in a duel you are healed instead of dying.
    onPlayerDown: () => {
      p.hp = game.maxHp();
      game.bus.emit('hp');
      finishDuel(game, false, 'down');
      return true;
    },
  };
  watch(game);
  game.banner(`<span class="big">Duel!</span>${card.user}'s ghost (level ${card.lvl} ${cls?.name || 'fighter'}) rises to face you.`);
  game.msg(`Duel: beat ${card.user}'s ghost within ${Math.round(DUEL_TICKS * TICK_MS / 60000 * 10) / 10} minutes. Falling costs you nothing.`, 'level');
  const evasion = ghost.arenaGhost.mounted ? 'move out of melee reach' : 'move 2 tiles to escape an ultimate';
  game.msg(`${ghost.arenaGhost.role} · Opening guard fades over 5s. Stun during a wind-up or ${evasion}.`, 'combat');
  game.bus.emit('arena', { kind: 'start', duel });
  return duel;
}

/** One tick of a duel: won when the ghost falls; lost when time runs out or you leave. */
function watch(game) {
  if (game._arenaWatching) return;
  game._arenaWatching = true;
  game.bus.on('tick', () => {
    const d = game.arenaDuel;
    if (!d || d.over) return;
    try {
      const g = d.ghost, p = game.player;
      if (!g.alive || g.hp <= 0) finishDuel(game, true, 'won');
      else if (game.tickCount >= d.endTick) finishDuel(game, false, 'time');
      else if (Math.max(Math.abs(p.x - d.at.x), Math.abs(p.y - d.at.y)) > DUEL_LEASH) finishDuel(game, false, 'left');
      else if (g.target !== p && p.alive) g.target = p;   // a ghost never loses interest
    } catch (err) {
      console.error('Arena duel:', err?.message || err);
      finishDuel(game, false, 'error');
    }
  });
}

const ENDINGS = {
  won: (who) => `You beat ${who}'s ghost!`,
  down: (who) => `${who}'s ghost wins this one. You are healed: duels cost nothing.`,
  time: (who) => `Time! ${who}'s ghost holds its ground.`,
  left: (who) => `You left the duel, so ${who}'s ghost takes it.`,
  error: (who) => `The duel with ${who}'s ghost broke off.`,
};

/** End the duel: the ghost goes, the server hears the result, and a win pays
 *  out. Resolves to { won, why, data, error, prize }. */
export async function finishDuel(game, won, why) {
  const d = game.arenaDuel;
  if (!d || d.over) return null;
  d.over = true;
  game.arenaDuel = null;
  const g = d.ghost, who = d.card.user;
  if (g.alive) game.spawnSparkle(g, '#b28cff', 12);
  g.alive = false; g.target = null; g.arenaGhost = null;
  removeNpcs(game, new Set([g]));
  if (game.player.target === g) game.player.target = null;
  game.player.clearAction?.();
  game.msg(ENDINGS[why]?.(who) || ENDINGS.error(who), won ? 'level' : 'system');
  const r = await arenaCall('result', { duel: d.id, won });
  const outcome = { won, why, opponent: who, data: r.data, error: r.ok ? null : r.error, prize: null };
  if (r.ok) {
    const { rating, delta, reward, capped } = r.data;
    game.msg(`Arena rating: ${rating} (${delta >= 0 ? '+' : ''}${delta}).`, 'system');
    if (reward) outcome.prize = grantReward(game, reward);
    else if (capped) game.msg('That win counts for your rating; today\'s paid wins are used up (they reset each day at 8am Singapore time).', 'system');
  } else if (r.error) {
    game.msg(`The Arena could not record the duel: ${r.error}`, 'system');
  }
  game.saveSoon = true;
  game.bus.emit('arena', { kind: 'end', outcome });
  d.onEnd?.(outcome);
  return outcome;
}

/** The gear a win can pay: in each slot, good pieces you can wear now (not
 *  the very best one, which you earn the usual way). */
export function rewardGearChoices(game) {
  const out = [];
  for (const list of Object.values(gearBySlot())) {
    const ok = list.filter((id) => {
      const it = getItem(id);
      return !it.tool && !(it.tags || []).some((t) => t === 'ammo' || t === 'rune') && game._canEquipNow(id);
    });
    out.push(...ok.slice(ok.length > 1 ? 1 : 0, 6));
  }
  return out;
}

/** Into the bag, and whatever doesn't fit into the bank. */
function give(game, id, n) {
  const got = game.inventory.add(id, n) || 0;
  if (got < n) game.bank.deposit(id, n - got);
  return got < n;
}

/** Pay a win's reward: { coins, gear } from the server. Returns { coins, gear, banked }. */
export function grantReward(game, reward) {
  const coins = Math.max(0, Math.round(Number(reward.coins) || 0));
  let banked = false, gear = null;
  if (coins) banked = give(game, 'coins', coins) || banked;
  if (reward.gear) {
    const pool = rewardGearChoices(game);
    if (pool.length) { gear = pool[Math.floor(Math.random() * pool.length)]; banked = give(game, gear, 1) || banked; }
  }
  const parts = [coins ? `${coins.toLocaleString('en-GB')} coins` : null, gear ? getItem(gear).name : null].filter(Boolean);
  if (parts.length) game.msg(`Arena prize: ${parts.join(' and ')}${banked ? ' (your bag was full, so some went to your bank)' : ''}.`, 'level');
  game.bus.emit('inventory');
  return { coins, gear, banked };
}

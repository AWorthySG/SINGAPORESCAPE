import { Character, widenNumberFields } from './character.js';
import { getNpc } from '../data/npcs.js';
import { findPath } from '../engine/pathfinding.js';
import { chebyshev, randInt, uid } from '../core/utils.js';
import { AGGRO_FORGET_TILES, MAX_AGGRO_ATTACKERS } from '../config.js';
import { mercTick } from './mercenary.js';
import { creatureRestDue, creatureTick } from './creaturelife.js';
import { nearWater, waterRange } from './habitats.js';
import { MECH_LEAVE, MECH_RANGE } from './bossmech.js';
import { resetParts } from './bossParts.js';
import { OVERSEAS_BOARDS } from '../data/overseasQuests.js';

// Build a per-instance def from the shared registry entry plus spawn overrides.
// Supported opts: { aggressive:false } pacifies a mob, { aggressive:true } makes
// one approach unprompted; { statMul:n } scales its combat stats (hp/attack/
// strength/defence/maxHit) for easier or harder spawns; { chatter:[...] } gives
// it a random line to pop into a speech bubble every so often; { ignoreLevelGate:true }
// keeps it aggroing even against a player who's normally "too strong" for it to bother.
function applySpawnOpts(base, opts) {
  const def = { ...base };
  const board = OVERSEAS_BOARDS[opts.overseasTown];
  if (board) {
    def.name = board.giver;
    def.examine = base.examine + ' Ask about work in ' + board.name + '.';
    def.wander = 0;
  }
  if (opts.aggressive === false) { def.aggressive = false; def.aggroRange = 0; }
  else if (opts.aggressive === true) { def.aggressive = true; def.aggroRange = base.aggroRange || 4; }
  if (opts.ignoreLevelGate) def.ignoreLevelGate = true;
  if (opts.statMul && opts.statMul > 0) {
    const m = opts.statMul;
    def.maxHp = Math.max(2, Math.round((base.maxHp || 1) * m));
    def.attack = Math.max(1, Math.round((base.attack || 1) * m));
    def.strength = Math.max(1, Math.round((base.strength || 1) * m));
    def.defence = Math.max(1, Math.round((base.defence || 1) * m));
    def.maxHit = Math.max(1, Math.round((base.maxHit || 1) * m));
  }
  if (opts.chatter) def.chatter = opts.chatter;
  return def;
}

// Champions: a rare, gold-outlined, tougher version of a normal monster with
// better loot. Ghostly monsters turn champion far more often after dark.
// (Doubled from 4% at the owner's request once levelling was slowed, so
// champions turn up about twice as often.)
export const CHAMPION_CHANCE = 0.08;
// Settling an ordinary spawn beside a protected fishing route only changes
// who starts the fight. Scripted, tamed and weakened encounters stay exempt.
export const naturalSpawn = (npc) => !npc._spawnOpts || !!npc._spawnOpts.habitatOnly;
// Champions scale from the species' base life before ordinary monsters get
// their own combat bonuses.
export const CHAMPION_HP_MULT = 13.2;
export const CHAMPION_XP_MULT = 1.5;
export const NORMAL_MONSTER_HP_MULT = 1.5;
const OVERWORLD_MONSTER_HP = 1.08;
const OVERWORLD_MONSTER_MAX_HIT = 1.05;
/** Adjust an ordinary encounter's base definition once. */
export function normalMonsterDef(def, overworld = false) {
  if (!def.attackable || def.boss || def.champion) return def;
  const overworldBonus = overworld && def.level > 5;
  const baseHp = def.maxHp || 1;
  const life = overworldBonus ? Math.round(baseHp * OVERWORLD_MONSTER_HP) : baseHp;
  const stronger = { ...def, maxHp: Math.round(life * NORMAL_MONSTER_HP_MULT) };
  if (overworldBonus) stronger.maxHit = Math.round(def.maxHit * OVERWORLD_MONSTER_MAX_HIT);
  return stronger;
}

// Boss heals: at most this share of the damage taken lately, which fades by
// HEAL_WINDOW_DECAY each tick (about the last 4 seconds counts).
export const HEAL_CAP_SHARE = 0.3;
const HEAL_WINDOW_DECAY = 0.85;
// Monsters further than this from the player (in tiles) don't idly wander.
export const WANDER_VIEW = 26;
// Spread off-screen idle decisions over four ticks without replaying missed ticks.
export const DISTANT_IDLE_TICKS = 4;
export const NIGHT_FAMILIES = new Set(['ghost', 'undead', 'wisp', 'bat']);

// Roaming bosses must be able to take the same route before they spawn.
export function npcMovementCfg(game, spawnX, spawnY, shore, leash = Infinity) {
  const base = game.pathCfg?.();
  if (!shore || !base) return base;
  // A raw grid bypasses isBlocked. Read it here instead so even detours
  // stay on the bank, keeping the world's cliff edges and shared walls.
  const { width, height, edges, grid } = base;
  return { width, height, edges, isBlocked: (x, y) =>
    (grid ? grid[y * width + x] === 1 : base.isBlocked(x, y))
    || chebyshev(spawnX, spawnY, x, y) > leash || !nearWater(game.world, x, y, shore) };
}

// NpcIndex (npcindex.js) files NPCs by cell and keeps small groups (allies,
// attackers, summons), so it must hear when one of six fields changes. Their
// accessors are defined once, here on the prototype, over plain `_x`-style
// fields: redefining them on each NPC left every NPC a slow dictionary-mode
// object. So `{ ...npc }` copies `_x`, not `x`.
function indexed(npc, field, before) { const r = npc._indexRecord; r.index.changed(r, field, before); }
// NPC number fields that come to hold fractions (see FRACTIONAL in
// character.js): the hit-stop window, the death, spawn and cast fades, a
// champion's or boss's XP paid so far, a boss's opening damage and an ally's
// swing carry. The first fraction stored in one of these used to re-shape
// every NPC in the world at once (eliteXpPaid about ten seconds into a fight,
// mechOpeningDamage a minute or so later), and the frame code then deoptimised
// each time it met an NPC still on the old shape.
const NPC_FRACTIONAL = ['stopFrom', 'stopUntil', 'deathT', 'spawnT', 'castT', 'eliteXpPaid', 'mechOpeningDamage', 'swingAcc'];

// A world NPC. Monsters fight/wander; townsfolk just wander or stand still.
export class NPC extends Character {
  constructor(npcId, x, y, wander = 0, opts = null, overworld = false) {
    super(x, y);
    // The watched fields' storage (Character has set x and y), made up front
    // so every NPC keeps one shape, and the index's entry while it has one.
    this._alive = undefined; this._target = undefined; this._ally = undefined; this._temporary = undefined;
    this._indexRecord = null;
    this.entityId = uid();
    this.npcId = npcId;
    // Per-spawn tweaks (e.g. gentle starter monsters) override a private copy of
    // the def so the shared registry entry — and every other spawn — is untouched.
    this._spawnOpts = opts;
    this._overworld = overworld;
    this._homeProfile = null;
    this._normalMonsterBase = null;
    // Raid structures supply a local definition without registering an
    // extra monster in the bestiary or the permanent spawn tables.
    const base = opts?.definition ?? getNpc(npcId);
    this.def = opts ? applySpawnOpts(base, opts) : base;
    this._waterRange = this.def.attackable ? waterRange(npcId) : 0;
    this.spawnX = x;
    this.spawnY = y;
    this._idleTickPhase = ((x ^ y ^ (x >> 3) ^ (y >> 2)) >>> 0) % DISTANT_IDLE_TICKS;
    this.wander = wander || this.def.wander || 0;
    // Monsters walk at half the player's pace, bosses slower still, so fights
    // can be chosen (and escaped) rather than sprung.
    this.stepMul = this.def.boss ? 2.2 : this.def.attackable ? 1.8 : 1.3;

    this.maxHp = this.def.maxHp || 1;
    this.hp = this.maxHp;
    this.alive = true;
    this.respawnTimer = 0;

    this.target = null;           // current foe (the player)
    this.attackCooldown = 0;      // ticks until next attack
    this.stunTicks = 0;
    // Authored arrivals (`noDice`, e.g. Archaeology's curator and Transit
    // Road's cast) start predictably and leave the seeded world rolls alone.
    this.wanderCooldown = this.def.noDice ? 5 : randInt(2, 8);
    this.repathCooldown = 0;
    this.aggroRetry = 0;
    this.lastTargetTile = null;
    this.combatLatch = 0;         // ticks left showing in-combat HP bar
    this.specialCooldown = this.def.specialEvery || 9; // boss special cadence
    this.enraged = false;
    this.temporary = false;       // summoned adds are removed on death
    // Telegraphed heavy attacks: regular monsters of level >= 12 wind up a strong
    // hit every few swings, giving the player a moment to Brace or back off.
    this.heavyEvery = (!this.def.boss && (this.def.level || 0) >= 12) ? (this.def.noDice ? 4 : randInt(3, 6)) : 0;
    this.heavyCount = 0;
    this.windup = 0;              // 1 while a heavy blow is charging
    this.groundMoveUntil = 0;
    this.telegraph = 0;          // ticks the "!" warning is shown
    // Bosses mark the ground before a big area attack; step out of the red to dodge.
    this.aoeCooldown = this.def.boss ? 5 : 0;

    this.chatter = this.def.chatter || null;
    this.chatText = '';
    this.chatTimer = 0;           // ticks left showing the current chatter line
    this.chatCooldown = this.def.noDice ? 4 : randInt(2, 6); // staggered so a flock doesn't cluck in unison
    this.champion = false;
    // What a fight adds later (damage lately, hit numbers, hit-stop and squash,
    // the death and spawn fades, a boss's cast), made here empty so every
    // monster keeps one object shape (see Character's constructor).
    this.recentDmg = undefined;
    this.ignite = null;           // Fire's burns on it (game.js _igniteFoe)
    this.hex = null;              // Dark's hexes on it (game.js _hexFoe)
    // The Priest's and the Zealot's elements (classelements.js): dazzled until,
    // Holy Fire's brands, struck by Ash until, and the blow that felled it (Cinders).
    this.dazzleUntil = 0; this.brand = null; this.ashUntil = 0; this.lastHit = 0;
    this._lastSplat = undefined; this._splatN = undefined; this._splatRow = undefined; this._raceSaid = undefined;
    this._splashSplat = undefined; this._periodicSplat = undefined;
    this._weakTag = undefined;    // the one hit number on it that wears "weak!" (renderer.js)
    this.riderOpened = false;     // a Delivery Rider has landed the first strike (Scooter Duty)
    // The hit-stop window starts as 0 to 0 (no stop), a number rather than
    // undefined: every frame compares it with the clock for each monster in
    // reach, and comparing a number with undefined made V8 box the clock
    // afresh each time (10-20KB of garbage a frame in a crowd). It holds
    // fractions of a ms once a blow lands, so it has room for them from the
    // start (see FRACTIONAL in character.js).
    this.stopFrom = 0; this.stopUntil = 0; this.squashK = undefined; this.squashDir = undefined;
    // The fades start at 0, not undefined: everything reads them as `> 0`,
    // and a number field keeps each frame's countdown from being boxed.
    this.deathT = 0; this.spawnT = 0; this.castT = 0; this.castCol = undefined;
    this._fallCenter = null;
    // ...and what other parts of the game hang on some of them later (wounds,
    // a boss's scaling and mechanic, a Water slow, a resident's or event's
    // marks, greetings), so the crowd stays one shape for the loops that read
    // hundreds of them a tick. Left undefined: every check reads them as absent.
    this.wounds = undefined; this.slowTicks = undefined; this._baseStepMul = undefined; this._runesSpent = undefined;
    this.arrowsIn = undefined;    // arrows shot into it, by kind: half come back when it dies (game.js _recoverArrows)
    this._bossBase = undefined; this._bossScaledDef = undefined; this._bossScale = undefined;
    this._bossRematchLevel = 0;
    this.phaseNumber = 1;
    this.mech = undefined; this.mechHealer = undefined; this._mechCd = undefined; this._mechN = undefined;
    this.mechOpeningUntil = 0; this.mechOpeningDamage = 1;
    this.eliteLowestHp = undefined;
    this.eliteXpPaid = 0;
    this.swingAcc = 0;            // a mercenary ally's swings carried over (mercenary.js)
    this.ally = undefined; this.wave = undefined; this.worldEvent = undefined; this.life = undefined; this.artId = undefined;
    this._greetedAt = undefined; this._remarkAt = undefined; this._holdUntil = undefined; this._heldWander = undefined;
    this._townWalk = null;
    widenNumberFields(this, NPC_FRACTIONAL, NPC);   // once, on the first NPC (see NPC_FRACTIONAL)
    if (!this.def.noDice) this.maybeChampion(false);
    this._strengthenNormalMonster();
  }

  // Apply once, after the last habitat move. Keep the original champion
  // roll and spawn options, including the gentle pens near the first town.
  setHomeProfile(profile) {
    this._homeProfile = profile;
    this.def = this._spawnOpts ? applySpawnOpts(profile, this._spawnOpts) : profile;
    this.heavyEvery = profile.level >= 12 ? this.heavyEvery || 4 : 0;
    if (this.champion && profile.level >= 3) this.makeChampion(this.def);
    else {
      this.champion = false;
      this._strengthenNormalMonster();
    }
  }

  /** Roll whether this spawn is a champion with harder hits and better loot. */
  maybeChampion(night) {
    // Hand-placed spawns (tamed starter monsters etc.) never turn champion.
    if (!this.def.attackable || this.def.boss || this.temporary || !naturalSpawn(this) || (this.def.level || 1) < 3) return false;
    const chance = CHAMPION_CHANCE * (night && NIGHT_FAMILIES.has(this.def.sprite) ? 3 : 1);
    if (Math.random() >= chance) return false;
    this.makeChampion();
    return true;
  }

  makeChampion(d = this._normalMonsterBase || this.def) {
    this._normalMonsterBase = null;
    this.champion = true;
    this.def = { ...d, name: `Champion ${d.name}`, maxHp: Math.round((d.maxHp || 1) * CHAMPION_HP_MULT),
      maxHit: Math.max(2, Math.round((d.maxHit || 1) * 1.5)), attack: Math.round((d.attack || 1) * 1.25),
      defence: Math.round((d.defence || 1) * 1.25), scale: (d.scale || 1) * 1.25, champion: true };
    this.maxHp = this.def.maxHp;
    this.hp = this.maxHp;
  }

  _strengthenNormalMonster() {
    const stronger = normalMonsterDef(this.def, this._overworld);
    if (stronger === this.def) return;
    // Use the original spawn stats if this monster becomes a champion.
    this._normalMonsterBase = this.def;
    this.def = stronger;
    this.maxHp = this.hp = stronger.maxHp;
  }

  get x() { return this._x; }
  set x(v) { const was = this._x; if (was !== v) { this._x = v; if (this._indexRecord) indexed(this, 'x', was); } }
  get y() { return this._y; }
  set y(v) { const was = this._y; if (was !== v) { this._y = v; if (this._indexRecord) indexed(this, 'y', was); } }
  get alive() { return this._alive; }
  set alive(v) { const was = this._alive; if (was !== v) { this._alive = v; if (this._indexRecord) indexed(this, 'alive', was); } }
  get target() { return this._target; }
  set target(v) { const was = this._target; if (was !== v) { this._target = v; if (this._indexRecord) indexed(this, 'target', was); } }
  get ally() { return this._ally; }
  set ally(v) { const was = this._ally; if (was !== v) { this._ally = v; if (this._indexRecord) indexed(this, 'ally', was); } }
  get temporary() { return this._temporary; }
  set temporary(v) { const was = this._temporary; if (was !== v) { this._temporary = v; if (this._indexRecord) indexed(this, 'temporary', was); } }

  get attackable() { return !!this.def.attackable && this.alive; }
  get name() { return this.def.name; }

  isAdjacentTo(tile) {
    return chebyshev(this.x, this.y, tile.x, tile.y) <= 1;
  }

  takeDamage(dmg) {
    // The same opening ward protects against companion hits and wound ticks.
    if (this.arenaGhost && dmg > 0) dmg = this.arenaGhost.limit(dmg);
    const before = this.hp;
    this.hp = Math.max(0, this.hp - dmg);
    if (this.champion || this.def.boss) this.eliteLowestHp = Math.min(this.eliteLowestHp ?? before, this.hp);
    this.lastHit = before - this.hp;   // the blow that fells it: Ash's Cinders (classelements.js)
    this.combatLatch = 12;
    // Damage taken lately (fades each tick): a boss's heal is capped by it.
    this.recentDmg = (this.recentDmg || 0) + (before - this.hp);
    return this.hp;
  }

  /** Heal up to `want` life, but never more than HEAL_CAP_SHARE of the damage
   *  taken in the last few seconds, so a heal slows a fight but can't undo it.
   *  Returns the amount healed. */
  healCapped(want) {
    const cap = Math.floor((this.recentDmg || 0) * HEAL_CAP_SHARE);
    const amt = Math.max(0, Math.min(Math.round(want), cap, this.maxHp - this.hp));
    if (amt > 0) { this.hp += amt; this.recentDmg -= amt / HEAL_CAP_SHARE; }
    return amt;
  }

  // ---------------- Per-tick AI ----------------
  canStaggerIdleTick(game) {
    // Fight, recovery, route and respawn timers keep their usual cadence.
    const d = this.def;
    return this.alive && d.attackable && !d.boss && !d.fixed && !d.noDice && !this.ally
      && !this.wave && !this.worldEvent && !this.temporary && !this.life && !this.mech
      && !this.target && !this.moving && !this.path.length && this.hp === this.maxHp
      && !this.wounds && !this.ignite && !this.recentDmg && !this.chatTimer
      && !this.attackCooldown && !this.stunTicks && !this.aggroRetry && !this.repathCooldown
      && !this.combatLatch && !this.telegraph && !this.slowTicks && !creatureRestDue(game, this);
  }

  tick(game) {
    if (!this.alive) {
      if (this.respawnTimer > 0 && --this.respawnTimer <= 0) { this.respawn(); this.maybeChampion(game.isNight?.()); }
      return;
    }
    if (this.ally) { mercTick(game, this); return; }   // a Merchant's mercenary
    if (this.recentDmg) this.recentDmg = this.recentDmg < 1 ? 0 : this.recentDmg * HEAL_WINDOW_DECAY;
    if (this.attackCooldown > 0) this.attackCooldown--;
    if (this.stunTicks > 0) this.stunTicks--;
    if (this.repathCooldown > 0) this.repathCooldown--;
    if (this.aggroRetry > 0) this.aggroRetry--;
    if (this.combatLatch > 0) this.combatLatch--;
    if (this.specialCooldown > 0) this.specialCooldown--;
    if (this.telegraph > 0) this.telegraph--;
    if (this.aoeCooldown > 0) this.aoeCooldown--;
    // A bubble counts down on anyone (townsfolk greet you too, see Game._tickGreetings);
    // only chatty NPCs pick new lines by themselves.
    if (this.chatTimer > 0) this.chatTimer--;
    else if (this.chatter) {
      if (--this.chatCooldown <= 0) {
        this.chatText = this.chatter[randInt(0, this.chatter.length - 1)];
        this.chatTimer = 2;                 // ~1.2s on screen
        this.chatCooldown = randInt(4, 9);  // ~2.4-5.4s until the next line
      }
    }

    if (this.def.attackable) {
      // Sleeping at night, or bolting when nearly beaten (creaturelife.js).
      if (!creatureTick(game, this)) this._combatAI(game);
    } else {
      this._wanderAI(game);
    }
  }

  // Hunt bosses and named regional foes are added after the world roster.
  // Scripted encounters with inland homes keep their usual movement.
  _shoreRange(game) {
    if (!this._waterRange || this.temporary || this.wave || this.worldEvent || this.ally || this.life || this.def.fixed) return 0;
    const wild = this._overworld || this.def.boss || this.rqFoe || this.worldBoss;
    return wild && nearWater(game.world, this.spawnX, this.spawnY, this._waterRange) ? this._waterRange : 0;
  }

  movementCfg(game, shore = this._shoreRange(game), leash = Infinity) {
    return npcMovementCfg(game, this.spawnX, this.spawnY, shore, leash);
  }

  _combatAI(game) {
    const player = game.player;
    const shore = this._shoreRange(game);
    // A Water spell's slow wears off.
    if (this.slowTicks > 0 && --this.slowTicks === 0) this.stepMul = this._baseStepMul || this.stepMul;
    // A scripted pull or teleport can put a creature beyond its bank.
    if (shore && (this.x !== this.spawnX || this.y !== this.spawnY) && !nearWater(game.world, this.x, this.y, shore)) {
      if (this.target || (!this.isMoving && !this.aggroRetry)) this._abandonChase(game);
      return;
    }
    // Acquire a target through aggression. Capped so a pack of wandering
    // monsters can't all pile onto the player unprovoked at once — temporary
    // boss "adds" are exempt since ganging up is their whole point.
    if (!this.target && this.def.aggressive && player.alive && this.aggroRetry <= 0) {
      const range = this.def.aggroRange || 4;
      const distToPlayer = chebyshev(this.x, this.y, player.x, player.y);
      const distToSpawn = chebyshev(this.x, this.y, this.spawnX, this.spawnY);
      const atCap = !this.temporary && (game._aggroAttackers || 0) >= MAX_AGGRO_ATTACKERS;
      // Too strong for it: your fight level is only asked once it is close
      // enough to care (every aggressive monster around you asked, every tick).
      if (distToPlayer <= range && distToSpawn <= this.wander + range && !atCap
        && (!this._homeProfile || game.world.zoneAt(player.x, player.y)?.name === this._homeProfile.zone)
        && (!shore || nearWater(game.world, player.x, player.y, shore + 1))
        && (this.def.ignoreLevelGate || !((game.fightLevel ? game.fightLevel() : game.skills.combatLevel()) > this.def.level * 2 + 1))) {
        this.target = player;
        if (!this.temporary) game._aggroAttackers = (game._aggroAttackers || 0) + 1;
      }
    }

    if (this.target) {
      // Drop target if it's gone, dead, or we've been led too far from home.
      // Raid participants are already bounded by the settlement perimeter.
      // A post leash would turn responders back halfway across the square.
      const leash = this.townRaid ? Infinity : this.wander + AGGRO_FORGET_TILES;
      if (!this.target.alive || chebyshev(this.x, this.y, this.spawnX, this.spawnY) > leash) {
        this.target = null;
        this.arrowsIn = undefined;   // it got away: the arrows in it are lost
        this._returnHome(game);
        return;
      }
      const t = this.target;
      // A provoked boss can still cast from the bank. Walking inland alone
      // should neither pull it off the shore nor cancel an active mechanic.
      const holdBank = shore && this.def.boss && t === player && (this.combatLatch || player.target === this || this.mech)
        && chebyshev(this.x, this.y, t.x, t.y) <= (this.mech ? MECH_LEAVE : MECH_RANGE)
        && chebyshev(this.spawnX, this.spawnY, t.x, t.y) <= leash + 1;
      const inland = shore && !nearWater(game.world, t.x, t.y, shore + 1);
      if (inland && !holdBank) return this._abandonChase(game);
      if (this.groundMoveUntil > game.tickCount) return;
      if (this.def.boss && this.aoeCooldown <= 0 && chebyshev(this.x, this.y, t.x, t.y) <= 8) {
        game.bossHazard(this);
        this.aoeCooldown = this.def.aoeEvery || 8;
        this.attackCooldown = Math.max(this.attackCooldown, 2);   // it pauses to cast
      }
      if (inland) {
        this.lastTargetTile = null;
        if (this.isMoving) this.stop();
        return;
      }
      // A rated rival chooses its own moves in reach, then uses this same
      // chase and cliff handling whenever the challenger steps out of range.
      if (this.arenaGhost && this.arenaGhost.tick()) return;
      if (this.isAdjacentTo(t)) {
        this.stop();
        if (this.def.boss && this.specialCooldown <= 0) {
          game.bossSpecial(this);
          this.specialCooldown = this.def.specialEvery || 9;
        }
        if (this.attackCooldown <= 0) {
          const speed = Math.max(2, (this.def.attackSpeed || 4) - 2);
          const heavyEvery = this.champion ? 3 : this.heavyEvery;
          if (this.windup > 0) {
            this.windup = 0;                     // the telegraphed heavy blow lands now
            if (this.champion) {
              this.mechOpeningUntil = game.tickCount + 4;
              this.mechOpeningDamage = 1.25;
            }
            game.resolveNpcAttack(this, { heavy: true });
            this.attackCooldown = Math.max(this.attackCooldown, speed);
          } else if (heavyEvery > 0 && ++this.heavyCount >= heavyEvery) {
            this.heavyCount = 0;                  // wind up: warn this tick, strike next
            if (this.def.groundMove && (!this.temporary || this.def.gateCaster) && !this.champion) {
              game.monsterHazard(this);
              this.groundMoveUntil = game.tickCount + this.def.groundMove.delay + 1;
              this.attackCooldown = this.def.groundMove.delay + speed;
              return;
            }
            this.windup = 1;
            this.telegraph = 2;
            game.npcTelegraph(this);
            this.attackCooldown = 1;             // the brief pause is the visible tell
          } else {
            game.resolveNpcAttack(this);
            // A manual parry can have staggered the attacker mid-swing.
            this.attackCooldown = Math.max(this.attackCooldown, this.slowTicks > 0 ? Math.round(speed * 1.6) : speed);
          }
        }
      } else if (!this.isMoving || this.repathCooldown <= 0) {
        // Chase: path to a tile adjacent to the target. Plan from the tile we're
        // stepping onto (not the stale one) so a mid-step repath continues
        // smoothly instead of jittering backwards.
        const stranded = !this.isMoving && !holdBank && (shore || (!this.def.boss && !this.def.fixed && !this.wave && !this.temporary));
        if (stranded || !this.lastTargetTile || this.lastTargetTile.x !== t.x || this.lastTargetTile.y !== t.y) {
          if (shore && this.isMoving && chebyshev(this.tx, this.ty, t.x, t.y) <= 1) return this.stop();
          // No adjacent tile inside the leash can reach a player this far from home.
          const outsideLeash = (stranded || shore) && chebyshev(this.spawnX, this.spawnY, t.x, t.y) > leash + 1;
          const path = outsideLeash ? [] : findPath(this.movementCfg(game, shore, leash), this.stepTile(), { x: t.x, y: t.y },
            { reachAdjacent: true, maxNodes: 2000 });
          if (path.length) this.setPath(path);
          else if (holdBank) this.stop();
          else if (stranded || shore) return this._abandonChase(game);
          this.lastTargetTile = { x: t.x, y: t.y };
          this.repathCooldown = 1;
        }
      }
      return;
    }

    // An Endless Gate monster with nobody to fight goes for the shrine (waves.js).
    if (this.wave && game.waves?.siegeStep(this)) return;
    this._wanderAI(game);
  }

  _abandonChase(game) {
    // A wall, the water's edge or the leash can cut off a chase.
    if (!this.temporary && this.target === game.player) game._aggroAttackers = Math.max(0, (game._aggroAttackers || 0) - 1);
    this.target = null;
    this.lastTargetTile = null;
    this.aggroRetry = 4;
    this._returnHome(game);
  }

  _returnHome(game) {
    const shore = this._shoreRange(game);
    if (this.isMoving && !shore) return;
    if (this.isMoving) this.stop();
    const start = this.stepTile();
    const onBank = shore && nearWater(game.world, start.x, start.y, shore);
    const path = findPath(this.movementCfg(game, onBank ? shore : 0), start,
      { x: this.spawnX, y: this.spawnY }, { maxNodes: 2000 });
    if (path.length) this.setPath(path);
  }

  _wanderAI(game) {
    if (this.wander <= 0 || this.isMoving) return;
    if (--this.wanderCooldown > 0) return;
    // Idle wandering only matters where it can be seen: monsters well off
    // screen stand still (they still fight, chase and return home as normal).
    const p = game.player;
    if (p && (Math.abs(this.x - p.x) > WANDER_VIEW || Math.abs(this.y - p.y) > WANDER_VIEW)) { this.wanderCooldown = randInt(3, 10); return; }
    this.wanderCooldown = randInt(3, 10);
    const tx = this.spawnX + randInt(-this.wander, this.wander);
    const ty = this.spawnY + randInt(-this.wander, this.wander);
    if (tx === this.x && ty === this.y) return;
    if (game.world.isBlocked(tx, ty)) return;
    const walk = !this.def.attackable && this._townWalk;
    if (walk && !walk.canStop(this, { x: tx, y: ty }, 1)) return;
    // A wander step stays inside a small box around home, so the search is
    // capped to about that box: an unreachable spot gives up quickly instead
    // of exploring 1500 tiles (the biggest per-tick cost with many monsters).
    const base = this.movementCfg(game);
    const path = findPath(walk ? walk.pathCfg(this, base) : base, { x: this.x, y: this.y }, { x: tx, y: ty },
      { maxNodes: Math.min(1500, 2 * (2 * this.wander + 3) ** 2) });
    // A path that detours round water or walls out of that box is dropped, so
    // an idle monster never strays further than `wander` from home (the MRT
    // platforms rely on that to stay out of its aggro reach). One already
    // outside it (left behind after a chase) may still wander back in.
    const box = Math.max(this.wander, chebyshev(this.x, this.y, this.spawnX, this.spawnY));
    if (path.some((s) => chebyshev(s.x, s.y, this.spawnX, this.spawnY) > box)) return;
    // Idle packs stay in the region shown on the map. A fight the
    // player started can still cross a boundary and return home.
    if (this._homeProfile && path.some(s => game.world.zoneAt(s.x, s.y)?.name !== this._homeProfile.zone)) return;
    if (path.length) this.setPath(path);
  }

  _beginStep() {
    const next = this.path[0];
    if (next && this._townWalk && !this.ally && !this.def.attackable && !this._townWalk.canStep(this, next.x, next.y)) {
      this.stopNow();
      return;
    }
    super._beginStep();
  }

  die() {
    // Stop the route immediately without snapping the falling sprite from
    // between two tiles back to the last tile it reached.
    this._fallCenter = this.moving ? this.renderCenter() : null;
    this.alive = false;
    this.target = null;
    this.stopNow();
    this.respawnTimer = this.def.respawn || 15;
    this._bossRematchLevel = 0;
    this.deathT = 420; // ms of fall-over + fade-out animation
    this.ignite = null;   // effects go out with it and stay off after respawn
    this.wounds = null;
    this.brand = null;    // ...and so do Holy Fire's brands
  }

  renderCenter(out) {
    return this._fallCenter ?? super.renderCenter(out);
  }

  update(dt, stepDt = dt) {
    if (!this.alive && this.deathT > 0) {
      this.deathT = Math.max(0, this.deathT - dt);
      if (this.deathT === 0) this._fallCenter = null;
    }
    if (this.spawnT > 0) this.spawnT = Math.max(0, this.spawnT - dt);
    if (this.castT > 0) this.castT = Math.max(0, this.castT - dt);   // a boss's signature-move flourish
    super.update(dt, stepDt);
  }

  respawn() {
    resetParts(this);
    if (this.def.summit) {
      this.phaseNumber = 1;
      this._hzi = -1;
      this._mechCd = undefined;
      this.reflectTicks = this.castT = 0;
    }
    this.alive = true;
    this.deathT = 0;
    this._fallCenter = null;
    this.spawnT = 350; // ms of fade-in, so a respawn doesn't pop into view
    this._weakTag = undefined;   // a new foe: its first weak hit says so again
    this.riderOpened = false;    // ...and a Delivery Rider's first strike surprises it again
    this.arrowsIn = undefined;   // ...with no arrows in it
    // Restore any enrage-mutated stats, re-applying this spawn's overrides so
    // tamed/weakened monsters stay tamed after they come back.
    this._normalMonsterBase = null;
    this._bossBase = this._bossScaledDef = this._bossScale = undefined;
    const base = this._homeProfile || getNpc(this.npcId);
    this.def = this._spawnOpts ? applySpawnOpts(base, this._spawnOpts) : base;
    this.maxHp = this.def.maxHp || 1;
    this.hp = this.maxHp;
    this.x = this.tx = this.spawnX;
    this.y = this.ty = this.spawnY;
    this.progress = 0;
    this.moving = false;
    this.attackCooldown = 0;
    this.stunTicks = 0;
    this.combatLatch = 0;
    this._splashSplat = this._periodicSplat = undefined;
    this.enraged = false;
    this.specialCooldown = this.def.specialEvery || 9;
    this.windup = 0;
    this.telegraph = 0;
    this.heavyCount = 0;
    this.groundMoveUntil = 0;
    this.mechOpeningUntil = 0;
    this.eliteLowestHp = undefined;
    this.eliteXpPaid = 0;
    this.aoeCooldown = this.def.boss ? 5 : 0;
    this.chatter = this.def.chatter || null;
    this.chatText = '';
    this.chatTimer = 0;
    this.chatCooldown = randInt(2, 6);
    this.champion = false;
    this._strengthenNormalMonster();
  }
}

// Global tuning constants.
export const TILE = 32;            // pixel size of one world tile
export const MONUMENT_ART_BOX = Object.freeze([76, 196, 16]); // width, height, foot offset in world pixels
export const BESTIARY_ART_REVISION = '?v=10'; // painted bodies, moving parts and portraits
export const TICK_MS = 600;        // RuneScape game tick (0.6s)
export const COMBAT_BEAT_MS = 300; // player attack clock: weapon speeds count these beats
export const ACTIVE_SKILL_DAMAGE_MULT = 1.15;
// Passive combat bonuses from life skills, including Agility's attack and cast speed.
export const LIFE_COMBAT_MULT = 1.20;
export const AGILITY_ATK_MAX = 75 * LIFE_COMBAT_MULT;
export const WALK_TICKS_PER_TILE = 1;  // tiles per tick walking
export const RUN_TICKS_PER_TILE = 2;   // tiles per tick running (2x)

export const PLAYER_DEFAULT_HP = 10;
export const RESPAWN_TICKS = 5;        // ticks dead before respawn
export const FIRE_LIFETIME_TICKS = 100; // ~60s for a player-lit fire
export const GROUND_ITEM_LIFETIME_TICKS = 300; // ~3 minutes

export const ATTACK_RANGE = 1;     // melee adjacency
export const AGGRO_FORGET_TILES = 12;

// How many wandering monsters may unprovoked-aggro the player at once. Keeps
// packs of aggressive mobs from all piling on together; a monster the player
// deliberately attacks always retaliates regardless of this cap. Boss "add"
// summons (temporary NPCs) are a deliberate multi-attacker mechanic and are
// exempt in both directions.
export const MAX_AGGRO_ATTACKERS = 1;

export const SAVE_KEY = 'singaporescape:save:v1';
export const AUTOSAVE_TICKS = 50;  // autosave every ~30s

// The Knowledge Codex (study questions, Knowledge Strikes, daily revision) is
// switched off for now while lag is investigated; progress stays in saves.
export const LEARNING_ENABLED = false;
export const XP_RATE = 20;         // global experience multiplier (doubled from 10 alongside tougher monsters)
// Combat XP (fighting skills, Defence, Hitpoints, and Agility from dodging) is
// paid at this share of XP_RATE: at the full rate a new character reached level
// 99 in about a minute of auto battle. Life skills keep the full XP_RATE.
export const COMBAT_XP_RATE = 0.014;
// All life training gains another 25%, including Agility courses and
// rewards sized in levels. Ordinary life skills keep their earlier boosts.
export const LIFE_TRAINING_MULT = 1.25;
export const LIFE_XP_BOOST = 1.5625 * LIFE_TRAINING_MULT;
// Gathering and production actions only. Quest rewards and other XP grants
// keep the normal life skill rate.
export const RESOURCE_XP_MULT = 1.20;
export const GATHER_RATE_MULT = 1.10;
export const MAKE_SPEED = 1.25;
export const GATHER_SPEED = 1.25 * GATHER_RATE_MULT;

export const DAY_CYCLE_MS = 10 * 60 * 1000; // one full day/night cycle = 10 real minutes

import { SUMMIT_PHASES } from '../data/summitCombat.js';

// Keep the HP gates on the life of the actual opponent. Two copies of the
// same boss can fight at different levels and be in different phases.
const fights = new Map();
for (const [id, stages] of Object.entries(SUMMIT_PHASES)) {
  const thresholds = stages.slice(1).map(s => s.at);
  fights.set(id, stages.map((s, i) => ({
    ...s, number: i + 1, total: stages.length, thresholds, nextAt: thresholds[i] ?? null,
  })));
}

/** The HUD and attacks see a threshold even between strikes in one tick.
 *  Healing never repeats a transition. A burst can cross two gates at once. */
export function bossPhase(npc) {
  if (!npc?.def?.summit || !(npc.maxHp > 0)) return null;
  const stages = fights.get(npc.npcId);
  if (!stages) return null;
  const hp = Math.min(npc.hp, npc.eliteLowestHp ?? npc.hp);
  let index = (npc.phaseNumber || 1) - 1;
  while (index + 1 < stages.length && hp * 100 <= npc.maxHp * stages[index + 1].at) index++;
  return stages[index];
}

/** Called on the combat clock, before advancing the old cast or healers.
 *  The first new move is always telegraphed. Keep any opening, stagger or
 *  part break the player earned while pushing the boss through the gate. */
export function enterBossPhase(game, npc, clearMechanic) {
  const phase = bossPhase(npc);
  if (!phase || phase.number <= (npc.phaseNumber || 1)) return;
  npc.phaseNumber = phase.number;
  if (npc.mech) clearMechanic(game, npc, 'transition');
  game.hazards = game.hazards.filter(h => h.npc !== npc);
  npc._hzi = -1;
  npc._mechCd = 4;
  npc.aoeCooldown = 8;
  npc.specialCooldown = npc.def.specialEvery || 8;
  npc.attackCooldown = Math.max(npc.attackCooldown || 0, 4);
  npc.windup = npc.telegraph = npc.reflectTicks = 0;
  npc.castT = 900;
  npc.castCol = phase.ability.color;
  game.addHitsplat(npc, 0, { text: phase.name });
  game.spawnSparkle(npc, npc.castCol, 14);
  game.msg(`${npc.name} · Phase ${phase.number} · ${phase.name}. ${phase.hint}`, 'combat');
  game.bus.emit('sfx', 'ability:windup');
}

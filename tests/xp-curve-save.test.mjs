import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SAVE_KEY } from '../src/config.js';
import { COMBAT_MAX_LEVEL, LIFE_MAX_LEVEL, MAX_LEVEL, SKILL_XP_REVISION,
  legacyXpForLevel, legacyLevelForXp, legacyLevelProgress, skillProgress, maxLevelFor, maxXpFor } from '../src/data/xp.js';
import { ACCOUNT_KEY, CloudSync, saveSummary } from '../src/game/cloud.js';
import { selectAccountSave } from '../src/game/accountsave.js';
import { Game } from '../src/game/game.js';
import { Skills } from '../src/game/skillset.js';
import { SKILLS } from '../src/data/skills.js';
import { importSaveCode, loadGame, saveCodeFromRaw, snapshot, suppressSaves } from '../src/game/save.js';

function memoryStorage() {
  const values = new Map();
  return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key) };
}

const xpAt = (level, fraction = 0) => legacyXpForLevel(level)
  + fraction * (legacyXpForLevel(level + 1) - legacyXpForLevel(level));

test('Community Gardening pools both XP records exactly once, including cloud save summaries', () => {
  assert.deepEqual(SKILLS.filter((s) => s.name === 'Community Gardening').map((s) => s.id), ['farming']);
  const skills = new Skills(null);
  const save = { skills: { farming: 2034.75, community_gardening: 200.5 }, skillXpRevision: SKILL_XP_REVISION };
  skills.loadSave(save);
  skills.loadSave(save);
  const next = skills.serialize();
  assert.equal(next.farming, 2235.25);
  assert.ok(!('community_gardening' in next));
  assert.equal(saveSummary(save).totalXp, Math.floor(skills.totalXp()));
  assert.equal(saveSummary(save).totalLevel, skills.totalLevel());
  skills.load(next);
  assert.equal(skills.xp.farming, 2235.25);
  skills.load({ community_gardening: 369 });
  assert.equal(skills.xp.farming, 369);
  skills.load({ farming: 890, community_gardening: -1000 });
  assert.equal(skills.xp.farming, 890);
  skills.load({ farming: maxXpFor('farming') - 80, community_gardening: 120 });
  assert.equal(skills.xp.farming, maxXpFor('farming'));
});

test('old device, code and cloud saves keep skill levels, progress and active quest XP', async (t) => {
  globalThis.localStorage = memoryStorage();
  t.after(() => suppressSaves(false));
  const save = snapshot(new Game());
  delete save.skillXpRevision;
  Object.assign(save.skills, {
    attack: xpAt(35, .5), strength: xpAt(60, .75), ranged: legacyXpForLevel(COMBAT_MAX_LEVEL) - .03125,
    magic: xpAt(COMBAT_MAX_LEVEL), defence: xpAt(MAX_LEVEL), hitpoints: xpAt(225, .5), prayer: xpAt(11, .25),
    slayer: xpAt(2500, .995), fishing: xpAt(LIFE_MAX_LEVEL), mining: xpAt(29999, .875),
    firemaking: xpAt(110, .5), woodcutting: xpAt(80, .125), hunter: xpAt(50, .5),
  });
  save.firstJourney = { phase: 'field', route: 'gather', baseline: save.skills.woodcutting - 3 };
  save.quests = {
    life_skills: { state: 'active', stage: 2, base: save.skills.firemaking - 79 },
    life_skills_adv: { state: 'active', stage: 2, base: save.skills.firemaking - 200 },
    life_skills_wild: { state: 'active', stage: 4, base: save.skills.hunter - 33 },
  };
  const raw = JSON.stringify(save);
  localStorage.setItem(SAVE_KEY, raw);
  const loaded = new Game();
  assert.ok(loadGame(loaded));
  for (const [id, xp] of Object.entries(save.skills)) {
    const oldXp = id === 'attack' ? save.skills.strength : xp;
    const cap = maxLevelFor(id);
    assert.equal(loaded.skills.level(id), legacyLevelForXp(oldXp, cap), id);
    assert.ok(Math.abs(skillProgress(loaded.skills, id) - legacyLevelProgress(oldXp, cap)) < 1e-8, id);
  }
  assert.equal(loaded.skills.xp.attack, loaded.skills.xp.strength);
  assert.equal(loaded.skills.xp.magic, maxXpFor('magic'));
  assert.equal(loaded.skills.xp.defence, maxXpFor('defence'));
  assert.equal(loaded.skills.xp.fishing, maxXpFor('fishing'));
  assert.equal(loaded.skills.xp.woodcutting - loaded.firstJourney.baseline, 3);
  assert.equal(loaded.skills.xp.firemaking - loaded.quests.life_skills.base, 79);
  assert.equal(loaded.skills.xp.firemaking - loaded.quests.life_skills_adv.base, 200);
  assert.equal(loaded.skills.xp.hunter - loaded.quests.life_skills_wild.base, 33);
  assert.equal(localStorage.getItem(SAVE_KEY), raw, 'reading does not advance the save timestamp');
  assert.equal(saveSummary(save).totalLevel, loaded.skills.totalLevel());
  assert.equal(saveSummary(save).totalXp, Math.floor(loaded.skills.totalXp()));

  assert.ok(importSaveCode(saveCodeFromRaw(raw)).ok);
  const imported = new Game();
  assert.ok(loadGame(imported));
  assert.deepEqual(imported.skills.xp, loaded.skills.xp);

  localStorage.setItem(ACCOUNT_KEY, JSON.stringify({ username: 'player', token: 'fixture' }));
  selectAccountSave('player');
  const cloud = new CloudSync({ api: { call: async () => ({ ok: true, data: { save, rev: 1 } }) } });
  assert.ok(await cloud.takeCloud({ booting: true }));
  const restored = new Game();
  assert.ok(loadGame(restored));
  assert.deepEqual(restored.skills.xp, loaded.skills.xp);

  const marked = snapshot(restored);
  assert.equal(marked.skillXpRevision, SKILL_XP_REVISION);
  localStorage.setItem(SAVE_KEY, JSON.stringify(marked));
  const reopened = new Game();
  assert.ok(loadGame(reopened));
  assert.deepEqual(reopened.skills.xp, loaded.skills.xp, 'migration runs once per save');
  assert.deepEqual(reopened.firstJourney, loaded.firstJourney);
  for (const id of Object.keys(save.quests)) assert.deepEqual(reopened.quests[id], loaded.quests[id]);
});

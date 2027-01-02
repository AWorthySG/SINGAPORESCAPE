// One search over everything (src/game/lookup.js), shared by the Codex
// window's Search (encyclopedia.js searchAll, ui/searchui.js) and the command
// search (cmdindex.js, ui/cmdsearch.js): typo-tolerant matching, the kinds it
// reaches, the answer lines under each result, shop pages and an item's "As
// gear" box. All headless: the page builders return strings.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { clearSave } from '../src/game/save.js';
import { xpForLevel } from '../src/data/xp.js';
import { gatherSources } from '../src/game/skillguide.js';
import {
  editDistance, typoAllowance, correctQuery, searchLookup, lookupIndex, lookupSub, itemWhere, skillNext, shopInfo, shopKeeper, naturalCompare,
} from '../src/game/lookup.js';
import { searchAll, itemKind, nearestSource } from '../src/game/encyclopedia.js';
import { searchCommands } from '../src/game/cmdindex.js';
import { searchResultsHTML, shopPageHTML, entryChip } from '../src/ui/searchui.js';
import { encyState, encyclopediaPageHTML, gearFactsHTML, itemEntryHTML, itemsListHTML, openEntry, openSearch } from '../src/ui/encyclopediaui.js';
import { REGION_SHOPS } from '../src/data/regionQuests.js';
import { regionPageHTML } from '../src/ui/regionui.js';
import { giverPosition } from '../src/game/regioninfo.js';
import { CmdSearch, entryVerbs, entrySub, runEntry } from '../src/ui/cmdsearch.js';

function fakeStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
}
function newGame() {
  globalThis.localStorage = fakeStorage();
  clearSave();
  const g = new Game();
  g.start();
  g.chooseStartingStyle('melee');
  g.ui = new Proxy({}, { get: () => () => {} });
  return g;
}
function fakeUi(game) {
  const body = { innerHTML: '', scrollTop: 0, querySelector: () => null, insertAdjacentHTML() {} };
  const calls = [];
  return { game, body, calls, modal: null, el: {}, openModal(title, render) { this.modal = { title, render }; render(body); }, closeModal() {},
    openWorldMap() {}, openSkillGuide(id) { calls.push(['openSkillGuide', id]); }, showPanelView() {} };
}
const ids = (list) => list.map((e) => e.id);

// ---------------- Matching ----------------
test('typos: an edit distance that counts a swap once, and a nearest known word for a word the game doesn\'t know', () => {
  assert.equal(editDistance('toman', 'toman'), 0);
  assert.equal(editDistance('toamn', 'toman'), 1, 'two letters swapped is one slip');
  assert.equal(editDistance('woodcuttimg', 'woodcutting'), 1);
  assert.ok(editDistance('kraken', 'toman') > 2, 'far apart: gives up early');
  assert.deepEqual([typoAllowance('axe'), typoAllowance('toman'), typoAllowance('woodcutting')], [0, 1, 2], 'short words must be exact');

  const g = newGame();
  assert.equal(correctQuery(g, 'woodcuttimg'), 'woodcutting');
  assert.equal(correctQuery(g, 'toamn tyrant'), 'toman tyrant');
  assert.equal(correctQuery(g, 'woodcut'), null, 'still typing a known word: left alone');
  assert.equal(correctQuery(g, 'oak logs'), null);
  assert.equal(correctQuery(g, 'axe'), null);
  assert.equal(lookupIndex(), lookupIndex(), 'the index is built once');
});

test('one index reaches items, monsters, places, skills, quests, shops, spells, blessings and abilities', () => {
  const g = newGame();
  const first = (q) => searchLookup(g, q).hits[0];
  assert.deepEqual([first('oak logs').kind, first('oak logs').id], ['item', 'oak_logs']);
  assert.equal(first('toman').id, 'toman_tyrant', 'the boss before its namesake critter');
  assert.equal(first('woodcuttimg').id, 'woodcutting', 'a typo still finds the skill');
  assert.equal(searchLookup(g, 'woodcuttimg').corrected, 'woodcutting');
  assert.equal(searchLookup(g, 'woodcutting').corrected, null, 'nothing to correct');
  assert.equal(first('toamn').id, 'toman_tyrant');
  assert.deepEqual([first('Trades of the Island').kind, first('Trades of the Island').id], ['quest', 'life_skills']);
  assert.equal(first('lanterns of pagoda').kind, 'quest', 'region quests too');
  assert.deepEqual([first('general store').kind, first('general store').id], ['shop', 'general']);
  assert.equal(first('shopkeeper').id, 'general', 'a shop by who runs it');
  assert.deepEqual([first('thick skin').kind, first('thick skin').id], ['prayer', 'thick_skin']);
  assert.deepEqual([first('wind').kind, first('wind').id], ['spell', 'wind_strike']);
  assert.deepEqual([first('power strike').kind, first('power strike').id], ['ability', 'power_strike']);
  assert.equal(first('next upgrade').id, 'foryou', 'what to wear next: the For you page');
  assert.equal(first('kampong glam').kind, 'place');
  // Tiers in their real order, not A to Z or by length.
  assert.deepEqual(ids(searchLookup(g, 'ember glyph').hits.slice(0, 6)), [1, 2, 3, 4, 5, 6].map((n) => `ember_glyph_${n}`));
  assert.ok(naturalCompare('Ember glyph II', 'Ember glyph IV') < 0 && naturalCompare('Ember glyph X', 'Ember glyph IX') > 0);
});

// ---------------- Answer lines ----------------
test('a result\'s grey line answers the question: where an item comes from, what a skill unlocks next, who runs a shop', () => {
  const g = newGame();
  assert.match(itemWhere('rattan_whip', g), /^Buy: Kampong General Store · 300 gp$/);
  assert.match(itemWhere('ember_glyph_1', g), /^Make: Enchanting \d+/);
  // Oak logs: a monster drop while you can't chop oak yet; the tree once you can.
  const oak = gatherSources().find((s) => s.gives.some((x) => x.id === 'oak_logs') && s.skill === 'woodcutting');
  g.skills.xp.woodcutting = xpForLevel(oak.level);
  assert.match(itemWhere('oak_logs', g), /^Gather: .* · Woodcutting \d+$/);
  const sub = (kind, id) => lookupSub(g, lookupIndex().find((e) => e.kind === kind && e.id === id));
  assert.match(sub('item', 'rattan_whip'), /^Whip · Agility 10 · Buy: Kampong General Store/, 'gear says what it is first');
  assert.match(sub('skill', 'woodcutting'), /^Skill · your level \d+ · next: .+ at \d+/);
  assert.equal(skillNext(g, 'woodcutting'), sub('skill', 'woodcutting').split(' · ').at(-1));
  assert.match(sub('monster', 'toman_tyrant'), /^Boss · level 107 · .+ · not met yet$/);
  assert.match(sub('shop', 'general'), /Shopkeeper · \d+ goods · buys anything/);
  assert.match(sub('shop', 'rq_tan_medicine'), /Madam Tan .* opens after Lanterns of Pagoda Street/);
  assert.match(sub('prayer', 'thick_skin'), /^Blessing · Prayer 1 · \+10% Defence$/);
  assert.match(sub('spell', 'wind_strike'), /^Spell · Magic 1 · Runes: /);
  assert.match(sub('ability', 'power_strike'), /ability · Hit one enemy with a heavy melee strike/);   // reworded in #1203
  assert.match(sub('quest', 'life_skills'), /^Quest · not started · Learn each/);
  assert.match(itemKind('ember_glyph_1'), /^Glyph/, 'not "Other"');
  // The item page's Go names the shop, not just "Shopkeeper".
  assert.match(nearestSource(g, 'rattan_whip').label, /^Kampong General Store \(Shopkeeper\)$/);
});

// ---------------- The Codex window's Search ----------------
test('the Search page: groups with the best match first, a typo note, Go on places, quests and shops', () => {
  const g = newGame();
  const ui = fakeUi(g);
  const r = searchAll(g, 'woodcuttimg');
  assert.equal(r.corrected, 'woodcutting');
  assert.deepEqual(ids(r.skills), ['woodcutting']);
  assert.ok(r.articles.some((a) => a.id === 'skill-woodcutting'), 'the Compendium searched with the fixed word');
  const html = searchResultsHTML(ui, 'woodcuttimg');
  assert.match(html, /Showing results for <b>woodcutting<\/b>/);
  assert.ok(html.indexOf('data-skill="woodcutting"') < html.indexOf('data-article='), 'the skill comes before the articles');
  assert.match(searchResultsHTML(ui, 'general store'), /data-shop="general"[\s\S]*data-goxy="\d+,\d+"/, 'a shop row with Go');
  assert.match(searchResultsHTML(ui, 'trades of the island'), /data-quest="life_skills"[\s\S]*data-questgo="life_skills"/);
  assert.match(searchResultsHTML(ui, 'kampong glam'), /data-region="Kampong Glam"[\s\S]*data-goxy=/);
  assert.match(searchResultsHTML(ui, 'thick skin'), /data-article="prayers"[\s\S]*\+10% Defence/);
  assert.match(searchResultsHTML(ui, 'oak logs'), /data-item="oak_logs"[\s\S]*(Gather|Drop|Buy|Make): /, 'the item row says where it comes from');
  // A shop's page: who, where, what it sells (each a link), what it buys.
  const page = shopPageHTML(g, 'general');
  assert.match(page, /Kampong General Store[\s\S]*Run by Shopkeeper[\s\S]*Buys anything[\s\S]*data-goxy=/);
  assert.equal((page.match(/data-item="/g) || []).length, shopInfo('general').stock.length);
  assert.match(page, /data-item="rattan_whip"[\s\S]*?300 gp/);
  assert.match(shopPageHTML(g, 'rq_tan_medicine'), /Opens once you finish the region quest <b>Lanterns of Pagoda Street<\/b>/);
  assert.equal(shopKeeper('rq_tan_medicine').questId, 'rq_chinatown');
  // Opening a shop from anywhere lands on its page in the Search section, with a way back.
  openEntry(ui, 'shop', 'general');
  assert.equal(encyState(ui).search.shop, 'general');
  assert.match(encyclopediaPageHTML(ui, 'search'), /data-back="search"[\s\S]*Kampong General Store/);
  assert.match(entryChip(g, 'shop', 'general'), /data-shop="general"[^>]*>🛒 Kampong General Store/);
  // The command search's last row hands its words over.
  openSearch(ui, 'toman');
  assert.equal(encyState(ui).search.query, 'toman');
  assert.equal(encyState(ui).search.shop, null);
  assert.match(encyclopediaPageHTML(ui, 'search'), /data-monster="toman_tyrant"/);
});

test('the Items list reads a typo as the nearest known word', () => {
  const g = newGame();
  const html = itemsListHTML(g, { search: 'oak lgos', cat: 'all', disc: 'all' });
  assert.match(html, /for <b>oak logs<\/b>/);
  assert.match(html, /data-item="oak_logs"/);
  assert.match(itemsListHTML(g, { search: 'zzzzqqq', cat: 'all', disc: 'all' }), /No items match/);
});

test('an item\'s page shows it as gear: stats, rank, can you wear it, against what you wear, Compare', () => {
  const g = newGame();
  const box = gearFactsHTML(g, 'rattan_whip');
  assert.match(box, /As gear[\s\S]*<b>\+12<\/b> Dance[\s\S]*s<\/b> base attack time/);   // (its swing time, worded as in #1105)
  assert.match(box, /#\d+ of \d+ dance weapons/);
  assert.match(box, /Needs Agility 10 \(you have \d+\)/);
  assert.match(box, /data-gear-compare="rattan_whip"/);
  const worn = g.equipment.get('weapon');
  if (worn) assert.match(gearFactsHTML(g, worn), /You are wearing it/);
  assert.equal(gearFactsHTML(g, 'oak_logs'), '', 'not gear: no box');
  assert.match(itemEntryHTML(g, 'rattan_whip'), /ency-gearbox/);
});

// ---------------- The command search ----------------
test('the command search finds what the Codex search does, and each new kind has its buttons', () => {
  const g = newGame();
  const top = (q) => searchCommands(g, q)[0];
  assert.deepEqual([top('oak logs').kind, top('oak logs').id], ['item', 'oak_logs'], 'items you don\'t have too');
  assert.equal(top('general store').kind, 'shop');
  assert.equal(top('thick skin').kind, 'prayer');
  assert.equal(top('woodcuttimg').id, 'woodcutting');
  assert.equal(top('map').id, 'win:map', 'commands still first for their words');
  const shop = top('general store');
  assert.deepEqual(entryVerbs(g, shop), ['Open', 'Go']);
  assert.match(entrySub(g, shop), /Shopkeeper/);
  assert.match(entrySub(g, top('oak logs')), /^Item · /);
  const ui = fakeUi(g);
  runEntry(ui, top('wind')); assert.deepEqual(ui.calls.at(-1), ['openSkillGuide', 'magic'], 'a spell: the Magic guide\'s spells');
  runEntry(ui, shop); assert.equal(encyState(ui).search.shop, 'general', 'Open: the shop\'s page');
  let went = null;
  g.travelToTile = (t) => { went = t; return true; };
  runEntry(ui, shop, true); assert.ok(went && Number.isFinite(went.x), 'Go: to the shopkeeper');
});

test('the five district shops lead to the quest first and the right keeper afterwards', () => {
  const g = newGame(), ui = fakeUi(g), visits = [], entries = [];
  g.goToNpc = npc => { visits.push(npc); return true; };
  g.travelToTile = () => assert.fail('the keeper may be away from their stall');
  ui.revealJournalEntry = (kind, id) => entries.push([kind, id]);
  for (const id of Object.keys(REGION_SHOPS)) {
    const k = shopKeeper(id);
    const e = { kind: 'shop', id, label: REGION_SHOPS[id].name };
    assert.deepEqual(entryVerbs(g, e), ['Open', 'Quest']);
    const lockedPage = shopPageHTML(g, id);
    assert.ok(lockedPage.includes(`data-quest="${k.questId}"`));
    assert.match(lockedPage, /data-quest=[\s\S]*Buys back[\s\S]*Sells/);
    assert.doesNotMatch(lockedPage, /data-visit-giver/);
    runEntry(ui, e, true);
    assert.deepEqual(entries.at(-1), ['quest', k.questId]);
    const before = visits.length;
    g.quests[k.questId].state = 'done';
    assert.deepEqual(entryVerbs(g, e), ['Open', 'Go']);
    const page = shopPageHTML(g, id);
    assert.match(page, /ds-shop[\s\S]*ds-face[\s\S]*Unlocked/);
    assert.doesNotMatch(page, /Opens once|data-goxy/);
    assert.ok(page.includes(`data-visit-giver="${k.id}"`));
    assert.match(page, /data-visit-giver=[\s\S]*Buys back[\s\S]*Sells/);
    assert.match(entrySub(g, e), /unlocked/);
    assert.equal(visits.length, before, 'opening the shop page never starts a trip');
    assert.ok(runEntry(ui, e, true));
    assert.equal(visits.at(-1), g._rqGivers[k.id]);
  }
  assert.equal(visits.length, Object.keys(REGION_SHOPS).length);
});

test('Chinatown uses the current person in Places, both searches and the shop map', () => {
  const g = newGame(), ui = fakeUi(g);
  const entry = { kind: 'shop', id: 'rq_tan_medicine' };
  g.quests.rq_chinatown.state = 'done';
  const original = g._rqGivers.rq_madam_tan;
  assert.match(regionPageHTML(g, 'Chinatown'), /data-visit-giver="rq_madam_tan"/);
  assert.match(searchResultsHTML(ui, 'Madam Tan'), /data-visit-giver="rq_madam_tan"/);
  const moving = { npcId: original.npcId, def: original.def, alive: true, isMoving: true,
    x: 105, y: 110, tx: 106, ty: 111, spawnX: 100, spawnY: 100 };
  g._rqGivers.rq_madam_tan = moving;
  assert.deepEqual(giverPosition(g, moving.npcId), { x: 106, y: 111 });
  assert.match(shopPageHTML(g, entry.id), /data-mapxy="106,111" data-map-giver="rq_madam_tan"/);
  let target;
  g.goToNpc = n => { target = n; return true; };
  assert.ok(runEntry(ui, entry, true));
  assert.equal(target, moving);
  moving.alive = false;
  assert.deepEqual(entryVerbs(g, entry), ['Open']);
  assert.doesNotMatch(shopPageHTML(g, entry.id), /data-visit-giver|data-goxy/);
});

test('finishing in the background cannot turn the Quest shortcut into Go', () => {
  const game = newGame(), search = new CmdSearch(fakeUi(game));
  search.results = [{ kind: 'shop', id: 'rq_tan_medicine' }];
  search.shownVerbs = [entryVerbs(game, search.results[0])];
  let updates = 0;
  search.draw = () => { updates++; };
  game.goToNpc = () => assert.fail('the player only asked to see the quest');
  game.quests.rq_chinatown.state = 'done';
  search.pick(0, true);
  assert.equal(updates, 1);
});

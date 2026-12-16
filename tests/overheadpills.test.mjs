// Overheads, round two: names as cached sticker pills (bounded cache, kept
// apart as before), hit numbers drawn under the names and kept off the middle
// column over a head, at most three numbers per foe, and the minimap in the
// painted ground's colours with two kinds of creature dot and quest markers.
// Headless: a stand-in canvas that notes the words it is asked to draw.
import './seed.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Game } from '../src/game/game.js';
import { targetTag } from '../src/render/worldlabels.js';
import { NPC } from '../src/game/npc.js';
import { clearSave } from '../src/game/save.js';
import { Renderer, splatSide, SPLAT_SIDE } from '../src/render/renderer.js';
import { namePill, drawPill, clearNamePillCache, pillRes, pillCacheSize, PILL_CAP, PILL_STYLES } from '../src/render/namepill.js';
import { BOSS_CAST_EXTENT } from '../src/render/bossmechfx.js';
import { makeProjection, rowTransform } from '../src/render/projection.js';
import { OverheadLayout } from '../src/render/overheadlayout.js';
import { drawGatherNotices, gatherText } from '../src/render/gatherNotices.js';
import { MINIMAP_RGB, paintMinimapTerrain, minimapNpcKind } from '../src/render/minimapart.js';
import { TERRAIN } from '../src/data/world.js';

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
function textCtx() {
  const noop = () => {}, grad = { addColorStop: noop };
  const texts = [];
  const ctx = {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, font: '', textAlign: '', textBaseline: '', lineJoin: '',
    measureText: (s) => ({ width: String(s).length * 6 }), createRadialGradient: () => grad, createLinearGradient: () => grad,
    fillText: (s, x, y) => texts.push({ s: String(s), x, y }), texts,
  };
  for (const k of ['save', 'restore', 'translate', 'scale', 'rotate', 'clip', 'setLineDash', 'transform', 'beginPath', 'closePath', 'drawImage',
    'strokeText', 'clearRect', 'setTransform', 'moveTo', 'lineTo', 'arc', 'ellipse', 'rect', 'roundRect', 'quadraticCurveTo', 'bezierCurveTo',
    'fill', 'stroke', 'fillRect', 'strokeRect']) ctx[k] = noop;
  return ctx;
}
function rendererFor(g) {
  g.camera.resize(800, 600);
  g.camera.follow(g.player.x * 32 + 16, g.player.y * 32 + 16);
  const ctx = textCtx();
  return { r: new Renderer(g, {}, ctx), ctx, ox: g.camera.originX, oy: g.camera.originY };
}

// ---------------- Name pills ----------------
test('name pills are cached by words, style and scale, and the cache stays bounded', () => {
  const ctx = textCtx();
  const a = namePill(ctx, 'Guide', 'town', 2);
  assert.equal(namePill(ctx, 'Guide', 'town', 2), a, 'the same pill comes back from the cache');
  assert.notEqual(namePill(ctx, 'Guide', 'townFocus', 2), a, 'another style is another pill');
  assert.notEqual(namePill(ctx, 'Guide', 'town', 3), a, 'and another scale too');
  assert.ok(a.w > 6 * 'Guide'.length, 'the card is wider than its words');
  clearNamePillCache();
  assert.notEqual(namePill(ctx, 'Guide', 'town', 2), a, 'a font refresh rebuilds cached labels');
  for (let i = 0; i < PILL_CAP * 2; i++) namePill(ctx, `Villager ${i}`, 'town', 1);
  assert.ok(pillCacheSize() <= PILL_CAP, `at most ${PILL_CAP} kept: ${pillCacheSize()}`);
  for (const k of ['town', 'townFocus', 'own', 'tagStrong', 'tagWeak', 'tagEven']) assert.ok(PILL_STYLES[k], k);
  // A slow zoom repaints a pill only at half steps.
  assert.equal(pillRes({ dpr: 2, zoom: 1.04 }), 2.5);
  assert.equal(pillRes({ dpr: 2, zoom: 1.2 }), 2.5);
  assert.equal(pillRes({ dpr: 1, zoom: 1 }), 1);
  assert.equal(pillRes({ dpr: 3, zoom: 2 }), 4, 'capped');
});

test('painted worksite labels keep their compact bounds when a player focuses them', () => {
  const ctx = textCtx();
  ctx.measureText = () => ({ width: 30.25 });
  for (const type of ['tree', 'rock', 'fishing']) {
    const word = `Busy ${type}`;
    const rest = namePill(ctx, word, type), focus = namePill(ctx, word, `${type}Focus`);
    assert.equal(rest.w, 38.25);
    assert.equal(rest.h, 13);
    assert.equal(focus.w, rest.w);
    assert.equal(focus.h, rest.h);
    assert.notEqual(focus.st.rim, rest.st.rim, 'the active worksite has a distinct edge');
    drawPill(ctx, focus, 100, 200);
    assert.deepEqual(ctx.texts.at(-1), { s: word, x: 100, y: 203.5 });
  }
});

test('world lettering stays readable at both ends of each painted face', () => {
  const lum = (hex) => hex.slice(1).match(/../g).reduce((sum, pair, i) => {
    const channel = parseInt(pair, 16) / 255;
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][i];
  }, 0);
  for (const [role, { text, fill, shade }] of Object.entries(PILL_STYLES)) {
    for (const background of [fill, shade ?? fill]) {
      const a = lum(text), b = lum(background);
      assert.ok((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) >= 4.5, `${role} text`);
    }
  }
});

test('a boss cast stays clear of target pills in flat and depth views', () => {
  const g = newGame();
  const boss = new NPC('goblin_warchief', g.player.x + 2, g.player.y, 0, {});
  boss.mech = { type: 'cast', start: 0, dur: 1000, md: { name: 'A long interruptible cast' } };
  g.nearbyNpcs = () => [boss];
  g.player.target = boss;
  const { r, ctx } = rendererFor(g);
  const pos = boss.renderCenter();
  const { above, below } = BOSS_CAST_EXTENT;
  for (const pj of [null, makeProjection(1.6, 390, 700)]) {
    r._pj = pj;
    r._vw = pj?.fw || 390; r._vh = pj?.fh || 700;
    for (const y of [24, 300]) {
      ctx.texts.length = 0;
      r._drawOverheads(pos.x - r._vw / 2, pos.y - y, []);
      const label = ctx.texts.find((t) => t.s === boss.mech.md.name);
      assert.ok(label, 'the cast cue is drawn');
      const cy = label.y + 3;
      assert.equal(cy > y, y === 24, 'the cue moves below the boss only near the top');
      const row = pj ? rowTransform(pj, y + 12) : { a: 1, d: 1, e: 0, f: 0 };
      const cueX = label.x * row.a + row.e, cueY = (cy + (below - above) / 2) * row.d + row.f;
      const placed = r._overhead.boxes.slice(0, r._overhead.count);
      const cue = placed.find((box) => Math.abs(box.x - cueX) < 1e-6 && Math.abs(box.y - cueY) < 1e-6);
      assert.ok(cue, 'the cue reserves its projected bounds');
      for (const pill of placed) {
        if (pill === cue) continue;
        assert.ok(Math.abs(pill.y - cue.y) >= pill.hh + cue.hh || Math.abs(pill.x - cue.x) >= pill.hw + cue.hw,
          'the whole cast cue has room beside each label');
      }
      assert.ok((cy - above) * row.d + row.f >= 0);
      assert.ok((cy + below) * row.d + row.f <= 700);
    }
  }
});

test('overhead collision compares projected rows and live HUD bounds at the current zoom', () => {
  const projection = makeProjection(2, 390, 664), layout = new OverheadLayout();
  const blockers = [{ left: 200, right: 310, top: 100, bottom: 164 }];
  layout.begin(projection, 390, 664, 1.25, blockers);
  const y = projection.fcy - 140, x = projection.fcx;
  layout.at(y);
  layout.reserve(x, y - 40, 40, 8);
  const [first] = layout.boxes;
  const near = layout.at(projection.fcy + 120);
  const matchingRow = (first.y - near.f) / near.d;
  assert.ok(Math.abs(matchingRow - (y - 40)) > 16, 'the flat positions do not collide');
  assert.ok(layout.blocked(x, matchingRow, 40, 8), 'the drawn rectangles collide');
  const hudX = (255 / layout.zoom - near.e) / near.a;
  const hudY = (132 / layout.zoom - near.f) / near.d;
  assert.ok(layout.blocked(hudX, hudY, 3, 3), 'the label overlaps the measured HUD at this zoom');
  layout.begin(null, 390, 664, 1, []);
  assert.ok(!layout.blocked(x, matchingRow, 40, 8), 'old reservations and blockers are gone on the next frame');
});

test('a quest giver keeps her name while chatter and resource labels yield to her and the HUD', () => {
  const g = newGame(), p = g.player;
  const giver = new NPC('guide', p.x + 2, p.y, 0, {});
  const neighbour = new NPC('banker', giver.x, giver.y, 0, {});
  neighbour.chatTimer = 4; neighbour.chatText = 'Ambient chatter';
  g.quests.test_quest = { state: 'active' };
  g.questGuide = () => ({ kind: 'npc', npcId: giver.npcId });
  g.worldLabels = 'all';
  g.nearbyNpcs = () => [neighbour, giver];
  const { r, ctx, ox, oy } = rendererFor(g);
  r._drawOverheads(ox, oy, []);
  const name = ctx.texts.find((t) => t.s === giver.name);
  assert.ok(name, 'the quest giver has a name');
  const c = giver.renderCenter(), sc = giver.def.scale || 1;
  const overlapY = c.y - oy - 20 * sc - 8 - 18.5;
  // Cover the speech line as well. The ordinary name still has room to move.
  g.overheadHud = [{ left: name.x - 70, right: name.x + 70, top: overlapY - 8, bottom: overlapY + 8 }];
  const objectAt = (label, x, y) => ({ x: (ox + x - 16) / 32, y: (oy + y + 33.5 - 16) / 32, def: { type: 'tree', label } });
  ctx.texts.length = 0;
  r._drawOverheads(ox, oy, [objectAt('Crowded tree', name.x, name.y - 0.5), objectAt('Open tree', 180, 400)]);
  const labels = ctx.texts.map((t) => t.s);
  assert.ok(labels.includes(giver.name));
  assert.ok(labels.includes('Open tree'));
  assert.ok(!labels.includes('Crowded tree'));
  assert.ok(!labels.includes(neighbour.chatText));
});

// ---------------- Hit numbers ----------------
test('hit numbers draw before the target tag so it stays readable', () => {
  const g = newGame();
  g.worldLabels = 'all';
  const p = g.player;
  const foe = new NPC('goblin', p.x + 2, p.y, 0, {});
  foe.champion = true; foe.hp = foe.maxHp = 1e6;
  g.npcs.push(foe);
  g._near = null; g._around = null;
  p.target = foe;
  const { r, ctx, ox, oy } = rendererFor(g);
  g.addHitsplat(foe, 123, { noMerge: true });
  r._drawOverheads(ox, oy, []);
  const num = ctx.texts.findIndex((t) => t.s === '123');
  const tag = ctx.texts.findIndex((t) => t.s === targetTag(g, foe));
  assert.ok(num >= 0 && tag >= 0, 'both drawn');
  assert.ok(num < tag, 'the number first, the tag over it');
});

test('hit numbers keep to either side of the middle column over a head', () => {
  for (const fan of [-1.6, -0.8, 0, 0.8, 1.6]) for (const row of [0, 1]) {
    const s = splatSide({ fan, row });
    assert.ok(Math.abs(s) >= SPLAT_SIDE, `fan ${fan} row ${row}: ${s}`);
    if (fan) assert.equal(Math.sign(s), Math.sign(fan), 'the same side it hops to');
  }
  assert.notEqual(splatSide({ fan: 0, row: 0 }), splatSide({ fan: 0, row: 1 }), 'the middle slot alternates sides by row');
});

test('a foe shows at most three numbers at once; further plain hits add into the newest', () => {
  const g = newGame();
  const foe = new NPC('goblin', g.player.x + 2, g.player.y, 0, {});
  foe.hp = foe.maxHp = 1e6;
  g.npcs.push(foe);
  g.effects = [];
  const live = () => g.effects.filter((e) => e.type === 'hitsplat' && e.entity === foe && e.life > 120);
  let dealt = 0;
  for (let i = 0; i < 12; i++) {
    for (const e of live()) e.life -= 250;   // apart in time: past the quick-merge window
    const d = 200 + i;
    dealt += d;
    g.addHitsplat(foe, d);
  }
  assert.ok(live().length <= 3, `${live().length} numbers`);
  const shown = g.effects.filter((e) => e.type === 'hitsplat' && e.entity === foe).reduce((s, e) => s + e.dmg, 0);
  assert.equal(shown, dealt, 'no damage goes missing from the numbers');
  // Words and crits still show on their own.
  g.addHitsplat(foe, 0, { text: 'Dodged!' });
  g.addHitsplat(foe, 50, { critX: 2 });
  assert.ok(g.effects.some((e) => e.text === 'Dodged!'));
  assert.ok(g.effects.some((e) => e.entity === foe && e.critX === 2 && e.dmg === 50));
});

test('air, a missing tool and a streak share one card away from the diver; hauls and levels stay off it', () => {
  // Since #1086 only short status cues sit beside the player: item
  // quantities go to the Log and levels are not listed on the card.
  const g = newGame(), p = g.player;
  const { r, ctx, ox, oy } = rendererFor(g);
  const c = p.renderCenter();
  r._divePose = { x: c.x + 32, y: c.y };
  p.action = { type: 'dive', obj: { x: p.x + 1, y: p.y, def: { type: 'dive' } }, maxBreath: 8, breath: 0, surface: 2 };
  p.hp = Math.max(1, g.maxHp() - 1);
  g.effects.length = 0;
  g.worldLabels = 'smart';
  const ribbons = [];
  g.cfx.levelPop = (x, y, label) => ribbons.push(label);
  g.tickCount++;
  g.bus.emit('levelup', { skill: 'diving', level: 17 });
  g.bus.emit('levelup', { skill: 'diving', level: 18 });
  assert.deepEqual(ribbons, [null], 'stars and confetti without a second level label');
  for (const text of ['Streak 4!', 'Need a hunting snare', 'Up for air', 'Streak 5!']) {
    g.addHitsplat(p, 0, { text });
  }
  const notices = g.effects.filter((e) => e.gatherNotice);
  assert.equal(notices.length, 3, 'one row per kind; a new streak replaces the old one');
  assert.ok(notices.every((e) => e.life > 120), 'the three-hit limit leaves notices intact');
  r._drawOverheads(ox, oy, [], true, null, [], []);
  const labels = ['Up for air', 'Need a hunting snare', 'Streak 5!'];
  const rows = ctx.texts.filter((t) => labels.includes(t.s));
  assert.deepEqual(rows.map((t) => t.s), labels);
  assert.ok(rows.every((t, i) => !i || t.y - rows[i - 1].y >= 14));
  const boxes = r._overhead.boxes.slice(0, r._overhead.count);
  const card = boxes.pop();
  assert.ok(Math.abs(card.x - (r._divePose.x - ox)) > card.hw + 30);
  for (const box of boxes) {
    assert.ok(Math.abs(card.x - box.x) >= card.hw + box.hw || Math.abs(card.y - box.y) >= card.hh + box.hh);
  }
  g.addHitsplat(p, 0, { text: '+140 Oyster' });
  assert.equal(g.effects.at(-1).gatherNotice, undefined, 'a haul is not a card row');
  g.addHitsplat(p, 0, { text: 'Dodged!' });
  assert.equal(g.effects.at(-1).gatherNotice, undefined);
  g.addHitsplat(p, 2);
  assert.ok(g.effects.some((e) => e.dmg === 2 && !e.gatherNotice));
  assert.ok(notices.every((e) => e.life > 120));
  p.clearAction();
  g.tickCount++;
  g.bus.emit('levelup', { skill: 'attack', level: 2 });
  assert.equal(ribbons.at(-1), 'Attack 2!');
});

test('the projected gathering card avoids the HUD, keeps overflow bounded and yields when there is no space', () => {
  const ctx = textCtx(), layout = new OverheadLayout(), pj = makeProjection(2, 390, 664);
  const g = { effects: [], player: {}, tickCount: 0 };
  // gatherText keeps one row per kind of cue (#1086); hauls are not cues.
  assert.equal(gatherText(g, '+1 Ore'), false);
  for (const text of ['Up for air', 'Need a hunting snare', 'Streak 3!']) assert.ok(gatherText(g, text));
  assert.equal(g.effects.length, 3);
  // More rows than the card holds (built directly) still end in one overflow line.
  const kinds = ['air', 'tool', 'streak'];
  for (let i = 4; i <= 9; i++) g.effects.push({ type: 'hitsplat', gatherNotice: kinds[i % 3], text: 'Cue ' + i, life: 2100 });
  const hud = [{ left: 195, top: 0, right: 390, bottom: 664 }];
  layout.begin(pj, 390, 664, 1, hud);
  layout.at(pj.fcy);
  const spot = drawGatherNotices(ctx, layout, pj.fcx, pj.fcy, g.effects, true);
  assert.ok(spot && layout.boxes[0].x + layout.boxes[0].hw <= 195);
  assert.equal(ctx.texts.length, 3);
  assert.equal(ctx.texts.at(-1).s, '7 more · Log');
  assert.ok(layout.blocked(spot.x, spot.y, 2, 2), 'later resource labels see the reservation');
  hud[0].left = 0;
  layout.begin(pj, 390, 664, 1, hud);
  layout.at(pj.fcy);
  assert.equal(drawGatherNotices(ctx, layout, pj.fcx, pj.fcy, g.effects, true), null);
  assert.equal(ctx.texts.length, 3);
});

// ---------------- Minimap ----------------
test('the minimap paints every ground kind in its painted colour, with soft edges', () => {
  for (const t of Object.values(TERRAIN)) assert.ok(Array.isArray(MINIMAP_RGB[t]), `terrain ${t} has a colour`);
  const tiles = [[TERRAIN.GRASS, TERRAIN.GRASS], [TERRAIN.GRASS, TERRAIN.WATER]];
  const world = { width: 2, height: 2, terrainAt: (x, y) => tiles[y][x] };
  const d = new Uint8ClampedArray(2 * 2 * 4);
  paintMinimapTerrain(world, d);
  assert.deepEqual([...d.slice(0, 3)], MINIMAP_RGB[TERRAIN.GRASS], 'plain grass');
  const water = d.slice(12, 15), want = MINIMAP_RGB[TERRAIN.WATER];
  assert.ok(water[2] < want[2] && water[2] > want[2] * 0.7, 'water meeting grass is shaded a little');
  assert.ok(MINIMAP_RGB[TERRAIN.STONE][0] > 200, 'town paving is light, not the old grey');
});

test('minimap dots: foes, everyone else, and quest people as markers', () => {
  const g = newGame();
  const foe = g.npcs.find((n) => n.alive && n.attackable);
  const folk = g.npcs.filter((n) => n.alive && !n.attackable);
  assert.equal(minimapNpcKind(g, foe), 'foe');
  const kinds = new Set(folk.map((n) => minimapNpcKind(g, n)));
  for (const k of kinds) assert.ok(k === 'friend' || k === 'quest', k);
  assert.ok(kinds.has('friend'));
  // Start a quest whose next step is talking to someone: they show as a marker.
  const guide = g.npcs.find((n) => n.npcId === 'guide');
  if (guide) {
    g._questNpcLabels = { tick: g.tickCount, ids: new Set(['guide']) };
    assert.equal(minimapNpcKind(g, guide), 'quest');
  }
});

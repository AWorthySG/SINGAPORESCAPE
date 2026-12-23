// Headless render smoke test: drives the Renderer and every sprite branch against
// a stub 2D context to catch runtime errors (missing methods, bad colours) without a browser.
import './seed.mjs';   // seeded Math.random: no test fails on an unlucky roll
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { EventBus } from '../src/core/events.js';
import { Game } from '../src/game/game.js';
import { Teleports } from '../src/game/teleports.js';
import { Renderer, routeWarmPoints } from '../src/render/renderer.js';
import { actorPortrait, drawCreature, drawPlayer, drawObjectSprite, drawGroundItem, drawShadow, heroArtSrc } from '../src/render/sprites.js';
import { NPCS } from '../src/data/npcs.js';
import { OBJECTS } from '../src/data/objects.js';
import { classAccent } from '../src/data/classColours.js';
import { abilitiesFor } from '../src/data/abilities.js';
import { CLASSES } from '../src/data/classes.js';
import { spellsFor } from '../src/data/magic.js';
import { magicShot, magicContact } from '../src/data/magicShots.js';
import { arenaFlightProgress, arenaShot, arenaVolley, captureArenaHands } from '../src/render/skills/arenaFx.js';
import { drawFlight } from '../src/render/skills/flight.js';

function makeCtx() {
  const grad = { addColorStop() {} };
  const noop = () => {};
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1,
    font: '', textAlign: '', textBaseline: '', lineCap: '', lineJoin: '',
    save: noop, restore: noop, translate: noop, scale: noop, rotate: noop, clip: noop, setTransform: noop, setLineDash: noop, transform: noop,
    beginPath: noop, closePath: noop, moveTo: noop, lineTo: noop, arc: noop,
    ellipse: noop, rect: noop, roundRect: noop, quadraticCurveTo: noop, bezierCurveTo: noop,
    fill: noop, stroke: noop, fillRect: noop, strokeRect: noop, clearRect: noop,
    fillText: noop, strokeText: noop, drawImage: noop, measureText: () => ({ width: 10 }),
    createRadialGradient: () => grad, createLinearGradient: () => grad,
  };
}

function headlessGame() {
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  const g = new Game();
  g.start();
  g.camera.resize(800, 600);
  g.camera.follow(g.player.x * 32, g.player.y * 32);
  return g;
}

test('terrain pre-bakes the selected MRT stop and the next walking leg before the surrounding ring', () => {
  const path = Array.from({ length: 50 }, (_, i) => ({ x: 25 + i, y: 10 }));
  assert.deepEqual(routeWarmPoints(path), [path[7], path[15], path[23]], 'only the next 24 steps are considered');
  assert.deepEqual(routeWarmPoints(path.slice(0, 3)), [path[2]], 'a short walk still prepares its arrival');
  const world = { width: 256, height: 256, respawnPoint: { x: 144, y: 149 } };
  const game = { player: { alive: true, path }, world, bus: new EventBus(), ui: { modal: {} },
    _nearestFree: (x, y) => ({ x, y }), msg() {} };
  const renderer = new Renderer(game, {}, makeCtx());
  const chunks = new Map(), requests = [];
  renderer.terrainCanvas = { chunks };
  renderer._chunk = (x, y, ahead = false) => {
    requests.push([x, y, ahead]);
    const cv = {};
    chunks.set(`${x},${y}`, cv);
    return cv;
  };

  // The visible chunks are drawn first; the spare time left at the end of
  // the frame then warms the destination or the route (#1090).
  const frame = () => {
    renderer._drawTerrainChunks(0, 0, 800, 600);
    renderer._warmCanvasRoute(800, 600, renderer._warmTravelTile(), Infinity);
  };
  game.bus.emit('warm-mrt', { x: 101, y: 102 });
  frame();
  assert.deepEqual(requests, [[0, 0, false], [3, 3, true]], 'one off-screen chunk, centred on the chosen MRT stop');

  requests.length = 0;
  game.ui.modal = null;
  assert.equal(renderer._warmTravelTile(), null, 'closing the MRT menu clears its warm destination');
  frame();
  assert.deepEqual(requests, [[0, 0, false], [1, 0, true]], 'the next chunk on the route takes priority');

  game.teleports = new Teleports(game);
  assert.ok(game.teleports.start('town'));
  assert.deepEqual(renderer._warmTravelTile(), world.respawnPoint, 'a cast prepares its landing before the player moves');
  game.teleports.interrupt();
  assert.equal(renderer._warmTravelTile(), null, 'a cancelled cast drops the warm destination');
});

test('renderer.render runs without throwing (with combat/effects state)', () => {
  const game = headlessGame();
  const ctx = makeCtx();
  const renderer = new Renderer(game, {}, ctx);

  // Exercise effect + combat overlays and the movement marker.
  const npc = game.npcs.find((n) => n.attackable);
  npc.combatLatch = 10; npc.hp = Math.ceil(npc.maxHp / 2);
  game.player.target = npc;
  game.player.path = [{ x: game.player.x + 2, y: game.player.y }];
  game.addHitsplat(game.player, 4);       // sets player.hurt -> entity + screen flash branches
  game.addHitsplat(npc, 0);               // miss/block splat
  game.addHitsplat(npc, 9, { crit: true }); // gold max-hit splat
  game._swingToward(game.player, npc); // lunge offset branch
  npc.swing = 120; npc.lungeDX = 1;
  // Particles (sparks/sparkles/poofs) exercise the additive-blend draw path.
  game.spawnHitSparks(npc, '#fff2b0');
  game.spawnSparkle(game.player, '#ffe24a', 8);
  game.spawnPoof(game.player.x * 32, game.player.y * 32, '#caa15a');
  // A worn shield should flow from Equipment through the renderer to drawPlayer.
  game.equipment.set('shield', 'wooden_shield');
  assert.ok(game.equipment.get('shield'), 'shield equipped');
  // A running Faith Burst should flow through to the player's golden halo too.
  game.activePrayers.add('thick_skin');
  game.burstWard = 3;

  assert.doesNotThrow(() => { renderer.render(0); renderer.render(1234.5); });
});

test('renderer draws game-feel effects: dying NPC, screen shake and slash arcs', () => {
  const game = headlessGame();
  const renderer = new Renderer(game, {}, makeCtx());
  const npc = game.npcs.find((n) => n.attackable);
  npc.die();
  assert.ok(npc.deathT > 0, 'death animation timer armed');
  game.addShake(4, 260);
  assert.ok(game.shakeT > 0, 'screen shake armed');
  game._slash(game.player, '#ffd24a');
  assert.ok(game.effects.some((e) => e.type === 'slash'), 'slash effect queued');
  assert.doesNotThrow(() => { renderer.render(100); renderer.render(400); });
  // shake decays out through the frame update
  for (let i = 0; i < 30; i++) game.update(16);
  assert.equal(game.shakeT, 0, 'shake decays to zero');
  assert.equal(npc.deathT, 0, 'death animation finishes');
});

test('renderer draws the day/night wash and lit light-sources across the cycle', async () => {
  const { DAY_CYCLE_MS } = await import('../src/config.js');
  const game = headlessGame();
  const renderer = new Renderer(game, {}, makeCtx());
  // A lamp/fire/furnace/range should pick up the extra night-time glow bloom
  // without throwing, at both full daylight and deep night.
  assert.ok(game.world.objects.some((o) => o.def.type === 'fire' || o.def.type === 'furnace'), 'a light-source object exists in the world');
  for (const frac of [0, 0.25, 0.5, 0.75, 0.99]) {
    game.playMs = frac * DAY_CYCLE_MS;
    assert.doesNotThrow(() => renderer.render(frac * 1000), `renders cleanly at phase ${frac}`);
  }
});

test('ranged arrows and magic bolts render as distinct projectiles', () => {
  const game = headlessGame();
  const renderer = new Renderer(game, {}, makeCtx());
  const npc = game.npcs.find((n) => n.attackable);
  game.effects.push({ type: 'projectile', kind: 'arrow', x: game.player.x * 32, y: game.player.y * 32 - 8, ex: npc.x * 32, ey: npc.y * 32 - 8, color: '#d9c45a', life: 120, maxLife: 240 });
  game.effects.push({ type: 'swipe', entity: npc, mega: true, ang: 0, life: 300, maxLife: 520 });
  game.addHitsplat(npc, 42, { critX: 2 }); game.addHitsplat(npc, 99, { critX: 4 }); game.addHitsplat(npc, 7, {});
  game.effects.push({ type: 'projectile', kind: 'bullet', x: game.player.x * 32, y: game.player.y * 32 - 8, ex: npc.x * 32, ey: npc.y * 32 - 8, color: '#ffe28a', life: 120, maxLife: 240 });
  game.effects.push({ type: 'projectile', kind: 'shuriken', x: game.player.x * 32, y: game.player.y * 32 - 8, ex: npc.x * 32, ey: npc.y * 32 - 8, color: '#cfd8e6', life: 120, maxLife: 240 });
  game.effects.push({ type: 'projectile', kind: 'bolt', x: game.player.x * 32, y: game.player.y * 32 - 8, ex: npc.x * 32, ey: npc.y * 32 - 8, color: '#7fe0ee', life: 120, maxLife: 240 });
  assert.doesNotThrow(() => { renderer.render(200); renderer.render(600); });
});

test('Arena spell releases keep the selected element, early contacts and tool landings', () => {
  for (const [cls, weapon, ability, element, fraction] of [
    ['priest', 'orb', 'judgement', 'judgement', .65],
    ['priest', 'censer', 'holy_light', 'radiance', .3],
    ['sorcerer', 'wand', 'chaos_storm', 'chaos', 1],
    ['tuition_teacher', 'workbook', 'pop_quiz', 'english', 1],
  ]) {
    const volley = arenaVolley(cls, weapon, ability);
    const frame = { attackSerial: 2, hits: [.55], u: .4 };
    captureArenaHands(volley, frame, 40);
    assert.equal(volley.releases.length, 0);
    frame.u = .6;
    const launch = captureArenaHands(volley, frame, 60);
    assert.equal(launch.shotHands.main.want, frame.attackSerial);
    const shot = arenaShot(weapon, volley.kind, 35, 40, 130, 45, 1, 0, ability, null, volley.releases[0]);
    assert.equal(shot.el, element);
    assert.equal(shot.hitAt, fraction * (shot.maxLife - shot.contact));
    if (weapon === 'workbook') {
      assert.equal(shot.kind, 'quiz_paper');
      assert.ok(shot.contact > 0);
      assert.equal(arenaFlightProgress(shot, shot.hitAt + 1), 1);
    }
  }
  const ring = spellsFor('priest').find(s => s.element === 'sanctuary');
  assert.equal(arenaVolley('priest', 'orb', 'judgement', ring).magic.el, 'sanctuary');
});

test('every magic spellbook paints active casts in the shared flight renderer, even when scrubbing with low effects', () => {
  const forms = { kopitiam_barista: 'kopi', bubble_tea_barista: 'pearls', wedding_emcee: 'voice', karaoke_host: 'note' };
  for (const { id, style, weapon } of CLASSES) {
    if (style !== 'magic') continue;
    const basic = abilitiesFor(style, id).find(skill => skill.key === 'Z');
    for (const spell of spellsFor(id)) {
      const art = magicShot(weapon, spell, basic.id);
      if (forms[id]) {
        assert.equal(art.form, forms[id]);
        assert.equal(art.color, spell.tint);
      }
      const shot = { ...art, jobClass: id, type: 'projectile', x: 30, y: 48, ex: 170, ey: 43,
        maxLife: 560, contact: magicContact(art.kind) };
      for (const t of [.72, .25]) {
        const ctx = makeCtx(), label = `${id} ${spell.id} at ${t}`;
        let painted = 0;
        ctx.fill = ctx.stroke = ctx.fillRect = ctx.drawImage = () => { if (ctx.globalAlpha > 0) painted++; };
        ctx.translate = ctx.arc = ctx.ellipse = ctx.moveTo = ctx.lineTo = (x, y) => {
          assert.ok(Number.isFinite(x) && Number.isFinite(y), label);
        };
        drawFlight(ctx, shot, t, { calm: t < .5, detail: t >= .5 });
        assert.ok(painted > 0, label);
        assert.equal(shot.life, undefined, 'a preview frame does not start a live animation clock');
      }
    }
  }
});

test('player combat accents preserve ammo, element, and crit paint', () => {
  const paints = [];
  const ctx = makeCtx();
  ctx.fill = () => paints.push(ctx.fillStyle);
  ctx.stroke = () => paints.push(ctx.strokeStyle);
  const renderer = Object.create(Renderer.prototype);
  const game = { jobClass: 'archer', effects: [] };
  Object.assign(renderer, { ctx, game });
  const timing = { life: 120, maxLife: 240 };
  const shot = { ...timing, type: 'projectile', x: 0, y: 0, ex: 100, ey: 10 };
  const sample = (effect, options = {}) => {
    paints.length = 0;
    Object.assign(game, { lowFx: false, fxTrim: false, effects: [effect] }, options);
    renderer._drawProjectiles(0, 0);
    return paints;
  };
  for (const [effect, semantic] of [
    [{ ...shot, kind: 'arrow', ammo: 'rune_arrow', jobClass: 'archer' }, '#4ec3e0'],
    [{ ...shot, kind: 'bullet', gun: 'rifle', crit: true, jobClass: 'sniper' }, '#ffe28a'],
    [{ ...shot, kind: 'bolt', el: 'water', color: '#7fe0ee', jobClass: 'wizard' }, '#7fe0ee'],
    [{ ...shot, kind: 'bolt', el: 'bloodprice', color: '#c8142e', jobClass: 'zealot' }, '#c8142e'],
    [{ ...timing, type: 'slash', x: 40, y: 26, ang: 0, dir: 1, color: '#ffd24a', jobClass: 'swordsman' }, '#ffd24a'],
    [{ ...shot, type: 'lash', color: '#ffb4de', jobClass: 'dancer' }, '#ffb4de'],
  ]) {
    const accent = classAccent(effect.jobClass).colour;
    const normal = sample(effect);
    assert.ok(normal.includes(accent) && normal.includes(semantic), effect.jobClass);
    const low = sample(effect, { lowFx: true });
    assert.ok(!low.includes(accent) && low.includes(semantic), `${effect.jobClass} on low graphics`);
    const trimmed = sample(effect, { fxTrim: true });
    assert.ok(!trimmed.includes(accent) && trimmed.includes(semantic), `${effect.jobClass} on trimmed graphics`);
  }
  const enemy = sample({ ...timing, type: 'slash', x: 20, y: 10, ang: 0, dir: 1, color: '#ff6a5a' });
  assert.deepEqual(enemy, ['#ff6a5a', '#ff6a5a']);
  paints.length = 0;
  renderer._castRing(20, 10, 0.45);
  assert.ok(paints.includes(classAccent(game.jobClass).colour));
  assert.ok(paints.includes('#B98AE8'), 'the cast ring keeps its rune colour');
});

test('renderer builds and uses a cached terrain canvas when a DOM exists', () => {
  const prevDoc = globalThis.document;
  globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => makeCtx() }) };
  try {
    const game = headlessGame();
    const renderer = new Renderer(game, {}, makeCtx());
    assert.ok(renderer.terrainCanvas, 'terrain cache was built');
    assert.doesNotThrow(() => { renderer.render(0); renderer.render(900); });
  } finally {
    if (prevDoc === undefined) delete globalThis.document; else globalThis.document = prevDoc;
  }
});

test('every creature sprite draws (both facings, moving + idle)', () => {
  const ctx = makeCtx();
  assert.doesNotThrow(() => {
    for (const id of Object.keys(NPCS)) {
      const d = NPCS[id];
      drawShadow(ctx, 100, 100);
      drawCreature(ctx, id, 100, 100, { time: 500, facing: { dx: -1, dy: 0 }, moving: true, sprite: d.sprite, color: d.color, scale: d.scale, boss: d.boss });
      drawCreature(ctx, id, 100, 100, { time: 0, facing: { dx: 1, dy: 0 }, moving: false, sprite: d.sprite, color: d.color, scale: d.scale, boss: d.boss });
    }
    drawCreature(ctx, 'unknown_id', 100, 100, {}); // townsfolk fallback path
  });
});

test('every object sprite draws (incl. depleted variants)', () => {
  const ctx = makeCtx();
  assert.doesNotThrow(() => {
    for (const objId of Object.keys(OBJECTS)) {
      const def = OBJECTS[objId];
      drawObjectSprite(ctx, { objId, def, depleted: false }, 120, 120, 700);
      if (def.type === 'tree' || def.type === 'rock') {
        drawObjectSprite(ctx, { objId, def, depleted: true }, 120, 120, 700);
      }
    }
  });
});

test('player and ground-item sprites draw in all states', () => {
  const ctx = makeCtx();
  assert.doesNotThrow(() => {
    drawPlayer(ctx, 80, 80, { time: 0, facing: { dx: 1, dy: 0 }, moving: false, hasBody: false, hasWeapon: false });
    drawPlayer(ctx, 80, 80, { time: 300, facing: { dx: -1, dy: 0 }, moving: true, hasBody: true, hasWeapon: true });
    // A shield on the off-hand is drawn independently of body/weapon/facing.
    drawPlayer(ctx, 80, 80, { time: 300, facing: { dx: 1, dy: 0 }, moving: false, hasShield: true });
    drawPlayer(ctx, 80, 80, { time: 300, facing: { dx: -1, dy: 0 }, moving: true, hasBody: true, hasWeapon: true, hasShield: true });
    // A golden prayer halo, with and without other gear.
    drawPlayer(ctx, 80, 80, { time: 150, facing: { dx: 1, dy: 0 }, moving: false, prayerActive: true });
    drawPlayer(ctx, 80, 80, { time: 450, facing: { dx: -1, dy: 0 }, moving: true, hasBody: true, hasWeapon: true, hasShield: true, prayerActive: true });
    drawGroundItem(ctx, 'logs', 80, 80);   // id-keyed icon (headless: rasteriser returns null -> fallback)
    drawGroundItem(ctx, 'unknown_item', 80, 80);
  });
});

test('painted creature archetypes stay in lock-step with assets/creatures/', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { creaturePngs } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const dir = fileURLToPath(new URL('../assets/creatures/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.png')).map((f) => f.slice(0, -4)));
  const declared = creaturePngs();
  assert.deepEqual([...declared].filter((s) => !onDisk.has(s)), [], 'declared archetype has no file');
  assert.deepEqual([...onDisk].filter((s) => !declared.has(s)), [], 'archetype file not declared');
  // Every painted archetype must be a real sprite used by at least one monster.
  const used = new Set(Object.values(NPCS).map((d) => d.sprite).filter(Boolean));
  assert.deepEqual([...declared].filter((s) => !used.has(s)), [], 'painted archetype unused by any monster');
});

test('species art stays in lock-step with assets/creatures/species/ and names real species', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { speciesArt } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const dir = fileURLToPath(new URL('../assets/creatures/species/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const declared = speciesArt();
  assert.deepEqual([...declared].filter((s) => !onDisk.has(s)), [], 'declared species has no file');
  assert.deepEqual([...onDisk].filter((s) => !declared.has(s)), [], 'species file not declared');
  // (A variant's own painting goes by its art family, def.artFamily: the Dusktail Civet's.)
  const families = new Set(Object.values(NPCS).flatMap((d) => [d.family, d.artFamily]).filter(Boolean));
  assert.deepEqual([...declared].filter((s) => !families.has(s)), [], 'species art for a family no monster has');
});

test('prayer and spell icons exist for every prayer and spell', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { PRAYERS } = await import('../src/data/prayers.js');
  const { SPELLS } = await import('../src/data/magic.js');
  const onDisk = new Set(readdirSync(fileURLToPath(new URL('../assets/icons/', import.meta.url))));
  // Every blessing has its own icon (none borrow another's with `art` any more).
  for (const p of PRAYERS) assert.ok(!p.art && !p.tint && onDisk.has(`prayer-${p.id}.webp`), `prayer-${p.id}.webp`);
  // A spell still waiting on its painted icon (the Priest's and the Zealot's own)
  // has a vector in SPELL_SVG until the file arrives; never both, never neither.
  const { SPELL_SVG } = await import('../src/render/icons.js');
  for (const s of SPELLS) assert.ok(onDisk.has(`spell-${s.id}.webp`) !== !!SPELL_SVG[s.id], `spell-${s.id}.webp or a vector, not both`);
  for (const id of Object.keys(SPELL_SVG)) assert.ok(SPELLS.some((s) => s.id === id), `${id} is a spell`);
});

test('boss art stays in lock-step with assets/creatures/bosses/ and names real bosses', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { bossArt } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const dir = fileURLToPath(new URL('../assets/creatures/bosses/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const declared = bossArt();
  assert.deepEqual([...declared].filter((s) => !onDisk.has(s)), [], 'declared boss art has no file');
  assert.deepEqual([...onDisk].filter((s) => !declared.has(s)), [], 'boss art file not declared');
  assert.deepEqual([...declared].filter((s) => !NPCS[s]?.boss), [], 'boss art for an unknown boss');
});

test('the starter bosses and first wildlife batch ship their native lossless paintings', async () => {
  const { readFileSync } = await import('node:fs');
  const { getNpc, STARTER_BOSS_IDS } = await import('../src/data/npcs.js');
  const { WILDLIFE, WILDLIFE_BOSSES } = await import('../src/data/wildlife.js');
  const { portraitFor } = await import('../src/render/sprites.js');
  const bosses = [...STARTER_BOSS_IDS, ...WILDLIFE_BOSSES.filter((entry) => !entry.hunt).map(({ id }) => id)];
  const species = WILDLIFE.filter((entry) => !entry.hunt).map(({ family }) => family);
  const nativeSide = {
    jago_rooster_king: 521, datin_berang: 513, sergeant_ketam: 444, kenyalang_ubin: 516,
    biawak_besar: 428, gagak_hawker_boss: 403, bellroot_warden: 496, monsoon_weaver: 457,
    porcelain_tide_queen: 497, banded_palm_civet: 419, copperback_horseshoe: 390,
    mangrove_fiddler_shrimp: 395, mosaic_shield_bug: 406, rainwindow_spirit: 411, scarlet_darter: 409,
  };
  for (const [group, ids] of [['bosses', bosses], ['species', species]]) for (const id of ids) {
    const path = `assets/creatures/${group}/${id}.webp`;
    assert.equal(portraitFor(id, getNpc(id)).src, `${path}?v=10`, `${id} refreshes the cached portrait`);
    const file = new URL(`../${path}`, import.meta.url);
    const art = readFileSync(file);
    assert.equal(art.toString('ascii', 12, 16), 'VP8L', `${id} uses lossless WebP`);
    assert.deepEqual(webpSize(art), [nativeSide[id], nativeSide[id]], `${id} retains its native canvas`);
  }
});

test('townsfolk art stays in lock-step with assets/creatures/townsfolk/ and names real NPCs', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { townArt } = await import('../src/render/sprites.js');
  const { getNpc } = await import('../src/data/npcs.js');
  const dir = fileURLToPath(new URL('../assets/creatures/townsfolk/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const declared = townArt();
  assert.deepEqual([...declared].filter((s) => !onDisk.has(s)), [], 'declared townsfolk art has no file');
  assert.deepEqual([...onDisk].filter((s) => !declared.has(s)), [], 'townsfolk art file not declared');
  const { RESIDENTS } = await import('../src/data/consequences.js');   // the living world's residents are drawn by their own id
  for (const id of declared) {
    if (id === 'event_merchant' || id === 'story_messenger') continue;   // the lost merchant and the story's messenger, drawn by artId (worldevents.js, story.js)
    assert.ok(RESIDENTS[id] || (getNpc(id) && !getNpc(id).attackable), `${id} is a real townsfolk NPC`);
  }
});

test('the plaza paving mixes in its variants by 4 x 4 block, the same every bake', async () => {
  const { TERRAIN } = await import('../src/data/world.js');
  const { groundTextures } = await import('../src/render/renderer.js');
  assert.ok(['stone', 'stone-2', 'stone-3'].every((n) => groundTextures().has(n)));
  // Stand-in textures, so _groundTile runs headless; record which one each tile draws.
  const plain = { id: 'stone' }, v2 = { id: 'stone-2' }, v3 = { id: 'stone-3' };
  const fake = { groundTex: { ready: true, [TERRAIN.STONE]: plain, variants: { [TERRAIN.STONE]: [[v2, 0.2], [v3, 0.2]] } } };
  const pick = (x, y) => { let id; Renderer.prototype._groundTile.call(fake, { drawImage: (img) => { id = img.id; } }, TERRAIN.STONE, x, y, 0, 0); return id; };
  const n = { stone: 0, 'stone-2': 0, 'stone-3': 0 };
  for (let by = 0; by < 30; by++) for (let bx = 0; bx < 30; bx++) {
    const id = pick(bx * 4, by * 4);
    n[id]++;
    assert.equal(pick(bx * 4 + 3, by * 4 + 2), id, 'one texture across the block');
    assert.equal(pick(bx * 4, by * 4), id, 'the same every time');
  }
  assert.ok(n.stone > 900 * 0.5 && n['stone-2'] > 900 * 0.1 && n['stone-3'] > 900 * 0.1, JSON.stringify(n));
});

test('world art stays in lock-step with assets/world/ and names real objects', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { CROP_BY_ID } = await import('../src/data/trades.js');
  const { worldArt } = await import('../src/render/sprites.js');
  const { groundTextures } = await import('../src/render/renderer.js');
  const { groundDetailArt } = await import('../src/render/terrainfx.js');
  const { festArt } = await import('../src/render/festivalart.js');   // festival pictures, not objects (FEST_ART)
  const { boardwalkArt } = await import('../src/render/boardwalk.js');
  const { LEGACY_STATION_ART, MRT_STATION_ART, RAIL_STATIONS } = await import('../src/data/transport.js');
  const stationArt = new Set([...Object.values(LEGACY_STATION_ART), ...Object.values(MRT_STATION_ART)]);
  const { ENTRANCES } = await import('../src/render/rail/entrances.js');
  for (const { id } of RAIL_STATIONS) {
    assert.ok(ENTRANCES[id]?.[6], `${id} entrance has an architectural caption`);
    assert.equal(MRT_STATION_ART[id], `obj-mrt-entry-${id}`);
    assert.ok(worldArt().has(MRT_STATION_ART[id]), `${id} has registered entrance artwork`);
  }
  const { readFileSync } = await import('node:fs');
  const scenery = readFileSync(new URL('../src/render/districtscenery.js', import.meta.url), 'utf8');
  const vistas = new Set([...scenery.slice(scenery.indexOf('const REGION_VISTAS')).matchAll(/^  \['([\w-]+)', '/gm)].map((m) => m[1]));
  // Looks an object wears through its `art:` field in the town and world data.
  const worn = new Set(['townDistricts.js', 'world.js', 'landmarks.js'].flatMap((f) =>
    [...readFileSync(new URL(`../src/data/${f}`, import.meta.url), 'utf8').matchAll(/art: '(obj-[\w-]+)'/g)].map((m) => m[1])));
  const dir = fileURLToPath(new URL('../assets/world/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const declared = new Set([...worldArt(), ...[...groundTextures()].map((g) => `ground-${g}`), ...groundDetailArt(), ...festArt(), ...boardwalkArt()]);
  assert.ok([...festArt()].every((k) => k.startsWith('fest-') && !worldArt().has(k)), 'festival pictures are their own registry');
  assert.deepEqual([...declared].filter((s) => !onDisk.has(s)), [], 'declared world art has no file');
  assert.deepEqual([...onDisk].filter((s) => !declared.has(s)), [], 'world art file not declared');
  // Every object picture names a real object (trees and rocks by their id).
  for (const key of worldArt()) {
    if (key === 'rock-empty') continue;
    if (/^obj-sign-/.test(key)) continue;   // a resource zone's signpost (checked in its own test)
    if (key === 'obj-lore_scroll' || key === 'obj-ransacked_stall') continue;   // story objects (story.js, lore.js)
    if (key === 'obj-gravestone') continue;   // where you last fell (grave.js)
    if (['obj-event_shoal', 'rock-meteorite', 'tree-ancient'].includes(key)) continue;   // world event nodes (worldevents.js)
    if (key.startsWith('obj-mrt-')) {   // an MRT entrance's look, worn by the station object (transport.js, #1005)
      assert.ok(stationArt.has(key), `${key} dresses a station`);
      continue;
    }
    // A town's landmark look worn by another object (`art:`, townDistricts.js,
    // #1006), or a region's vista placed by districtscenery.js (#1007).
    if (key.startsWith('obj-region-')) {
      assert.ok(vistas.has(key.slice('obj-region-'.length)), `${key} is a region vista`);
      continue;
    }
    if (worn.has(key)) continue;
    let id = key.replace(/^(obj|tree|stump|rock)-/, '').replace(/-\d+$/, '');   // animation frames end in -0, -1...
    if (id.startsWith('farm_patch-')) {
      assert.ok(Object.hasOwn(CROP_BY_ID, id.slice('farm_patch-'.length)), `${key} names a real crop`);
      id = 'farm_patch';
    }
    assert.ok(OBJECTS[id], `${key} names a real object`);
  }
});

test('each farm crop has three detailed growth stages on the same bed', async () => {
  const { readFileSync } = await import('node:fs');
  const { CROPS } = await import('../src/data/trades.js');
  const { worldArt } = await import('../src/render/sprites.js');
  const tall = new Set(['rambutan', 'mangosteen', 'durian', 'torch_ginger', 'black_nutmeg', 'golden_durian', 'peach_of_immortality', 'sunfruit',
    // The durian orchard varieties of #1192 are trees too.
    'd13_durian', 'd24_durian', 'red_prawn_durian', 'golden_phoenix_durian', 'mao_shan_wang_durian', 'black_thorn_durian']);
  const keys = worldArt();
  for (const [crop] of CROPS) {
    for (const stage of [2, 3, 4]) {
      const key = `obj-farm_patch-${crop}-${stage}`;
      assert.ok(keys.has(key), key);
      const file = new URL(`../assets/world/${key}.webp`, import.meta.url);
      const painted = readFileSync(file);
      // Lossless, or the transparent lossy WebP of #1190's unified harvest art (calamansi, lemon balm).
      assert.ok(transparentWebp(painted), `${key} is a transparent WebP`);
      assert.deepEqual(webpSize(painted), [360, tall.has(crop) ? 360 : 310], `${key} keeps the bed's proportions`);
    }
  }
});

test('foraging patches, trade workshops and clay nodes keep their original source detail', async () => {
  const { readFileSync } = await import('node:fs');
  const { COMMUNITY_GARDENS, FORAGE_PATCHES, TRADE_MINERALS, TRADE_WORKSHOPS } = await import('../src/data/islandTrades.js');
  const keys = [
    ...FORAGE_PATCHES.map(({ objId, art }) => art || `obj-${objId}`),
    ...Object.values(TRADE_WORKSHOPS).filter(({ art }) => !art).map(({ objId }) => `obj-${objId}`),
    ...TRADE_MINERALS.map(({ objId }) => `rock-${objId}`),
  ];
  // #1190 unified the harvest art as lossy WebP with alpha (sprites.js harvestArt, ?v=4).
  // The patches and seams added in #1157 ship at the standard 200px object
  // size until their source-detail paintings arrive.
  const standard = new Set(['obj-bilimbi_thicket', 'obj-senduduk_bank', 'obj-tampoi_grove', 'obj-star_anise_bower',
    'rock-jasper_seam', 'rock-azurite_seam', 'rock-rhodonite_seam', 'rock-fluorite_seam']);
  for (const key of keys) {
    const art = readFileSync(new URL(`../assets/world/${key}.webp`, import.meta.url));
    const [w, h] = webpSize(art);
    assert.ok(transparentWebp(art), `${key} is a transparent WebP`);
    if (standard.has(key)) assert.ok(Math.max(w, h) <= 200, `${key} uses the standard object size`);
    else assert.ok(w === h && w >= 330, `${key} keeps its painted detail`);
  }
  // #1190 also repainted the community gardens, each trimmed to its painting rather than a square canvas.
  for (const key of COMMUNITY_GARDENS.map(({ objId, art }) => art || `obj-${objId}`)) {
    const art = readFileSync(new URL(`../assets/world/${key}.webp`, import.meta.url));
    assert.ok(transparentWebp(art), `${key} is a transparent WebP`);
    assert.ok(Math.max(...webpSize(art)) >= 280, `${key} keeps its painted detail`);
  }
});

test('farm patches preload their crop, keep an earlier picture during loading, and share the bare bed', async () => {
  // Use a fresh sprite cache to control when each picture finishes loading.
  const { worldArtBox } = await import('../src/render/sprites.js?farm-art-test');
  const oldImage = globalThis.Image;
  const frames = new Map();
  globalThis.Image = class {
    set src(url) { this.url = url; frames.set(url, this); }
    get src() { return this.url; }
    get naturalWidth() { return !this.complete ? 0 : this.url.endsWith('?v=3') ? 360 : 180; }
    get naturalHeight() { return !this.url.endsWith('?v=3') ? 155 : /-(durian|sunfruit)-/.test(this.url) ? 360 : 310; }
  };
  const path = (suffix) => `assets/world/obj-farm_patch-${suffix}.webp${suffix.includes('-') ? '?v=3' : ''}`;
  const patch = { objId: 'farm_patch', def: OBJECTS.farm_patch, x: 1, y: 2, crop: 'chilli', growTotal: 100, growLeft: 100 };
  try {
    assert.equal(worldArtBox(patch), null, 'use the drawn fallback while all art loads');
    assert.deepEqual([...frames.keys()], ['0', '1', 'chilli-2', 'chilli-3', 'chilli-4'].map(path));
    frames.get(path('0')).complete = true;
    frames.get(path('1')).complete = true;
    const planted = worldArtBox(patch);
    assert.equal(planted.img.src, path('1'));

    patch.growLeft = 70;
    assert.equal(worldArtBox(patch).img.src, path('1'), 'show the previous loaded stage until the sprouts load');
    frames.get(path('chilli-2')).complete = true;
    assert.equal(worldArtBox(patch).img.src, path('chilli-2'));
    patch.growLeft = 40;
    frames.get(path('chilli-3')).complete = true;
    assert.equal(worldArtBox(patch).img.src, path('chilli-3'));
    patch.growLeft = 0;
    frames.get(path('chilli-4')).complete = true;
    const ripe = worldArtBox(patch);
    assert.equal(ripe.img.src, path('chilli-4'));
    assert.deepEqual([ripe.w, ripe.h, ripe.foot], [planted.w, planted.h, planted.foot], 'more source pixels keep the painted bed footprint');

    patch.crop = 'durian';
    assert.equal(worldArtBox(patch).img.src, path('1'), 'a different crop never shows the previous plant');
    frames.get(path('durian-4')).complete = true;
    const durian = worldArtBox(patch);
    assert.equal(durian.img.src, path('durian-4'));
    assert.ok(Math.abs(durian.w - planted.w) < 1e-9, 'the bed is the same width under a tall crop');
    assert.ok(durian.h > planted.h, 'the extra height is above the bed');
    assert.equal(durian.foot, planted.foot);

    for (const crop of ['red_rice', 'finger_lime', 'sunfruit', 'dawn_lily']) {
      patch.crop = crop;
      worldArtBox(patch);
      const own = path(`${crop}-4`);
      frames.get(own).complete = true;
      const ripe = worldArtBox(patch);
      assert.equal(ripe.img.src, own, `${crop} draws its own growth art`);
      assert.equal(ripe.foot, planted.foot, `${crop} keeps the shared ground contact`);
    }

    patch.crop = null;
    assert.equal(worldArtBox(patch).img.src, path('0'), 'harvesting goes back to the shared empty bed');
    patch.crop = 'unknown_crop';
    worldArtBox(patch);
    frames.get(path('4')).complete = true;
    assert.equal(worldArtBox(patch).img.src, path('4'), 'an unregistered crop keeps the generic ripe art');
  } finally {
    if (oldImage === undefined) delete globalThis.Image;
    else globalThis.Image = oldImage;
  }
});

test('hero art exists for every combat style', async () => {
  const { existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { HERO_STYLES } = await import('../src/render/sprites.js');
  for (const s of HERO_STYLES) assert.ok(existsSync(fileURLToPath(new URL(`../assets/creatures/hero/${s}.webp`, import.meta.url))), `hero/${s}.webp`);
  const { CLASS_HERO_ART, PUPPET_HEROES } = await import('../src/render/sprites.js');
  const { CLASS_BY_ID } = await import('../src/data/classes.js');
  for (const id of CLASS_HERO_ART) {
    assert.ok(CLASS_BY_ID[id], `${id} is a class`);
    assert.ok(existsSync(fileURLToPath(new URL(`../assets/creatures/hero/${id}.webp`, import.meta.url))), `hero/${id}.webp`);
  }
  for (const id of PUPPET_HEROES) {
    for (const suffix of ['work', 'unarmed-back']) {
      const file = `hero/puppet/${id}-${suffix}.webp`;
      assert.ok(existsSync(fileURLToPath(new URL(`../assets/creatures/${file}`, import.meta.url))), file);
    }
  }
});

test('hero animation parts stay in lock-step with assets/creatures/hero/anim/ and name real classes', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { ANIM_ART, heroAnimFiles } = await import('../src/render/heroAnimArt.js');
  const { CLASS_BY_ID } = await import('../src/data/classes.js');
  const dir = fileURLToPath(new URL('../assets/creatures/hero/anim/', import.meta.url));
  const onDisk = new Set(readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const listed = new Set(heroAnimFiles());
  for (const f of listed) assert.ok(onDisk.has(f), `anim/${f}.webp is registered but missing`);
  for (const f of onDisk) assert.ok(listed.has(f), `anim/${f}.webp is on disk but not registered`);
  for (const id of Object.keys(ANIM_ART)) assert.ok(CLASS_BY_ID[id], `${id} is a class`);
  // Every painted part has a size, and measured points lie in their own picture.
  for (const [id, a] of Object.entries(ANIM_ART)) {
    for (const arm of [a.swing, a.off].filter(Boolean).flatMap(Object.values)) {
      const [w, h, , , tx, ty] = arm;
      assert.ok([4, 6].includes(arm.length) && arm.every(Number.isFinite) && w > 0 && h > 0, `${id} arm size`);
      if (arm.length === 6) assert.ok(tx >= 0 && ty >= 0 && tx <= w && ty <= h, `${id} measured attack tip is inside the painting`);
    }
    for (const [name, part] of Object.entries(a.back || {})) {
      assert.ok(part.every(Number.isFinite), `${id} rear ${name} coordinates`);
      if (name === 'joint' || name === 'weaponShoulder') assert.equal(part.length, 2, `${id} rear joint`);
      else if (part.length === 5) {
        const [w, h, px, py] = part;
        assert.ok(w > 0 && h > 0 && px >= 0 && py >= 0 && px <= w && py <= h, `${id} rear ${name} size and pivot`);
      } else assert.ok([4, 8].includes(part.length) && part[2] > 0 && part[3] > 0, `${id} rear ${name} size`);
    }
  }
});

test('painted attack arms follow the clip: wind-up, mid-swing, follow-through, then rest', async () => {
  const { swingPhase, faceState, facingAway } = await import('../src/render/heroAnimArt.js');
  const { sampleHeroClip } = await import('../src/render/heroanim.js');
  const seen = [];
  for (let u = 0; u <= 1.0001; u += 0.01) {
    const p = swingPhase(sampleHeroClip('slash', u).ch, 'main');
    if (p !== seen[seen.length - 1]) seen.push(p);
  }
  assert.deepEqual(seen.filter(Boolean), ['wind', 'mid', 'follow'], `slash plays the three arms in order (${seen})`);
  assert.equal(swingPhase(sampleHeroClip('slash', 0).ch, 'main'), null, 'at rest before the swing');
  assert.equal(swingPhase(sampleHeroClip('slash', 1).ch, 'main'), null, 'back at rest after it');
  // A dual wielder's off hand plays its own set in its own turn.
  const off = new Set();
  for (let u = 0; u <= 1; u += 0.01) off.add(swingPhase(sampleHeroClip('scim_dual', u).ch, 'off'));
  for (const p of ['wind', 'mid', 'follow']) assert.ok(off.has(p), `off hand reaches ${p}`);
  // The bow and the staff run through all three too.
  for (const [clip, kind] of [['bow', 'bow'], ['cast', 'staff'], ['rifle', 'gun']]) {
    const ps = new Set();
    for (let u = 0; u <= 1; u += 0.01) ps.add(swingPhase(sampleHeroClip(clip, u).ch, 'main', kind));
    for (const p of ['wind', 'mid', 'follow']) assert.ok(ps.has(p), `${clip} reaches ${p}`);
  }
  assert.equal(faceState({ hurt: 120, time: 0 }), 'hurt');
  assert.equal(faceState({ anim: { id: 'cheer', ch: {} }, time: 500 }), 'victory');
  assert.equal(faceState({ time: 10 }), 'blink');
  assert.equal(faceState({ time: 1000 }), 'body');
  assert.ok(facingAway({ facing: { dx: 0, dy: -1 } }) && !facingAway({ facing: { dx: 1, dy: -1 } }) && !facingAway({ facing: { dx: 0, dy: 1 } }));
});

test('rigged bosses and species ship every layer they animate', async () => {
  const { rigIds, rigParts, rigKind } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const { existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  assert.ok(rigIds().includes('eternal_wyrm'));
  assert.ok(rigIds().includes('rat'), 'the rat pilot is rigged');
  const families = new Set(Object.values(NPCS).flatMap((d) => [d.family, d.artFamily]).filter(Boolean));
  for (const id of rigIds()) {
    const dir = rigKind(id) === 'species' ? 'species' : 'bosses';
    if (dir === 'species') assert.ok(families.has(id), `${id} is a real monster family`);
    else assert.ok(NPCS[id]?.boss, `${id} is a real boss`);
    for (const part of rigParts(id)) {
      assert.ok(existsSync(fileURLToPath(new URL(`../assets/creatures/${dir}/rig/${id}_${part}.webp`, import.meta.url))), `${dir}/rig/${id}_${part}`);
    }
  }
});

test('the six redrawn species share the same scale in stills and moving poses', async () => {
  const { portraitFor, rigInfo, rigParts, rigPivot } = await import('../src/render/sprites.js');
  const { rigSize } = await import('../src/render/rigink.js');
  const { readFileSync } = await import('node:fs');
  for (const id of ['rat', 'goblin', 'swamp_slime', 'mud_crab', 'tiger_cub', 'smooth_otter']) {
    const rig = rigInfo(id);
    // Separately painted walking poses have a little more or less air at the edges.
    const fit = { smooth_otter: 0.992, tiger_cub: 1.005 };
    assert.equal(rig.fit * rigSize(id), fit[id] ?? 1, id);
    const { src } = portraitFor(id, { family: id });
    assert.equal(src, `assets/creatures/species/${id}.webp?v=9`);
    const sizes = new Set();
    for (const n of rigParts(id)) {
      const file = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      const [w, h] = webpSize(readFileSync(file));
      assert.equal(w, h, `${id} ${n} shares the still's square frame`);
      sizes.add(w);
      if (n !== 'body') assert.ok(rigPivot(id, n).every(x => x > 0 && x < 1), `${id} ${n}`);
    }
    assert.equal(sizes.size, 1, id);
  }
});

test('rig folders hold only the layers the rigs declare', async () => {
  const { rigIds, rigParts, rigKind } = await import('../src/render/sprites.js');
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  for (const dir of ['species', 'bosses']) {
    const declared = new Set(rigIds().filter((id) => (rigKind(id) === 'species') === (dir === 'species')).flatMap((id) => rigParts(id).map((p) => `${id}_${p}`)));
    const onDisk = readdirSync(fileURLToPath(new URL(`../assets/creatures/${dir}/rig/`, import.meta.url))).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5));
    assert.deepEqual(onDisk.filter((f) => !declared.has(f)), [], `${dir}/rig file not used by any rig`);
  }
});

test('townsfolk idle parts stay in lock-step with assets/creatures/townsfolk/idle/', async () => {
  const { townIdleIds, townIdleParts, townArt } = await import('../src/render/sprites.js');
  const { getNpc } = await import('../src/data/npcs.js');
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const onDisk = new Set(readdirSync(fileURLToPath(new URL('../assets/creatures/townsfolk/idle/', import.meta.url))).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  const declared = new Set(townIdleIds().flatMap((id) => townIdleParts(id).map((p) => `${id}_${p}`)));
  const smiley = new Set(['guide', 'pest_officer', 'hawker', 'shopkeeper', 'banker', 'skills_tutor']);
  assert.ok(townIdleIds().length > 0);
  assert.deepEqual([...declared].filter((f) => !onDisk.has(f)), [], 'declared idle part has no file');
  assert.deepEqual([...onDisk].filter((f) => !declared.has(f)), [], 'idle part file not declared');
  for (const id of townIdleIds()) {
    assert.ok(getNpc(id) && !getNpc(id).attackable, `${id} is a real townsfolk NPC`);
    assert.ok(townArt().has(id), `${id} also has its still picture (idle parts are sized against it)`);
    assert.ok(townIdleParts(id).includes('body'), `${id} has a body`);
    assert.equal(townIdleParts(id).includes('body_blink'), !smiley.has(id), `${id} uses the expected eye poses`);
  }
});

test('creature rigs from the parts sheets have joints on their canvas and a motion for each part', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  assert.ok(Object.keys(CREATURE_RIGS).length > 0);
  for (const [id, rig] of Object.entries(CREATURE_RIGS)) {
    assert.ok(rig.fit > 0.3 && rig.fit < 2, `${id} is sized like its still art`);
    for (const n of rig.order) {
      const p = rig.parts[n];
      assert.ok(p.piv.every((v) => v >= -0.05 && v <= 1.05), `${id} ${n} joint on the canvas`);
      if (p.alt) assert.ok(rig.files.includes(p.alt), `${id} ${n} alternate ships`);
      const a = p.swing ? p.swing(1234, { moving: true, attackK: 0.5, castK: 0.4 }) : 0;
      assert.ok(Number.isFinite(a) && Math.abs(a) < 1.6, `${id} ${n} swings sensibly`);
    }
  }
});

test('the snake, swimmer and plant plans breathe at rest, wind up and strike', async () => {
  const { buildRig, bodyPlans } = await import('../src/render/creatureRigs.js');
  const PARTS = {
    slither: ['tail', 'body', 'head'],
    swim: ['arm_far', 'tail', 'body', 'head', 'arm_near'],
    plant: ['arm_far', 'body', 'head', 'arm_near'],
  };
  assert.deepEqual(bodyPlans().sort(), Object.keys(PARTS).sort());
  for (const [plan, order] of Object.entries(PARTS)) {
    const piv = Object.fromEntries([...order, 'head_attack'].map((n) => [n, [0.5, 0.5]]));
    const rig = buildRig(`test_${plan}`, { plan, kind: 'species', fit: 1, order, piv });
    const idle = { moving: false, attackK: -1 };
    // Every moving part has a motion, and it moves over time at rest.
    for (const n of order.filter((n) => n !== 'body')) {
      const sw = rig.parts[n].swing;
      assert.ok(sw, `${plan} ${n} moves`);
      assert.notEqual(sw(1000, idle).toFixed(4), sw(2400, idle).toFixed(4), `${plan} ${n} stirs at rest`);
      for (const k of [-1, 0, 0.2, 0.35, 0.5, 0.8, 1]) assert.ok(Math.abs(sw(1234, { moving: true, attackK: k })) < 0.8, `${plan} ${n} swings sensibly`);
    }
    // The head draws back on the wind-up, then strikes the other way with its attack face on.
    const head = rig.parts.head;
    const wind = head.swing(1000, { attackK: 0.34 }), hit = head.swing(1000, { attackK: 0.6 });
    assert.ok(Math.sign(wind) !== Math.sign(hit) && Math.abs(wind) > 0.05 && Math.abs(hit) > 0.1, `${plan} head winds up and strikes`);
    assert.equal(head.alt, 'head_attack');
    assert.ok(head.swap({ attackK: 0.6 }) && !head.swap({ attackK: -1 }), `${plan} bares its teeth only to strike`);
    // The whole body sways or bobs at rest and gathers itself on the wind-up.
    const b0 = rig.body(1000, idle), b1 = rig.body(1400, idle), bw = rig.body(1000, { attackK: 0.34 });
    for (const b of [b0, b1, bw]) for (const v of Object.values(b)) assert.ok(Number.isFinite(v), `${plan} body motion is finite`);
    assert.ok(Math.abs(b0.lean - b1.lean) + Math.abs(b0.dy - b1.dy) > 0.01, `${plan} body moves at rest`);
    assert.ok(bw.lean < b0.lean - 0.03, `${plan} leans back on the wind-up`);
    assert.ok(Math.abs(bw.lean) < 0.3 && bw.sx > 0.8 && bw.sy > 0.8, `${plan} stays in proportion`);
  }
});

// Lossless WebP, or extended (lossy) WebP whose header flags an alpha channel.
function transparentWebp(buf) {
  const kind = buf.toString('ascii', 12, 16);
  return kind === 'VP8L' || (kind === 'VP8X' && (buf[20] & 0x10) !== 0);
}
// Canvas size from a .webp header (VP8X, lossy VP8 or lossless VP8L), so tests can check layers share one canvas.
function webpSize(buf) {
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  const b = buf.readUInt32LE(21);
  return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
}

test('the A-Worthy Monument is taller than every painted building', async () => {
  const { readFileSync } = await import('node:fs');
  const { worldArtMax } = await import('../src/render/sprites.js');
  const heightOf = (objId) => {
    const box = worldArtMax({ objId, def: OBJECTS[objId], x: 0, y: 0 });
    if (!box) return null;
    const [w, h] = webpSize(readFileSync(new URL(`../assets/world/obj-${objId}.webp`, import.meta.url)));
    return h * Math.min(box[0] / w, box[1] / h);
  };
  const monument = heightOf('shrine');
  for (const [id, def] of Object.entries(OBJECTS)) {
    if (!def.footprint) continue;
    const building = heightOf(id);
    if (building != null) assert.ok(monument > building, `${id} stands below the monument`);
  }
});

test('the regional hunt art ships at source detail in the current lossless portraits', async () => {
  const { WILDLIFE, WILDLIFE_BOSSES } = await import('../src/data/wildlife.js');
  const { getNpc } = await import('../src/data/npcs.js');
  const { portraitFor } = await import('../src/render/sprites.js');
  const { readFileSync } = await import('node:fs');
  const bosses = WILDLIFE_BOSSES.filter((boss) => boss.hunt).map(({ id }) => id);
  const species = WILDLIFE.filter((entry) => entry.hunt).map(({ family }) => family);
  // The hunt bosses and species added in #1157 ship at the standard 320px
  // and 256px sizes until their source-detail paintings arrive.
  const standard = new Set(['sultan_of_figs', 'monsoon_kite', 'jasper_dharma', 'moonvine_empress',
    'batik_sunbird', 'nutmeg_treeshrew', 'lantern_snail', 'rainveil_colugo', 'jade_leaf_insect',
    'ginger_mouse_deer', 'thunder_tapir', 'nebula_sunda_cat']);
  for (const id of [...bosses, ...species]) {
    const { src } = portraitFor(id, getNpc(id));
    assert.match(src, /\.webp\?v=10$/, id);
    const art = readFileSync(new URL(`../${src.split('?')[0]}`, import.meta.url));
    if (standard.has(id)) {
      assert.ok(Math.max(...webpSize(art)) === (bosses.includes(id) ? 320 : 256), `${id} uses the standard size`);
      continue;
    }
    assert.equal(art.toString('ascii', 12, 16), 'VP8L', id);
    const [w, h] = webpSize(art);
    assert.equal(w, h, id);
    assert.ok(w >= (bosses.includes(id) ? 625 : 470), `${id} keeps its painted detail`);
  }
});

test('Zealot, Priest and Swordsman expressions share their padded rig canvases', async () => {
  const { readFileSync } = await import('node:fs');
  const { FACE_PAD } = await import('../src/render/heroAnimArt.js');
  const art = (file) => readFileSync(new URL(`../assets/creatures/hero/${file}.webp`, import.meta.url));
  for (const id of ['zealot', 'priest', 'swordsman']) {
    assert.equal(webpSize(art(id))[1], 256, `${id} class portrait height`);
    const [width, height] = webpSize(art(`rig/${id}-body`));
    const neutral = art(`anim/${id}_body`);
    const [paddedWidth, paddedHeight] = webpSize(neutral);
    assert.ok(Math.abs(paddedWidth - width * (1 + 2 * FACE_PAD)) <= 1, `${id} front rig width`);
    assert.ok(Math.abs(paddedHeight - height * (1 + 2 * FACE_PAD)) <= 1, `${id} front rig height`);
    for (const face of ['hurt', 'blink', 'victory']) {
      const frame = art(`anim/${id}_${face}`);
      assert.deepEqual(webpSize(frame), [paddedWidth, paddedHeight], `${id} ${face} keeps the neutral anchors`);
      assert.ok(!frame.equals(neutral), `${id} ${face} is a distinct expression`);
    }
  }
});

test('Part E species rigs: real monsters with their still art, layers on one canvas, joints on the picture', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { speciesArt } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const families = new Set(Object.values(NPCS).map((d) => d.family));
  const E = ['reticulated_python', 'reef_shark', 'tarantula', 'sea_snake', 'jungle_spider', 'rust_golem', 'pocong', 'skeleton', 'outlaw', 'wild_dog',
    'jungle_wraith', 'smuggler', 'pink_dolphin', 'hornbill', 'pontianak', 'dock_rat', 'horseshoe_crab', 'drowned_sailor', 'flying_fox', 'king_cobra'];
  for (const id of E.filter((f) => CREATURE_RIGS[f])) {
    const rig = CREATURE_RIGS[id];
    assert.equal(rig.kind, 'species');
    assert.ok(families.has(id) && speciesArt().has(id), `${id} is a monster family with its still picture`);
    assert.ok(rig.order.includes('body'), `${id} has a body layer`);
    const sizes = rig.files.map((n) => webpSize(readFileSync(fileURLToPath(new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url)))));
    for (const sz of sizes) assert.deepEqual(sz, sizes[0], `${id} layers share one canvas`);
    for (const n of rig.order) {
      const [x, y] = rig.parts[n].piv;
      assert.ok(x > 0.02 && x < 0.98 && y > 0.02 && y <= 1, `${id} ${n} joint is on the picture`);
    }
  }
  assert.ok(E.filter((f) => CREATURE_RIGS[f]).length >= 16, 'most of the E1 and E2 batches are rigged');
});

test('every monster body type has an automatic animation style', async () => {
  const { puppetKinds } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  const kinds = puppetKinds();
  const sprites = new Set(Object.values(NPCS).filter((d) => d.attackable).map((d) => d.sprite));
  for (const sp of sprites) assert.ok(kinds[sp], `${sp} monsters animate`);
});

test('every boss and champion-able monster has a battle-bar portrait', async () => {
  const { portraitFor } = await import('../src/render/sprites.js');
  const { NPCS } = await import('../src/data/npcs.js');
  for (const [id, d] of Object.entries(NPCS)) {
    if (!d.attackable) continue;
    const pr = portraitFor(id, d);
    assert.match(pr?.src || '', /\.webp\?v=\d+$/, `${id} has a versioned portrait`);
    if (d.country) assert.equal(pr.src.split('?')[0], 'assets/creatures/overseas/' + id + '.webp');
    else if (d.boss) assert.ok(pr.src.includes('/bosses/'), `${id} uses boss art`);
  }
});

test('every ability has its own icon, in lock-step with assets/icons/ability-*.webp', async () => {
  const { ABILITIES } = await import('../src/data/abilities.js');
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const onDisk = new Set(readdirSync(fileURLToPath(new URL('../assets/icons/', import.meta.url))));
  // Every ability (class skills included) has its own painted icon, not a borrowed one.
  for (const a of ABILITIES) assert.ok(!a.art && onDisk.has(`ability-${a.id}.webp`), `${a.id} has its own icon`);
  // ...and every ability icon on disk belongs to a real ability.
  const ids = new Set(ABILITIES.map((a) => a.id));
  const stray = [...onDisk].filter((f) => /^ability-.*\.webp$/.test(f) && !ids.has(f.slice(8, -5)));
  assert.deepEqual(stray, [], 'ability icons for no ability');
});

test('HUD orbs keep the sticker skin: no dark-skin neon colours in the orb code', async () => {
  const { readFileSync } = await import('node:fs');
  const ui = readFileSync(new URL('../src/ui/ui.js', import.meta.url), 'utf8');
  // The orb renderers, from renderHp through renderPrayer.
  const start = ui.indexOf('  renderHp() {');
  const end = ui.indexOf('  _buildPrayerPanel() {');
  assert.ok(start > 0 && end > start, 'found the orb renderers in ui.js');
  const orbCode = ui.slice(start, end);
  // The old dark orbs set neon text inline (hsl(hue, 90%, 65%) and friends,
  // measured at rgb(76,240,76): about 1.3:1 on the white discs) and sat on a
  // #06201c glass gradient. The numbers take their deep colours from CSS now.
  assert.doesNotMatch(orbCode, /style\.color\s*=/, 'orbs set no inline text colour');
  assert.doesNotMatch(orbCode, /hsla?\(/i, 'no hsl() neon colours in the orb code');
  for (const hex of ['#06201c', '#0e2a27', '#16403b', '#6fff8f', '#ffd24a', '#5ad1ff', '#ff9fb0', 'rgb\\(76, ?240, ?76\\)']) {
    assert.doesNotMatch(orbCode, new RegExp(hex, 'i'), `no ${hex} in the orb code`);
  }
  assert.match(orbCode, /setProperty\('--fill'/, 'orbs report their fill level to CSS');
});

test('the Lancer only pierces: the spear never swings in an arc, it draws back and thrusts straight', async () => {
  const { heroRigPose } = await import('../src/render/heroRig.js');
  const gait = { move: 0, phase: 0 };
  const idle = heroRigPose('lancer', gait, 0, -1).sword;
  let minReach = 0, maxReach = 0;
  for (let k = 0; k <= 1.0001; k += 0.02) {
    const p = heroRigPose('lancer', gait, 0, k);
    assert.ok(Math.abs(p.sword - idle) < 1e-9, `no rotation at ${k.toFixed(2)}`);
    minReach = Math.min(minReach, p.reach); maxReach = Math.max(maxReach, p.reach);
  }
  assert.ok(minReach < -1, 'draws back first');
  assert.ok(maxReach > 10, 'then drives forward');
  assert.ok(heroRigPose('lancer', gait, 0, 0.55).strike > 0.99, 'the spear stays levelled through the jab (no upright ghost)');
  assert.ok(Math.abs(heroRigPose('lancer', gait, 0, 1).reach) < 0.5, 'and comes back to rest');
  // Other polearms still swing.
  const h = (k) => heroRigPose('halberdier', gait, 0, k).sword;
  assert.ok(Math.abs(h(0.6) - h(0)) > 0.1, 'the halberd still swings');
});

// The notification lane (banners and first-time tips) must never block the
// game under it: the lane itself lets taps through; only its cards (tap to
// put one away) and their buttons catch them.
test('notification lane never blocks the buttons under it', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../styles/main.css', import.meta.url), 'utf8');
  const lane = css.match(/#notice-lane \{[^}]*\}/)[0];
  assert.match(lane, /pointer-events:\s*none/, 'the lane lets taps through');
  assert.match(css.match(/\.nl-card \{[^}]*\}/)[0], /pointer-events:\s*auto/, 'its cards stay tappable');
});

test('fallback icons trace only navy ink and keep white details inside the artwork', async () => {
  const { itemIconImage, itemIconSVG, skillIconSVG, spellIconHTML, tabIconSVG } = await import('../src/render/icons.js');
  // The Priest's and Zealot's spells wear painted medallions now (Dec-Batch-16), not vectors.
  assert.match(spellIconHTML('radiance_strike'), /assets\/icons\/spell-radiance_strike\.webp/);

  const oldImage = globalThis.Image;
  globalThis.Image = class {};
  try {
    const groundItem = itemIconImage('axe');
    assert.match(groundItem.src, /^data:image\/svg\+xml/);
    const markup = [itemIconSVG('axe'), skillIconSVG('unknown'), tabIconSVG('unknown'),
      decodeURIComponent(groundItem.src.split(',')[1])];
    for (const icon of markup) {
      assert.deepEqual(Array.from(icon.matchAll(/flood-color="([^"]+)"/g), (match) => match[1]), ['#22304A']);
      assert.match(icon, /<feMergeNode in="SourceGraphic"\/>/);
    }
  } finally {
    if (oldImage === undefined) delete globalThis.Image;
    else globalThis.Image = oldImage;
  }
});

test('Part F: the tiered gathering tools stay in lock-step with their item-*.webp stickers', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { itemArtSrc } = await import('../src/render/icons.js');
  const { TOOL_KINDS, toolIds } = await import('../src/data/tooltiers.js');
  const ids = TOOL_KINDS.flatMap((K) => toolIds(K.tag).slice(1));
  assert.equal(ids.length, 84);
  // Any <word>_<kind> sticker other than the tier-1 tools' (bronze_axe, fishing_rod...) must be a tiered tool.
  const kinds = TOOL_KINDS.map((K) => K.tag).join('|'), bases = new Set(TOOL_KINDS.map((K) => K.base));
  const onDisk = readdirSync(fileURLToPath(new URL('../assets/icons/', import.meta.url)))
    .map((f) => new RegExp(`^item-([a-z]+_(?:${kinds}))\\.webp$`).exec(f)?.[1]).filter((id) => id && !bases.has(id));
  assert.deepEqual(onDisk.sort(), ids.toSorted(), 'every dedicated sticker has a tool, and no stray ones');
  for (const id of ids) {
    assert.ok(onDisk.includes(id), `${id} has a real sticker`);
    assert.equal(itemArtSrc(id), `assets/icons/item-${id}.webp`, `${id} uses the intended sticker`);
  }
});

test('each additional signature weapon and champion accessory uses dedicated loot art', async () => {
  const { createHash } = await import('node:crypto');
  const { readFileSync } = await import('node:fs');
  const { EXPANDED_SIGS } = await import('../src/data/bossWeapons.js');
  const { CHAMPION_GEAR } = await import('../src/data/championGear.js');
  const { itemArtSrc, itemIconSVG } = await import('../src/render/icons.js');
  const ids = [...EXPANDED_SIGS, ...CHAMPION_GEAR].map(({ id }) => id);
  const fingerprints = new Set();
  for (const id of ids) {
    const path = `assets/icons/item-${id}.webp`;
    // Repainted stickers load with a ?v= revision; the file is still their own.
    assert.equal(itemArtSrc(id).split('?')[0], path);
    assert.ok(itemIconSVG(id, 32).includes(path));
    const picture = readFileSync(new URL(`../${path}`, import.meta.url));
    assert.equal(picture.toString('ascii', 8, 12), 'WEBP');
    fingerprints.add(createHash('sha256').update(picture).digest('hex'));
  }
  assert.equal(fingerprints.size, ids.length, 'every new drop has a different sticker');
});

test('A-Worthy equipment icons use their own sticker as a glint mask and still lazy-load', async () => {
  const { AWORTHY_CREST, AWORTHY_EQUIPMENT } = await import('../src/data/aworthyEquipment.js');
  const { itemArtSrc, itemIconSVG, lazyIcon } = await import('../src/render/icons.js');
  for (const { id } of AWORTHY_EQUIPMENT) {
    const markup = lazyIcon(itemIconSVG(id, 32, 'test-icon'));
    assert.match(markup, /^<span class="aworthy-icon" style="--aworthy-sticker:url\('/);
    assert.ok(markup.includes(`/${itemArtSrc(id)}')`), `${id} uses its own silhouette`);
    assert.match(markup, /<img loading="lazy" decoding="async" class="test-icon" width="32" height="32"/);
    assert.ok(markup.includes(`src="${itemArtSrc(id)}" alt=""`));
  }
  for (const id of [AWORTHY_CREST, 'eternal_longbow']) {
    const markup = lazyIcon(itemIconSVG(id));
    assert.match(markup, /^<img loading="lazy" decoding="async"/);
    assert.doesNotMatch(markup, /aworthy-icon/);
  }
});

test('rod icons distinguish fishing tools from combat gear without changing their art', async () => {
  const { ITEMS } = await import('../src/data/items.js');
  const { itemArtSrc, itemIconSVG, lazyIcon } = await import('../src/render/icons.js');
  const rods = {
    fishing: Object.keys(ITEMS).filter((id) => ITEMS[id].tool === 'rod'),
    combat: Object.keys(ITEMS).filter((id) => ITEMS[id].equip?.weaponType === 'casting_rod'),
  };
  assert.ok(rods.fishing.includes('fishing_rod') && rods.combat.includes('aworthy_casting_rod'));
  for (const [role, ids] of Object.entries(rods)) {
    for (const id of ids) {
      const html = lazyIcon(itemIconSVG(id));
      assert.deepEqual(html.match(/rod-role-\w+/g), [`rod-role-${role}`], id);
      assert.ok(html.includes('<img loading="lazy" decoding="async"'), id);
      // Its own sticker, or the one it names to borrow until its own is painted (the Tarnline casting rod).
      const own = `assets/icons/item-${id}.webp`, borrowed = ITEMS[id].artFrom && `assets/icons/item-${ITEMS[id].artFrom[0]}.webp`;
      assert.ok([own, borrowed].includes(itemArtSrc(id)), id);
      assert.ok(html.includes(`src="${itemArtSrc(id)}"`), id);
    }
  }
  for (const id of ['harpoon', 'shortbow', 'bronze_tackle_box']) {
    assert.doesNotMatch(itemIconSVG(id), /rod-role-/);
  }
});

test('art batch 1: weapon and armour types, signature weapons, bones and trinkets use their own stickers', async () => {
  const { itemIconSVG } = await import('../src/render/icons.js');
  const { ITEMS } = await import('../src/data/items.js');
  const { worldArt } = await import('../src/render/sprites.js');
  // The bestiary expansion's bosses' weapons have their own stickers now (art packs 08 and 09), untinted.
  const { BESTIARY_BOSSES } = await import('../src/data/bestiary.js');
  const NEW_SIG = new Set(BESTIARY_BOSSES.map((b) => `sig_${b.id}`));
  for (const id of NEW_SIG) {
    const html = itemIconSVG(id, 24);
    assert.match(html, new RegExp(`assets/icons/item-${id}\\.webp`), `${id} uses its own sticker`);
    assert.ok(!/filter:hue-rotate/.test(html), `${id} is not recoloured`);
  }
  const tiers = ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal'];
  const ids = [
    ...tiers.flatMap((t) => ['orb', 'fan', 'rifle', 'quiver',
      'scout_gloves', 'scout_boots', 'hide_vambraces', 'hide_boots', 'mage_gloves', 'mage_boots'].map((w) => `${t}_${w}`)),
    ...Object.keys(ITEMS).filter((id) => ITEMS[id].signature && !ITEMS[id].signature.ascended && !NEW_SIG.has(id)),
    'big_bones', 'legend_bones', 'refine_scroll', 'pearl_ring', 'pearl_amulet', 'holy_beads', 'lantern_cape', 'starlit_pendant',
  ];
  for (const id of ids) {
    assert.ok(ITEMS[id], `${id} is an item`);
    const html = itemIconSVG(id, 24);
    assert.ok(html.includes(`assets/icons/item-${id}.webp`) && !html.includes('filter:'), `${id} has its own untinted sticker`);
  }
  // The endgame rocks and the combined monument have their own pictures too.
  for (const id of ['obsidian_vein', 'orichalcum_rock', 'jade_seam', 'fallen_star', 'skyglass_crystal', 'eternal_lode']) assert.ok(worldArt().has(`rock-${id}`), id);
  assert.ok(worldArt().has('obj-shrine') && !OBJECTS.shrine.art && !OBJECTS.shrine.tint, 'A-Worthy Monument');
  assert.ok(!worldArt().has('obj-offering_shrine'), 'no separate offering building');
});

test('title art stays in lock-step with assets/title/ and fills a declared slot', async () => {
  const { readdirSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { TITLE_ART, TITLE_ART_SLOTS, titleArtSrc } = await import('../src/ui/title.js');
  const dir = fileURLToPath(new URL('../assets/title/', import.meta.url));
  // The folder only exists once the first painted picture arrives.
  const onDisk = new Set(existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)) : []);
  assert.deepEqual([...TITLE_ART].filter((s) => !onDisk.has(s)), [], 'declared title art has no file');
  assert.deepEqual([...onDisk].filter((s) => !TITLE_ART.has(s)), [], 'title art file not declared in TITLE_ART');
  for (const s of TITLE_ART) assert.ok(TITLE_ART_SLOTS[s], `${s} is a known slot`);
  for (const [s, slot] of Object.entries(TITLE_ART_SLOTS)) {
    assert.ok(slot.size && slot.use && slot.placeholder, `${s} says its size, use and stand-in`);
    assert.equal(titleArtSrc(s), TITLE_ART.has(s) ? `assets/title/${s}.webp` : null);
  }
});

test('art pack 10: residents, zone signs, story objects and UI badges use their own art', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { townArt, worldArt } = await import('../src/render/sprites.js');
  const { RESIDENTS } = await import('../src/data/consequences.js');
  const { UI_ICONS, uiIconHTML } = await import('../src/render/icons.js');
  // Every living-world resident has their own townsfolk picture, except one
  // drawn as a creature (artId, #1012), which wears that creature's painting.
  const { speciesArt } = await import('../src/render/sprites.js');
  const { getNpc } = await import('../src/data/npcs.js');
  for (const [id, r] of Object.entries(RESIDENTS)) {
    if (r.artId) assert.ok(speciesArt().has(getNpc(r.artId)?.family), `${id} wears the ${r.artId}'s painting`);
    // The Chinatown pagoda keeper (#1157) still awaits a painting.
    else if (id !== 'life_pagoda_keeper') assert.ok(townArt().has(id), `${id} has its own townsfolk art`);
  }
  // Each resource zone's signpost wears its skill's sign; ordinary signs stay plain.
  const { buildWorld } = await import('../src/data/world.js');
  const data = buildWorld();
  const signs = data.objects.filter((o) => o.objId === 'sign');
  for (const z of data.resourceZones) {
    const s = signs.find((o) => o.x === z.cx && o.y === z.cy);
    assert.ok(s, `${z.id} has a signpost`);
    assert.equal(s.art, `obj-sign-${z.skill}`, `${z.id} signpost`);
    assert.ok(worldArt().has(s.art), `${s.art} is registered`);
  }
  assert.ok(signs.some((o) => !o.art), 'ordinary signs keep the plain signpost');
  for (const k of ['obj-lore_scroll', 'obj-ransacked_stall']) assert.ok(worldArt().has(k), k);
  const src = (f) => readFileSync(fileURLToPath(new URL(`../${f}`, import.meta.url)), 'utf8');
  assert.match(src('src/game/lore.js'), /art: 'obj-lore_scroll'/);
  assert.match(src('src/game/story.js'), /art: 'obj-ransacked_stall'/);
  // The UI badges stay in lock-step with assets/icons/icon-*.webp, and each is used.
  const onDisk = readdirSync(fileURLToPath(new URL('../assets/icons/', import.meta.url))).filter((f) => f.startsWith('icon-')).map((f) => f.slice(5, -5));
  assert.deepEqual([...onDisk].sort(), [...UI_ICONS].sort());
  assert.match(uiIconHTML('teleport-town', 26), /assets\/icons\/icon-teleport-town\.webp/);
  assert.match(uiIconHTML('teleport-town', 26), /onerror="this\.remove\(\)"/, 'a missing picture leaves the old look');
  const ui = ['src/ui/lifeskillui.js', 'src/ui/playhud.js', 'src/ui/blessingsui.js', 'src/ui/reputationui.js'].map(src).join('\n') + src('styles/blessings.css');
  for (const n of UI_ICONS) assert.ok(ui.includes(`'${n}'`) || ui.includes(`icon-${n}.webp`), `icon-${n} is used`);
});

test('gameplay art pack: items, world objects, quest givers, pets and gameplay icons use their own art', async () => {
  const { readdirSync, readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { itemIconSVG, PLAY_ICONS, playIconHTML, EVENT_ICON, mechIcon } = await import('../src/render/icons.js');
  const { worldArt, townArt, townPortrait } = await import('../src/render/sprites.js');
  const { PET_ART, PET_ART_PENDING, petArtAlias, petArtSrc } = await import('../src/render/petsprite.js');
  const { SKILL_PETS } = await import('../src/game/pets.js');
  const { REGION_GIVERS } = await import('../src/data/regionQuests.js');
  const { EVENT_KINDS } = await import('../src/data/worldevents.js');
  const { MECH_KINDS } = await import('../src/data/bossMechanics.js');
  const { GROUND_MARKER_ART } = await import('../src/render/markerart.js');
  const { ITEMS } = await import('../src/data/items.js');
  const dir = (d) => fileURLToPath(new URL(`../assets/${d}/`, import.meta.url));
  // Items: the endgame goods that used to borrow a tinted sticker now have their own.
  for (const id of ['raw_dorado', 'arowana_feast', 'boar_rendang', 'fish_head_curry', 'torch_ginger_seed', 'eternal_lotus', 'anglers_brew',
    'phoenix_elixir', 'barbed_hooks', 'bamboo_decoy', 'phoenix_ember', 'casino_chip', 'eternal_amulet', 'pest_token', 'mosquito_net_cape']) {
    assert.ok(ITEMS[id], `${id} is an item`);
    const html = itemIconSVG(id, 24);
    assert.ok(html.includes(`assets/icons/item-${id}.webp`) && !html.includes('filter:'), `${id} has its own untinted sticker`);
  }
  // World objects: every object with a picture of its own shows it untinted, never a borrowed one.
  for (const [id, d] of Object.entries(OBJECTS)) {
    if (!worldArt().has(`obj-${id}`)) continue;
    // The Endless Gate defends the A-Worthy Monument itself (#1032); its own
    // gate-shrine picture stays as the arena's guide landmark (districtVisuals.js).
    if (id === 'gate_shrine') { assert.ok(d.art === 'obj-shrine' && !d.tint, 'the gate defends the Monument, untinted'); continue; }
    assert.ok(!d.art && !d.tint, `${id} wears its own picture, not a tinted borrow`);
  }
  for (const id of Object.keys(OBJECTS).filter((k) => OBJECTS[k].type === 'agility' && OBJECTS[k].level >= 100)) assert.ok(worldArt().has(`obj-${id}`), `${id} has its own picture`);
  // A world event's node draws its event picture (the shoal untinted, though its def carries a tint).
  const ctx = makeCtx(), drawn = [];
  ctx.drawImage = (img) => drawn.push(img);
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 100; this.naturalHeight = 80; } };
  try {
    for (const [objId, key] of [['dorado_spot', 'obj-event_shoal'], ['fallen_star', 'rock-meteorite'], ['oak', 'tree-ancient']]) {
      drawn.length = 0;
      drawObjectSprite(ctx, { objId, def: { ...OBJECTS[objId], tint: 'saturate(2)', worldEvent: true }, worldEvent: true, x: 1, y: 1 }, 50, 50, 0);
      const url = `assets/world/${key}.webp${key === 'rock-meteorite' ? '?v=2' : ''}`;
      assert.ok(drawn.some((im) => im.src === url), `${objId} as a world event draws ${key}`);
    }
  } finally { delete globalThis.Image; }
  // The earlier quest givers and the lost merchant have their own pictures.
  for (const id of [...Object.keys(REGION_GIVERS), 'event_merchant']) assert.ok(townArt().has(id), `${id} has its own picture`);
  // Transit Road's three wear their own pictures now, untinted (December batch 01).
  for (const id of ['transit_mapmaker', 'transit_hawker', 'transit_caretaker']) {
    assert.deepEqual(townPortrait(id), { src: `assets/creatures/townsfolk/${id}.webp`, filter: '' }, id);
  }
  assert.match(readFileSync(fileURLToPath(new URL('../src/game/worldevents.js', import.meta.url)), 'utf8'), /artId = 'event_merchant'/);
  // The registry describes physical pictures. Tinted pets resolve to their donor.
  const pets = new Set(readdirSync(dir('creatures/pets')).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  assert.deepEqual([...pets].sort(), [...PET_ART].sort());
  for (const p of Object.values(SKILL_PETS)) assert.equal(petArtSrc(p.id), PET_ART_PENDING.has(p.id) ? null : `assets/creatures/pets/${petArtAlias[p.id] || p.id}.webp`);
  for (const id of PET_ART_PENDING) assert.ok(!pets.has(id), `${id}'s picture has arrived: take it off PET_ART_PENDING`);
  // (A new life skill's pet waits in PET_ART_PENDING, wearing its creature's art, until its picture arrives.)
  // Gameplay icons stay in lock-step with assets/icons/{mech,event,quality,ui}-*.webp, and each is used.
  const icons = readdirSync(dir('icons')).filter((f) => /^(mech|event|quality|ui)-/.test(f)).map((f) => f.slice(0, -5))
    .filter((n) => n !== 'ui-lockon' && n !== 'ui-cancel')   // older HUD art, loaded directly
    .filter((n) => !GROUND_MARKER_ART.includes(n.slice(3)));   // the ground markers (markerart.js), drawn on the world canvas
  assert.deepEqual(icons.sort(), [...PLAY_ICONS].sort());
  assert.match(playIconHTML('ui-focus', 16), /assets\/icons\/ui-focus\.webp"[^>]*onerror="this\.remove\(\)"/);
  for (const k of Object.keys(EVENT_KINDS)) assert.ok(PLAY_ICONS.includes(EVENT_ICON[k]), `${k} has an event icon`);
  for (const t of Object.keys(MECH_KINDS)) assert.ok(PLAY_ICONS.includes(mechIcon(t)), `${t} has a mechanic icon`);
  const src = ['src/ui/playhud.js', 'src/ui/homeui.js', 'src/ui/collectionui.js', 'src/ui/worldeventsui.js', 'src/ui/ranksui.js', 'src/ui/ui.js',
    'src/ui/skillguideui.js', 'src/game/skillunlocks.js', 'src/render/icons.js',
    // The small controls (UI-5): drawn by these, or written into the page itself.
    'src/ui/quickbar.js', 'src/ui/photomode.js', 'src/ui/noticelane.js', 'src/ui/accountui.js', 'src/ui/hudease.js', 'src/ui/settingsui.js', 'src/ui/blessingsui.js', 'src/ui/questjournal.js', 'src/render/minimapart.js', 'index.html',
  ].map((f) => readFileSync(fileURLToPath(new URL(`../${f}`, import.meta.url)), 'utf8')).join('\n');
  for (const n of PLAY_ICONS) {
    if (/^(event|mech|quality)-/.test(n) && n !== 'event-weekly_crate') continue;   // reached by EVENT_ICON, mechIcon and `quality-${q}`
    assert.ok(src.includes(`'${n}'`) || src.includes(`assets/icons/${n}.webp`), `${n} is used`);
  }
});

test('final creature art: the last borrowing species and townsfolk wear their own pictures, untinted', async () => {
  const { speciesArt, townArt, townPortrait, portraitFor } = await import('../src/render/sprites.js');
  const fams = ['plantain_squirrel', 'red_junglefowl', 'strangler_fig', 'paradise_tree_snake', 'toman_snakehead',
    'hantu_air', 'fiddler_crab', 'sentosa_peafowl', 'sandcastle_golem', 'bajang'];
  for (const f of fams) {
    assert.ok(speciesArt().has(f), `${f} has its own species art`);
    const ids = Object.keys(NPCS).filter((id) => NPCS[id].family === f && !NPCS[id].boss && !NPCS[id].fieldParent);
    assert.ok(ids.length >= 3, `${f} has its three forms`);
    for (const id of ids) {
      const p = portraitFor(id, NPCS[id]);
      assert.equal(p.src.split('?')[0], `assets/creatures/species/${f}.webp`, `${id} draws its own art`);
      assert.ok(!p.tint, `${id} is not recoloured`);
    }
  }
  for (const id of ['pest_officer', 'marina_high_roller', 'jade_merchant', 'story_messenger']) {
    assert.ok(townArt().has(id), `${id} has its own picture`);
    const portrait = townPortrait(id);
    assert.equal(portrait.src.split('?')[0], `assets/creatures/townsfolk/${id}.webp`, `${id} draws its own art`);
    assert.equal(portrait.filter, '', `${id} is not recoloured`);
  }
});

test('live opponent portraits use the same alternate artwork as the world sprite', () => {
  const guard = { npcId: 'town_guard', artId: 'mercenary_spear_guard', def: { attackable: true } };
  assert.equal(actorPortrait(guard).src, 'assets/creatures/townsfolk/mercenary_spear_guard.webp');

  const ghost = { npcId: 'arena_rival', artId: 'mercenary_duellist', def: NPCS.arena_rival, heroLook: { jobClass: 'swordsman' } };
  assert.equal(actorPortrait(ghost).src, heroArtSrc('swordsman'));
  assert.match(actorPortrait({ ...ghost, _heroLookFailed: true }).src, /\/mercenary_duellist\.webp/);

  const field = NPCS.lair_merlion;
  const portrait = actorPortrait({ npcId: 'lair_merlion', def: field });
  assert.match(portrait.src, /\/merlion\.webp/);
  assert.equal(portrait.tint, field.fieldTint);
});

test('each active boss ships a distinct health-bar portrait and world painting', async () => {
  const { ALL_BOSS_IDS } = await import('../src/data/npcs.js');
  const { createHash } = await import('node:crypto');
  const { readdirSync, readFileSync } = await import('node:fs');
  const portraits = new URL('../assets/creatures/boss-portraits/', import.meta.url);
  assert.deepEqual(readdirSync(portraits).sort(), ALL_BOSS_IDS.map((id) => `${id}.webp`).sort());
  const seen = new Set();
  for (const id of ALL_BOSS_IDS) {
    const portrait = readFileSync(new URL(`${id}.webp`, portraits));
    assert.deepEqual(webpSize(portrait), [200, 200], `${id} has a square health-bar portrait`);
    const painting = readFileSync(new URL(`../assets/creatures/bosses/${id}.webp`, import.meta.url));
    for (const art of [portrait, painting]) {
      const hash = createHash('sha256').update(art).digest('hex');
      assert.ok(!seen.has(hash), `${id} has its own artwork`);
      seen.add(hash);
    }
  }
});

test('Part E batch 3 species rigs ship every layer on one canvas, with joints inside their parts', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { readFileSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  // RS21-RS30 (the sun bear's sheet didn't line up, so it keeps its still picture; the mud
  // crab's RS30 parts were the old drawing, retired when CR-1 repainted it), then CRR-1 and
  // CRR-2: the repainted mud crab and kelong crab cut into parts.
  const PLAN = { sea_turtle: 'quad', vampire_bat: 'flier', kingfisher: 'flier', carnivorous_plant: 'plant', banded_leaf_monkey: 'quad', bunian: 'float', clouded_leopard: 'quad', sambar_deer: 'quad',
    mud_crab: 'crawl', kelong_crab: 'crawl' };
  // Each layer's opaque box on the shared canvas (fractions), measured when the layers were cut.
  const BOX = {
    sea_turtle: { front_far: [0.688, 0.422, 0.959, 0.902], back_near: [0.069, 0.484, 0.319, 0.709], front_near: [0.266, 0.447, 0.603, 0.939], body: [0.075, 0.135, 0.753, 0.73], head: [0.531, 0.033, 0.975, 0.594], head_open: [0.531, 0.033, 0.972, 0.594] },
    vampire_bat: { wing_far: [0.022, 0.046, 0.441, 0.684], feet: [0.312, 0.615, 0.509, 0.816], body: [0.381, 0.207, 0.678, 0.839], wing_near: [0.575, 0.046, 0.972, 0.718] },
    kingfisher: { feet: [0.331, 0.805, 0.691, 0.971], body: [0.181, 0.026, 0.975, 0.864], wing_near: [0.112, 0.347, 0.631, 0.838] },
    carnivorous_plant: { arm_far: [0.241, 0.06, 0.544, 0.372], body: [0.103, 0.262, 0.744, 0.963], head: [0.388, 0.027, 0.812, 0.419], arm_near: [0.025, 0.456, 0.434, 0.822], head_attack: [0.438, 0.027, 0.744, 0.419] },
    banded_leaf_monkey: { tail: [0.05, 0.299, 0.319, 0.93], front_far: [0.5, 0.592, 0.678, 0.962], back_near: [0.2, 0.551, 0.516, 0.971], front_near: [0.45, 0.599, 0.647, 0.955], body: [0.194, 0.5, 0.762, 0.939], head: [0.294, 0.029, 0.972, 0.605], head_open: [0.294, 0.032, 0.972, 0.605] },
    bunian: { arm_far: [0.622, 0.457, 0.838, 0.642], lower: [0.034, 0.438, 0.912, 0.974], body: [0.028, 0.026, 0.972, 0.895], face: [0.7, 0.272, 0.856, 0.454], arm_near: [0.478, 0.505, 0.716, 0.748], face_attack: [0.716, 0.294, 0.859, 0.45] },
    clouded_leopard: { tail: [0.028, 0.135, 0.347, 0.661], back_far: [0.078, 0.72, 0.294, 0.927], front_far: [0.547, 0.637, 0.756, 0.969], back_near: [0.078, 0.505, 0.369, 0.927], front_near: [0.422, 0.567, 0.65, 0.924], body: [0.088, 0.405, 0.803, 0.893], head: [0.381, 0.028, 0.972, 0.599], head_open: [0.384, 0.031, 0.969, 0.606] },
    sambar_deer: { tail: [0.032, 0.481, 0.208, 0.688], back_far: [0.272, 0.85, 0.391, 0.962], front_far: [0.573, 0.8, 0.71, 0.975], back_near: [0.093, 0.522, 0.419, 0.95], front_near: [0.444, 0.684, 0.62, 0.969], body: [0.122, 0.494, 0.81, 0.897], head: [0.24, 0.028, 0.964, 0.634], head_open: [0.247, 0.031, 0.957, 0.634] },
    mud_crab: { body: [0.0531, 0.3344, 0.7375, 0.8063], claw: [0.625, 0.2375, 0.9781, 0.725], claw_far: [0.1812, 0.6844, 0.475, 0.9313], claw_open: [0.6031, 0.2156, 0.9781, 0.725], legs_far: [0.0313, 0.6594, 0.3875, 0.9281], legs_near: [0.5531, 0.6625, 0.9031, 0.9219] },
    kelong_crab: { legs_far: [0.028, 0.557, 0.334, 0.926], claw_far: [0.712, 0.533, 0.972, 0.939], legs_near: [0.538, 0.578, 0.828, 0.824], body: [0.05, 0.037, 0.947, 0.684], claw: [0.281, 0.619, 0.634, 0.963], claw_open: [0.281, 0.598, 0.65, 0.963] },
  };
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species', `${id} is rigged`);
    assert.deepEqual(Object.keys(BOX[id]).sort(), [...rig.files].sort(), `${id} layers match the measured boxes`);
    const sizes = new Set(rig.files.map((n) => webpSize(readFileSync(fileURLToPath(new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url)))).join('x')));
    assert.equal(sizes.size, 1, `${id} layers share one canvas`);
    const [w, h] = [...sizes][0].split('x').map(Number);
    assert.ok(Math.max(w, h) === 320 && Math.min(w, h) > 100, `${id} canvas is sized like the other species rigs`);
    for (const n of rig.order) {
      const [x0, y0, x1, y1] = BOX[id][n], [px, py] = rig.parts[n].piv;
      assert.ok(px >= x0 && px <= x1 && py >= y0 && py <= y1, `${id} ${n} joint sits inside the part`);
      const alt = rig.parts[n].alt;
      if (alt) { const [a0, b0, a1, b1] = BOX[id][alt]; assert.ok(px >= a0 && px <= a1 && py >= b0 && py <= b1, `${id} ${alt} turns about the same joint`); }
    }
    // The plan gives every moving part a motion (the body and the face swap stay still).
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
    assert.equal(!!rig.body, plan === 'plant', `${id} sways as a whole only on the plant plan`);
  }
});

test('new-skills art pack: Diving, Construction, Hawkering and Archaeology wear their own pictures', async () => {
  const { itemIconSVG, skillIconSVG } = await import('../src/render/icons.js');
  const { ITEMS } = await import('../src/data/items.js');
  const { DIG_SITES } = await import('../src/data/archaeology.js');
  const { worldArt, townArt } = await import('../src/render/sprites.js');
  const { petArtSrc } = await import('../src/render/petsprite.js');
  for (const s of ['diving', 'construction', 'hawkering', 'archaeology']) {
    assert.match(skillIconSVG(s, 20), new RegExp(`assets/icons/skill-${s}\\.webp`), `${s} has its painted icon`);
    assert.equal(petArtSrc(`pet_${s}`), `assets/creatures/pets/pet_${s}.webp`, `pet_${s} has its own picture`);
  }
  // Every encrusted relic has a sticker of its own (not its restored one under a crust tint), as do the restored ones.
  const relics = Object.keys(ITEMS).filter((id) => id.startsWith('encrusted_'));
  assert.equal(relics.length, DIG_SITES.length * 3);
  for (const id of [...relics, ...relics.map((r) => r.slice('encrusted_'.length)), 'seashell', 'plank', 'brick', 'bronze_nails', 'teh_tarik', 'trowel', 'eternal_trowel']) {
    const html = itemIconSVG(id, 24);
    assert.ok(html.includes(`assets/icons/item-${id}.webp`) && !html.includes('filter:'), `${id} has its own untinted sticker`);
  }
  // Reefs, dig sites and the bench are painted; the stations no longer borrow (and tint) another object's picture.
  for (const [id, d] of Object.entries(OBJECTS).filter(([, d]) => ['dive', 'dig', 'restore'].includes(d.type))) assert.ok(worldArt().has(`obj-${id}`), `${id} (${d.type}) has its picture`);
  for (const id of ['sawmill', 'kiln', 'workbench', 'home_workbench', 'home_parlour', 'home_bed', 'home_altar', 'home_bank', 'home_portal', 'hawker_counter']) {
    assert.ok(worldArt().has(`obj-${id}`) && !OBJECTS[id].art && !OBJECTS[id].tint, `${id} wears its own picture`);
  }
  assert.ok(townArt().has('museum_curator'), 'Curator Siti has her picture');
});

test('December batch 01: Transit Road, the seven skills, the songbirds and the farm animals wear their paintings', async () => {
  const { readdirSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const { skillIconSVG, birdIconSVG, birdArt } = await import('../src/render/icons.js');
  const { speciesArt, townArt, drawWorldPicture } = await import('../src/render/sprites.js');
  const { SONGBIRDS } = await import('../src/data/songbirds.js');
  const { FARM_ART, farmArtSrc, drawPen } = await import('../src/render/penart.js');
  const { FARMS } = await import('../src/data/kampongkeeping.js');
  const icons = new Set(readdirSync(fileURLToPath(new URL('../assets/icons/', import.meta.url))));
  for (const s of ['beekeeping', 'kampong_keeping', 'enchanting', 'tinkering', 'orchids', 'wau', 'songbirds']) {
    assert.ok(icons.has(`skill-${s}.webp`), `skill-${s}.webp`);
    assert.match(skillIconSVG(s, 20), new RegExp(`assets/icons/skill-${s}\\.webp`), `${s} has its painted icon`);
  }
  // Every songbird has its portrait, and the portraits on disk are all registered.
  const birds = new Set([...icons].filter((f) => f.startsWith('bird-')).map((f) => f.slice(5, -5)));
  assert.deepEqual([...birdArt()].sort(), [...birds].sort(), 'bird portraits in lock-step with assets/icons/bird-*.webp');
  for (const b of SONGBIRDS) assert.match(birdIconSVG(b.id), new RegExp(`assets/icons/bird-${b.id}\\.webp`), b.id);
  // Rain-Tree Verge's monsters and Transit Road's townsfolk stop borrowing.
  for (const f of ['puddle_wisp', 'lantern_moth', 'verge_boar']) assert.ok(speciesArt().has(f), f);
  for (const id of ['transit_hawker', 'transit_caretaker', 'transit_mapmaker']) assert.ok(townArt().has(id), id);
  // The duck and the sheep: their own folder in lock-step with FARM_ART, and only for the pens without a creature.
  const farm = new Set(readdirSync(fileURLToPath(new URL('../assets/creatures/farm/', import.meta.url))).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5)));
  assert.deepEqual([...farm].sort(), [...FARM_ART].sort());
  assert.deepEqual(FARMS.filter((f) => !f.npc).map((f) => f.id).sort(), ['ducks', 'sheep']);
  const ctx = makeCtx(), drawn = [];
  ctx.drawImage = (img) => drawn.push(img.src);
  drawPen(ctx, {}, 50, 50, 0, 'hungry', FARMS.find((f) => f.id === 'sheep'));
  assert.deepEqual(drawn, [], 'headless: the drawn sheep');
  globalThis.Image = class { constructor() { this.complete = true; this.naturalWidth = 256; this.naturalHeight = 256; } };
  try {
    drawPen(ctx, {}, 50, 50, 0, 'hungry', FARMS.find((f) => f.id === 'sheep'));
    drawPen(ctx, {}, 50, 50, 0, 'hungry', FARMS.find((f) => f.id === 'ducks'));
    assert.deepEqual(drawn, [farmArtSrc('sheep'), farmArtSrc('kampong_duck')]);
    // The raincap trail's two states are world pictures, drawn by key once loaded.
    drawn.length = 0;
    for (const k of ['obj-raincap_patch-0', 'obj-raincap_patch-1']) assert.ok(drawWorldPicture(ctx, k, 50, 63), k);
    assert.equal(drawn.length, 2);
  } finally { delete globalThis.Image; }
});

test('December batch 04 species rigs (RS151-RS160): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { civet: 'quad', mosquito: 'flier', stray_dog: 'quad', smooth_otter: 'quad', swamp_slime: 'float',
    praying_mantis: 'biped', pontianak: 'float', monitor_lizard: 'quad', toyol: 'biped', will_o_wisp: 'float' };
  // The alternate picture each one swaps in to attack (or, for the mosquito, to beat its wings down).
  const ALT = { civet: ['head_open'], mosquito: ['wing_far_down', 'wing_near_down'], stray_dog: ['head_open'], smooth_otter: ['head_open'],
    swamp_slime: ['face_attack'], praying_mantis: ['head_attack'], pontianak: ['face_attack'], monitor_lizard: ['head_open'], toyol: ['head_attack'], will_o_wisp: ['face_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 66, 'all 66 delivered parts are used');
  // Every rig drawn before this batch still stands on its canvas's bottom edge.
  assert.equal(CREATURE_RIGS.wild_boar.ground, 1);
});

test('December batch 05 species rigs (RS161-RS170): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { water_monitor: 'quad', grey_heron: 'biped', mudskipper: 'swim', river_otter: 'swim', field_rat: 'quad',
    sun_bear: 'biped', water_buffalo: 'quad', wild_hornet: 'flier', kancil: 'quad', house_crow: 'biped' };
  const ALT = { water_monitor: ['head_open'], grey_heron: ['head_attack'], mudskipper: ['head_attack'], river_otter: ['head_attack'], field_rat: ['head_open'],
    sun_bear: ['head_attack'], water_buffalo: ['head_open'], wild_hornet: ['wing_far_down', 'wing_near_down'], kancil: ['head_open'], house_crow: ['head_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => n !== 'body')) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
    // The swimmers bob and pitch as a whole on the shared swim plan; the rest move only their parts.
    assert.equal(!!rig.body, plan === 'swim', `${id} moves as a whole only on the swim plan`);
  }
  assert.equal(parts, 73, 'all 73 delivered parts are used');
});

test('December batch 06 species rigs (RS171-RS180): every painted part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { scarecrow: 'biped', malayan_tapir: 'quad', kunang_kunang: 'flier', lumpur_slime: 'float', mangrove_terrapin: 'quad',
    dugong: 'swim', javan_myna: 'biped', weaver_ant: 'crawl', shore_pit_viper: 'slither', moon_jellyfish: 'float' };
  const ALT = { scarecrow: ['head_attack'], malayan_tapir: ['head_open'], kunang_kunang: ['wing_far_down', 'wing_near_down'], lumpur_slime: ['face_attack'],
    mangrove_terrapin: ['head_open'], dugong: ['head_attack'], javan_myna: ['head_attack'], weaver_ant: ['claw_open'], shore_pit_viper: ['head_attack'], moon_jellyfish: ['face_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  // The terrapin's and the pit viper's tails were delivered as empty layers: they are left out, not drawn as blanks.
  for (const id of ['mangrove_terrapin', 'shore_pit_viper']) {
    assert.ok(!CREATURE_RIGS[id].files.includes('tail'), `${id} has no empty tail layer`);
    assert.ok(!existsSync(new URL(`../assets/creatures/species/rig/${id}_tail.webp`, import.meta.url)), `${id}_tail.webp is not shipped`);
  }
  assert.equal(parts, 57, 'all 57 painted parts are used');
  // The firefly's wings stand on either side of it, so they beat as a mirrored pair.
  const { wing_near: near, wing_far: far } = CREATURE_RIGS.kunang_kunang.parts;
  for (const t of [100, 900, 1700]) assert.ok(near.swing(t, {}) * far.swing(t - 0.4 / 0.04, {}) <= 0, 'kunang-kunang wings mirror each other');
});

test('December batch 07 species rigs (RS181-RS190): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { merlion_whelp: 'swim', estuarine_stingray: 'float', common_birdwing: 'flier', colugo: 'flier', plantain_squirrel: 'quad',
    oriental_whip_snake: 'slither', fiddler_crab: 'crawl', red_junglefowl: 'biped', toman_snakehead: 'swim', tiger_cub: 'quad' };
  const ALT = { merlion_whelp: ['head_attack'], estuarine_stingray: ['face_attack'], common_birdwing: ['wing_far_down', 'wing_near_down'], colugo: ['wing_far_down', 'wing_near_down'],
    plantain_squirrel: ['head_open'], oriental_whip_snake: ['head_attack'], fiddler_crab: ['claw_open'], red_junglefowl: ['head_attack'], toman_snakehead: ['head_attack'], tiger_cub: ['head_open'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 62, 'all 62 delivered parts are used');
  // The butterfly's and the colugo's wings spread either side of them: a mirrored pair, swinging less than a bird's.
  for (const [id, speed] of [['common_birdwing', 0.016], ['colugo', 0.01]]) {
    const { wing_near: near, wing_far: far } = CREATURE_RIGS[id].parts;
    for (const t of [100, 900, 1700]) {
      assert.ok(near.swing(t, {}) * far.swing(t - 0.4 / speed, {}) <= 1e-12, `${id} wings mirror each other`);
      assert.ok(Math.abs(near.swing(t, {})) <= 0.45 * 0.5 + 1e-9, `${id} near wing keeps to a gentle beat`);
    }
  }
});

test('December batch 08 species rigs (RS191-RS200): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { paradise_tree_snake: 'slither', changeable_lizard: 'quad', sentosa_peafowl: 'biped', forest_scorpion: 'crawl', strangler_fig: 'float',
    rock_pigeon: 'biped', hantu_air: 'float', archerfish: 'swim', sandcastle_golem: 'biped', laksa_slime: 'float' };
  const ALT = { paradise_tree_snake: ['head_attack'], changeable_lizard: ['head_open'], sentosa_peafowl: ['head_attack'], forest_scorpion: ['claw_open'], strangler_fig: ['face_attack'],
    rock_pigeon: ['head_attack'], hantu_air: ['face_attack'], archerfish: ['head_attack'], sandcastle_golem: ['head_attack'], laksa_slime: ['face_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 63, 'all 63 delivered parts are used');
});

test('December batch 09 species rigs (RS201-RS210): every painted part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { mud_lobster: 'crawl', kopitiam_cockroach: 'biped', hermit_crab: 'crawl', milky_stork: 'biped', tunnel_centipede: 'slither',
    spotted_seahorse: 'swim', dairy_goat: 'quad', malayan_porcupine: 'quad', bullfrog: 'quad', white_bellied_sea_eagle: 'biped' };
  const ALT = { mud_lobster: ['claw_open'], kopitiam_cockroach: ['head_attack'], hermit_crab: ['claw_open'], milky_stork: ['head_attack'], tunnel_centipede: ['head_attack'],
    spotted_seahorse: ['head_attack'], dairy_goat: ['head_open'], malayan_porcupine: ['head_open'], bullfrog: ['head_open'], white_bellied_sea_eagle: ['head_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  // The seahorse's far fin and the porcupine's tail were delivered as empty layers: left out, not drawn as blanks.
  for (const [id, n] of [['spotted_seahorse', 'arm_far'], ['malayan_porcupine', 'tail']]) {
    assert.ok(!CREATURE_RIGS[id].files.includes(n), `${id} has no empty ${n} layer`);
    assert.ok(!existsSync(new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url)), `${id}_${n}.webp is not shipped`);
  }
  assert.equal(parts, 68, 'all 68 painted parts are used');
});

test('December batch 10 species rigs (RS211-RS220): every painted part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { slag_slime: 'float', paddy_locust: 'biped', runaway_cassowary: 'biped', pelesit: 'quad', temasek_guardian: 'biped',
    pitcher_plant: 'plant', bronze_warrior: 'biped', asian_koel: 'biped', orchid_mantis: 'biped', slow_loris: 'quad' };
  const ALT = { slag_slime: ['face_attack'], paddy_locust: ['head_attack'], runaway_cassowary: ['head_attack'], pelesit: ['head_open'], temasek_guardian: ['head_attack'],
    pitcher_plant: ['head_attack'], bronze_warrior: ['head_attack'], asian_koel: ['head_attack'], orchid_mantis: ['head_attack'], slow_loris: ['head_open'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  // The pitcher plant sways as a whole on the plant plan, as the carnivorous plant does; the others move only their parts.
  assert.ok(CREATURE_RIGS.pitcher_plant.body && CREATURE_RIGS.pitcher_plant.parts.head.grow, 'the pitcher sways and swells to snap');
  // The cassowary's near wing was delivered as an empty layer: left out, not drawn as a blank.
  assert.ok(!CREATURE_RIGS.runaway_cassowary.files.includes('arm_near'));
  assert.ok(!existsSync(new URL('../assets/creatures/species/rig/runaway_cassowary_arm_near.webp', import.meta.url)));
  assert.equal(parts, 67, 'all 67 painted parts are used');
});

test('December batch 11 species rigs (RS221-RS230): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { bajang: 'quad', ghost_crab: 'crawl', wild_arowana: 'swim', ancient_naga: 'slither', ruin_wraith: 'float',
    hyacinth_tangle: 'float', blackwater_ghoul: 'biped', polong: 'biped', hantu_laut: 'float', crimson_sunbird: 'flier' };
  const ALT = { bajang: ['head_open'], ghost_crab: ['claw_open'], wild_arowana: ['head_attack'], ancient_naga: ['head_attack'], ruin_wraith: ['face_attack'],
    hyacinth_tangle: ['face_attack'], blackwater_ghoul: ['head_attack'], polong: ['head_attack'], hantu_laut: ['face_attack'], crimson_sunbird: ['wing_far_down', 'wing_near_down'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 64, 'all 64 delivered parts are used');
  // The sunbird's wings both rise behind its back, so they beat the same way (no mirrored see-saw).
  const { wing_near: near, wing_far: far } = CREATURE_RIGS.crimson_sunbird.parts;
  for (const t of [100, 900, 1700]) assert.ok(near.swing(t, {}) * far.swing(t - 0.4 / 0.04, {}) >= -1e-12, 'crimson sunbird wings beat together');
});

test('December batch 12 species rigs (RS231-RS240): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { supertree_vine: 'float', hantu_kum_kum: 'biped', langsuir: 'float', atlas_moth: 'flier', mambang_kuning: 'biped',
    black_panther: 'quad', spitting_cobra: 'slither', mud_golem: 'biped', jinn: 'float', bunker_bat: 'flier' };
  const ALT = { supertree_vine: ['face_attack'], hantu_kum_kum: ['head_attack'], langsuir: ['face_attack'], atlas_moth: ['wing_far_down', 'wing_near_down'], mambang_kuning: ['head_attack'],
    black_panther: ['head_open'], spitting_cobra: ['head_attack'], mud_golem: ['head_attack'], jinn: ['face_attack'], bunker_bat: ['wing_far_down', 'wing_near_down'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.85 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 63, 'all 63 delivered parts are used');
  // The moth's and the bat's wings spread either side of them: a mirrored pair, not a see-saw.
  for (const [id, speed] of [['atlas_moth', 0.012], ['bunker_bat', 0.026]]) {
    const { wing_near: near, wing_far: far } = CREATURE_RIGS[id].parts;
    for (const t of [100, 900, 1700]) assert.ok(near.swing(t, {}) * far.swing(t - 0.4 / speed, {}) <= 1e-12, `${id} wings mirror each other`);
  }
});

test('December batch 13 species rigs (RS241-RS250): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { storm_drake: 'flier', coney_island_cow: 'quad', celestial_qilin: 'quad', jembalang: 'biped', banded_krait: 'slither',
    spotted_wood_owl: 'biped', casuarina_dryad: 'float', coconut_crab: 'crawl', oarfish: 'swim', garuda_fledgling: 'flier' };
  const ALT = { storm_drake: ['wing_far_down', 'wing_near_down'], coney_island_cow: ['head_open'], celestial_qilin: ['head_open'], jembalang: ['head_attack'], banded_krait: ['head_attack'],
    spotted_wood_owl: ['head_attack'], casuarina_dryad: ['face_attack'], coconut_crab: ['claw_open'], oarfish: ['head_attack'], garuda_fledgling: ['wing_far_down', 'wing_near_down'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.85 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 62, 'all 62 delivered parts are used');
  // The oarfish rig is the ordinary oarfish family's: the Abyssal Oarfish boss has its own
  // boss rig (batch 16, BR2), never these species parts.
  assert.notEqual(CREATURE_RIGS.abyssal_oarfish?.kind, 'species', 'the Abyssal Oarfish boss is not drawn with the oarfish parts');
  assert.ok(!CREATURE_RIGS.abyssal_oarfish?.files.includes('body'), 'its rig is its own boss parts');
  // The drake's wings beat together on one side; the fledgling's mirror each other either side.
  const wings = (id) => CREATURE_RIGS[id].parts;
  for (const t of [100, 900, 1700]) {
    assert.ok(wings('storm_drake').wing_near.swing(t, {}) * wings('storm_drake').wing_far.swing(t - 0.4 / 0.013, {}) >= -1e-12, 'storm drake wings beat together');
    assert.ok(wings('garuda_fledgling').wing_near.swing(t, {}) * wings('garuda_fledgling').wing_far.swing(t - 0.4 / 0.016, {}) <= 1e-12, 'garuda fledgling wings mirror each other');
  }
});

test('December batch 15 species rigs (RS261-RS270): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { rebar_golem: 'biped', excavator_crab: 'crawl', minyak_shade: 'float', concrete_golem: 'biped', typhoon_wisp: 'float',
    majapahit_revenant: 'biped', todak: 'swim', keris_spirit: 'float', cloud_koi: 'swim', jade_hare: 'biped' };
  const ALT = { rebar_golem: ['head_attack'], excavator_crab: ['claw_open'], minyak_shade: ['face_attack'], concrete_golem: ['head_attack'], typhoon_wisp: ['face_attack'],
    majapahit_revenant: ['head_attack'], todak: ['head_attack'], keris_spirit: ['face_attack'], cloud_koi: ['head_attack'], jade_hare: ['head_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 66, 'all 66 delivered parts are used');
});

test('December batch 16 RS271: the phoenix chick walks on its own parts, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const rig = CREATURE_RIGS.phoenix_chick;
  assert.ok(rig && rig.kind === 'species' && rigIds().includes('phoenix_chick'), 'the phoenix chick is rigged');
  assert.ok(speciesArt().has('phoenix_chick'), 'it keeps its painted still');
  assert.ok(rig.ground > 0.9 && rig.ground < 1);
  assert.deepEqual([...rig.files].sort(), ['arm_far', 'arm_near', 'body', 'cape', 'head', 'head_attack', 'leg_far', 'leg_near']);
  for (const n of rig.files) {
    const url = new URL(`../assets/creatures/species/rig/phoenix_chick_${n}.webp`, import.meta.url);
    assert.ok(existsSync(url), `phoenix_chick_${n}.webp ships`);
    assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512]);
  }
  assert.equal(rig.parts.head.alt, 'head_attack');
  for (const n of rig.order.filter((n) => n !== 'body')) assert.ok(rig.parts[n].swing, `phoenix_chick ${n} moves (biped)`);
});

test('December batch 16 BR2: the Abyssal Oarfish boss moves on its own parts', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, rigKind, rigParts, rigPivot } = await import('../src/render/sprites.js');
  const { ALL_BOSS_IDS, FIELD_BOSS_IDS, STARTER_BOSS_IDS, WILDLIFE_BOSS_IDS } = await import('../src/data/npcs.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const id = 'abyssal_oarfish';
  assert.ok(rigIds().includes(id) && rigKind(id) === 'boss', 'the Abyssal Oarfish has a boss rig');
  // Each layer's painted box on the shared 512px canvas (fractions), measured from the delivered parts.
  const BOX = { base: [0.225, 0.314, 0.812, 0.826], head: [0.096, 0.09, 0.904, 0.752], head_roar: [0.1, 0.08, 0.904, 0.752], limb: [0.338, 0.346, 0.682, 0.57],
    limb2: [0.332, 0.475, 0.758, 0.693], limb_strike: [0.295, 0.338, 0.703, 0.564], tail: [0.113, 0.664, 0.82, 0.92] };
  assert.deepEqual([...rigParts(id)].sort(), Object.keys(BOX).sort(), 'it ships the seven delivered parts');
  for (const n of rigParts(id)) {
    const url = new URL(`../assets/creatures/bosses/rig/${id}_${n}.webp`, import.meta.url);
    assert.ok(existsSync(url), `${id}_${n}.webp ships`);
    assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
    const [x, y] = rigPivot(id, n), b = BOX[n];
    assert.ok(x >= b[0] - 0.02 && x <= b[2] + 0.02 && y >= b[1] - 0.02 && y <= b[3] + 0.02, `${id} ${n} joint inside its part`);
  }
  const rig = CREATURE_RIGS[id];
  assert.equal(rig.parts.head.alt, 'head_roar', 'it roars');
  assert.equal(rig.parts.limb.alt, 'limb_strike', 'its fin strikes');
  assert.ok(rig.body && rig.ground > 0.9 && rig.ground < 1, 'the eel body bobs as a whole and stands on its foot line');
  assert.ok(rig.body(1000, {}).dy !== rig.body(1400, {}).dy, 'it bobs while it idles');
  // The starter (BS-02) and wildlife (BS-03) bosses got their own parts in the
  // December deliveries, so now every boss moves on a boss rig.
  // Four wildlife bosses added in #1157 have a painting but no parts yet;
  // they glide as one sticker until their rig art is delivered.
  const awaitingRig = new Set(['sultan_of_figs', 'monsoon_kite', 'jasper_dharma', 'moonvine_empress']);
  for (const b of [...STARTER_BOSS_IDS, ...WILDLIFE_BOSS_IDS]) {
    if (!awaitingRig.has(b)) assert.equal(rigKind(b), 'boss', `${b} moves on its own parts`);
  }
  assert.deepEqual(new Set(ALL_BOSS_IDS.filter((b) => rigKind(b) !== 'boss')), awaitingRig, 'every other active boss moves on a boss rig');
  const { FIELD_BOSS_ART } = await import('../src/data/fieldEncounters.js');
  const bare = FIELD_BOSS_IDS.filter((b) => rigKind(b) !== 'boss');
  // Lair variants of the bosses awaiting rig art glide as one sticker too.
  const expected = new Set([...FIELD_BOSS_ART, ...[...awaitingRig].map((b) => `lair_${b}`)]);
  assert.deepEqual(new Set(bare), expected, 'retired lair variants with their own paintings use whole-sticker animation');
});

test('December batch 14 species rigs (RS251-RS260): every part ships, on the sheet canvas, standing on the still\'s foot line', async () => {
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  const PLAN = { giant_clam: 'float', hawksbill_turtle: 'quad', duyung: 'swim', binturong: 'quad', orangutan: 'biped',
    great_argus: 'biped', rift_wyvern: 'quad', jenglot: 'biped', rift_toyol: 'biped', void_eel: 'slither' };
  const ALT = { giant_clam: ['face_attack'], hawksbill_turtle: ['head_open'], duyung: ['head_attack'], binturong: ['head_open'], orangutan: ['head_attack'],
    great_argus: ['head_attack'], rift_wyvern: ['head_open'], jenglot: ['head_attack'], rift_toyol: ['head_attack'], void_eel: ['head_attack'] };
  let parts = 0;
  for (const [id, plan] of Object.entries(PLAN)) {
    const rig = CREATURE_RIGS[id];
    assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} is rigged`);
    assert.ok(speciesArt().has(id), `${id} keeps its painted still (drawn while the parts load, and headless)`);
    assert.ok(rig.ground > 0.9 && rig.ground < 1, `${id} stands on its canvas's foot line`);
    for (const n of rig.files) {
      const url = new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url);
      assert.ok(existsSync(url), `${id}_${n}.webp ships`);
      assert.deepEqual(webpSize(readFileSync(fileURLToPath(url))), [512, 512], `${id}_${n} is on the sheet's canvas`);
      parts++;
    }
    assert.deepEqual(rig.order.filter((n) => rig.parts[n].alt).map((n) => rig.parts[n].alt).sort(), [...ALT[id]].sort(), `${id} swaps in its alternates`);
    for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves (${plan})`);
  }
  assert.equal(parts, 67, 'all 67 delivered parts are used');
});

test('December artwork part 4: the wildlife variants wear their own painting and parts; ranked monsters a badge', async () => {
  const { WILDLIFE } = await import('../src/data/wildlife.js');
  const { getNpc, MONSTER_RANKS, rankOf } = await import('../src/data/npcs.js');
  const { CREATURE_RIGS } = await import('../src/render/creatureRigs.js');
  const { creatureCastImage, portraitFor, rigIds, speciesArt } = await import('../src/render/sprites.js');
  const { RANK_BADGES, rankBadgeHTML, rankBadgeSrc } = await import('../src/render/rankart.js');
  const { bossBarModel } = await import('../src/ui/bossbar.js');
  const { codexEntryHTML, codexRowHTML } = await import('../src/ui/codexui.js');
  const { readdirSync, readFileSync, existsSync } = await import('node:fs');
  const { fileURLToPath } = await import('node:url');
  // MO-1 and RS-290 to RS-304: each variant keeps its family (bestiary, loot) and is drawn as itself.
  const variants = WILDLIFE.flatMap((w) => w.forms.filter(([id]) => id !== w.family).map(([id]) => [id, w.family]));
  assert.equal(variants.length, 15);
  globalThis.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; } };
  try {
    for (const [id, family] of variants) {
      const def = getNpc(id), rig = CREATURE_RIGS[id];
      assert.equal(def.family, family, `${id} still belongs to the ${family} family`);
      assert.equal(def.artFamily, id, `${id} has an art family of its own`);
      assert.equal(getNpc(family).artFamily, undefined, `${family} keeps its own picture`);
      assert.ok(speciesArt().has(id), `${id} has its painting`);
      const pr = portraitFor(id, def);
      assert.equal(pr.src.split('?')[0], `assets/creatures/species/${id}.webp`, `${id}'s portrait is its own`);
      assert.ok(!pr.tint, `${id} is not recoloured`);
      assert.equal(creatureCastImage(id, def).src.split('?')[0], `assets/creatures/species/${id}.webp`, `${id} is drawn from its own painting`);
      assert.ok(rig && rig.kind === 'species' && rigIds().includes(id), `${id} moves on its own parts`);
      assert.equal(rig.plan, CREATURE_RIGS[family].plan, `${id} moves like a ${family}`);
      assert.ok(rig.ground > 0.85 && rig.ground < 1, `${id} stands on its canvas's foot line`);
      for (const n of rig.files) assert.ok(existsSync(new URL(`../assets/creatures/species/rig/${id}_${n}.webp`, import.meta.url)), `${id}_${n}.webp ships`);
      for (const n of rig.order.filter((n) => !['body', 'face'].includes(n))) assert.ok(rig.parts[n].swing, `${id} ${n} moves`);
    }
  } finally { delete globalThis.Image; }
  // RK-1: one badge per rank name prefix, in lock-step with assets/icons/rank-*.webp.
  const icons = fileURLToPath(new URL('../assets/icons/', import.meta.url));
  const onDisk = readdirSync(icons).filter((f) => /^rank-.+\.webp$/.test(f)).map((f) => f.slice(5, -5));
  assert.deepEqual([...onDisk].sort(), [...RANK_BADGES].sort());
  assert.deepEqual(RANK_BADGES, MONSTER_RANKS.map((p) => p.toLowerCase()));
  assert.equal(RANK_BADGES.length, 11, 'Young to Divine');
  for (const r of RANK_BADGES) assert.deepEqual(webpSize(readFileSync(`${icons}rank-${r}.webp`)), [128, 128], r);
  // The rank comes from the name prefix, read against the family.
  assert.equal(rankOf(getNpc('young_rat')), 'young');
  assert.equal(rankOf(getNpc('dire_rat')), 'dire');
  assert.equal(rankOf(getNpc('wild_wild_boar')), 'wild');
  assert.equal(rankOf(getNpc('divine_imp')), 'divine');
  for (const id of ['rat', 'wild_boar', 'ancient_naga', 'celestial_qilin', 'dusktail_civet', 'chilli_crab']) assert.equal(rankOf(getNpc(id)), '', `${id} has no rank`);
  assert.match(rankBadgeHTML('dire'), /<img class="rank-badge" src="assets\/icons\/rank-dire\.webp"[^>]*onerror="this\.remove\(\)"/);
  assert.equal(rankBadgeHTML(''), '');
  assert.equal(rankBadgeSrc('elder'), 'assets/icons/rank-elder.webp');
  // It shows before the name on the battle bar and in the Codex (once one is defeated).
  const g = headlessGame();
  const foe = g.npcs.find((n) => n.attackable && !n.def.boss && rankOf(n.def));
  assert.ok(foe, 'a ranked monster lives in the world');
  assert.equal(bossBarModel(g, foe).rank, rankOf(foe.def));
  const plain = g.npcs.find((n) => n.attackable && !n.def.boss && !rankOf(n.def));
  assert.equal(bossBarModel(g, plain).rank, '');
  assert.ok(!codexRowHTML(g, 'dire_rat').includes('rank-badge'), 'an undiscovered monster keeps its secret');
  g.kills.dire_rat = 1;
  assert.ok(codexRowHTML(g, 'dire_rat').includes(`${rankBadgeHTML('dire')}Dire Rat`));
  assert.ok(codexEntryHTML(g, 'dire_rat').includes(`${rankBadgeHTML('dire')}Dire Rat`));
});

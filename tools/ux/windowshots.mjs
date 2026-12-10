// Design screenshots: boot the game, open every window and screenshot it, so a
// look can be compared before and after a change (docs/DESIGN.md, "Checking a change").
//   PORT=8931 node serve.mjs            (in another terminal)
//   node tools/ux/windowshots.mjs 8931 /tmp/shots [desktop|phone] [only,names]
// Desktop is 1440x900; phone is an iPhone 13 (390x844). It drives the game
// through window.SS (src/main.js), opening windows the way a player would.
// Needs Playwright with Chromium (not a dependency of the game: install it
// wherever you run this, or point NODE_PATH at a global copy).
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const req = createRequire(import.meta.url);
const { chromium } = req('playwright');

const [PORT, OUT, MODE_ARG, ONLY_ARG] = process.argv.slice(2);
const ONLY = ONLY_ARG ? new Set(ONLY_ARG.split(',')) : null;
mkdirSync(OUT, { recursive: true });

const HELP = `window.J = {
  nearest(id) { const p = SS.game.player; let b = null, bd = Infinity; for (const o of SS.game.world.objects) { if (o.objId !== id) continue; const d = (o.x - p.x) ** 2 + (o.y - p.y) ** 2; if (d < bd) { bd = d; b = o; } } return b; },
  place(x, y) { const g = SS.game, t = g._nearestFree?.(x, y) || { x, y }, p = g.player; p.stopNow?.(); p.clearAction?.(); p.x = p.tx = t.x; p.y = p.ty = t.y; p.progress = 0; p.moving = false; p.path = []; },
  next(id) { const o = J.nearest(id); if (!o) return null; for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, 1]]) { if (!SS.game.world.isBlocked(o.x + dx, o.y + dy)) { J.place(o.x + dx, o.y + dy); break; } } return o; },
  give(id, n = 1) { SS.game.inventory.add(id, n); SS.game.bus.emit('inventory'); },
  run(n) { for (let i = 0; i < n; i++) SS.game.update(600); },
};`;

async function boot(browser, mode) {
  const ctx = await browser.newContext(mode === 'phone'
    ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }
    : { viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.error(`[${mode}] page error:`, e.message));
  await page.goto(`http://localhost:${PORT}/`);
  await page.waitForSelector('#splash-enter', { state: 'visible', timeout: 90000 });
  await page.waitForTimeout(2500);
  const shot = (n) => page.screenshot({ path: `${OUT}/${mode}-${n}.png` });
  if (!ONLY || ONLY.has('splash')) await shot('splash');
  await page.click('#splash-enter');
  await page.waitForTimeout(1500);
  if (!ONLY || ONLY.has('splash')) await shot('class-picker');
  await page.click('.class-card[data-cls="rogue"]');
  await page.waitForTimeout(900);
  if (!ONLY || ONLY.has('splash')) await shot('class-spot');
  await page.click('.class-spot-go');
  await page.waitForTimeout(1500);
  if (!ONLY || ONLY.has('splash')) await shot('intro');
  await page.click('text=Skip', { timeout: 3000 }).catch(() => {});
  await page.waitForTimeout(1200);
  if (!ONLY || ONLY.has('splash')) await shot('first-hud');
  await page.keyboard.press('Escape');
  await page.evaluate(HELP);
  await page.evaluate(`(() => { SS.game.tipsOn = false; document.querySelectorAll('.tip-close').forEach((b) => b.click()); window.__origin = { x: SS.game.player.x, y: SS.game.player.y }; })()`);
  // A little progress so windows have something in them.
  await page.evaluate(`(() => { const g = SS.game; for (const s of ['woodcutting','mining','fishing','cooking','smithing','crafting']) g.skills.addXp?.(s, 2000);
    for (const [id, n] of [['coins', 5000], ['logs', 5], ['copper_ore', 4], ['tin_ore', 4], ['raw_anchovy', 3], ['iron_scimitar', 1], ['bronze_bar', 3], ['kaya_toast', 4]]) J.give(id, n); })()`);
  await page.waitForTimeout(800);
  return { ctx, page };
}

async function reset(page, mode) {
  await page.evaluate(`(() => { const ui = SS.ui, g = SS.game; try { ui.cmdSearch?.close?.(); } catch {} try { ui.closeModal(); } catch {} ui.hideContextMenu?.(); document.activeElement?.blur?.();
    try { SS.photo?.close?.(); } catch {}
    if (g.autoBattle) g.toggleAutoBattle(false);
    g.player.hp = g.maxHp(); g.player.alive = true; })()`);
  await page.keyboard.press('Escape').catch(() => {});
  await page.waitForTimeout(250);
}

// Open a side-panel tab the way a player does (phones fold the panel).
async function panel(page, tab, sub) {
  if (await page.evaluate(`document.getElementById('sidepanel').classList.contains('collapsed')`)) await page.click('#panel-tabs .tab-btn.active').catch(() => {});
  await page.waitForTimeout(200);
  if (!(await page.evaluate(`!!document.querySelector('#panel-tabs .tab-btn[data-view="${tab}"]')?.classList.contains('active')`))) await page.click(`#panel-tabs .tab-btn[data-view="${tab}"]`).catch((e) => console.log('tab click', e.message.split('\n')[0]));
  await page.waitForTimeout(250);
  if (sub && await page.locator(`.subtab-btn[data-view="${sub}"]:not(.active)`).count()) await page.click(`.subtab-btn[data-view="${sub}"]`).catch(() => {});
  await page.waitForTimeout(400);
}
async function fold(page, mode) {
  if (mode === 'phone') await page.evaluate(`SS.ui._collapseApply?.panel?.(true)`).catch(() => {});
}

const ev = (code) => async (page) => { await page.evaluate(code); };
const imp = (mod, call) => ev(`import('/src/ui/${mod}.js').then((m) => { ${call} })`);

const SHOTS = [
  ['hud', async () => {}],
  ['bag', async (p, m) => panel(p, 'inventory', 'inventory')],
  ['gear', async (p, m) => panel(p, 'inventory', 'equipment')],
  ['skills', async (p, m) => panel(p, 'skills')],
  ['combat', async (p, m) => panel(p, 'combat')],
  ['journal', async (p, m) => panel(p, 'quests')],
  ['settings', async (p, m) => panel(p, 'settings')],
  ['bag-menu', async (p, m) => { await panel(p, 'inventory', 'inventory'); const c = p.locator('#inventory-grid .inv-slot:not(.empty), #inventory-grid .item-cell').first(); await c.click({ button: m === 'phone' ? 'left' : 'right' }).catch(() => {}); await p.waitForTimeout(500); }],
  ['equip-best', async (p, m) => { await panel(p, 'inventory', 'equipment'); await p.locator('text=Equip best').first().click().catch((e) => console.log('equip-best', e.message.split('\n')[0])); await p.waitForTimeout(600); }],
  ['bank', ev(`SS.ui.openBank()`)],
  ['shop', ev(`SS.ui.openShop('general')`)],
  ['shop-hawker', ev(`SS.ui.openShop('hawker')`)],
  ['coin-purse', ev(`SS.ui.openCoinPurse?.('market')`)],
  ['worldmap', ev(`SS.ui.openWorldMap()`)],
  ['localmap', ev(`SS.ui.openLocalMap()`)],
  ['monster-codex', ev(`SS.ui.openBestiary()`)],
  ['monster-entry', ev(`SS.ui.openBestiary('chicken')`)],
  ['codex-items', async (p) => { await p.evaluate(`SS.ui.openBestiary()`); await p.waitForTimeout(500); await p.locator('#modal-body [data-view="items"], #modal-body button:has-text("Items")').first().click().catch((e) => console.log('items', e.message.split('\n')[0])); }],
  ['knowledge-codex', ev(`SS.ui.openCodex()`)],
  ['collection', imp('collectionui', 'm.openCollection(SS.ui)')],
  ['pets', imp('collectionui', "m.openCollection(SS.ui, 'pets')")],
  ['bossfinder', imp('bossfinderui', 'm.openBossFinder(SS.ui)')],
  ['arena', ev(`SS.ui.openArena()`)],
  ['skillguide', ev(`SS.ui.openSkillGuide('woodcutting')`)],
  ['skillguide-combat', ev(`SS.ui.openSkillGuide('attack')`)],
  ['lifeskills', ev(`SS.ui.openLifeSkills()`)],
  ['quickbar-edit', ev(`SS.ui.quickBar.openEdit()`)],
  ['search', ev(`SS.ui.cmdSearch.open('')`)],
  ['search-typed', ev(`SS.ui.cmdSearch.open('bank')`)],
  ['dialogue', ev(`(() => { const g = SS.game; const n = g.npcs.filter((x) => !x.def.attackable && x.def.dialogue !== undefined || x.npcId === 'hawker').sort((a,b)=>Math.hypot(a.x-g.player.x,a.y-g.player.y)-Math.hypot(b.x-g.player.x,b.y-g.player.y))[0] || g.npcs.find((x) => x.npcId === 'hawker'); SS.ui.openDialogue(n); })()`)],
  ['target', async (p) => { await p.evaluate(`(() => { const g = SS.game, p = g.player; const foe = g.npcs.filter((n) => n.alive && n.attackable && !n.def.boss).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]; J.place(foe.x + 1, foe.y); g.attackNpc(foe); J.run(3); g.player.hp = g.maxHp(); })()`); await p.waitForTimeout(800); }],
  ['boss', async (p) => { await p.evaluate(`(() => { const g = SS.game, p = g.player; const foe = g.npcs.filter((n) => n.alive && n.def.boss).sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y))[0]; J.place(foe.x + 2, foe.y); g.attackNpc(foe); for (let i = 0; i < 4; i++) { J.run(1); g.player.hp = g.maxHp(); } })()`); await p.waitForTimeout(900); }],
  ['xp', async (p) => { await p.evaluate(`(() => { const g = SS.game; g.skills.addXp('woodcutting', 40); g.bus.emit('xp', { skill: 'woodcutting', xp: 40 }); })()`); await p.waitForTimeout(300); }],
  ['levelup', async (p) => { await p.evaluate(`SS.ui.onLevelUp({ skill: 'woodcutting', level: 12 })`); await p.waitForTimeout(900); }],
  ['celebration', async (p) => { await p.evaluate(`SS.ui.showCelebration({ title: 'New unique!', name: 'Iron sword', itemId: 'iron_scimitar', detail: 'Added to your Collection log' })`); await p.waitForTimeout(900); }],
  ['banner', async (p) => { await p.evaluate(`SS.game.banner('<span class="big">Quest complete!</span>Rewards added to your bag')`); await p.waitForTimeout(700); }],
  ['notices', async (p) => { await p.evaluate(`(() => { const g = SS.game; g.msg('You get some logs.', 'loot'); g.msg('Your inventory is full.', 'system'); g.msg('A wild boar charges!', 'combat'); SS.ui.lane?.push?.({ text: 'A world event has begun nearby', icon: 'ui-map' }); })()`); await p.waitForTimeout(600); }],
  ['chat-open', async (p) => { await p.click('#chat-head, #chat-collapse').catch(() => {}); await p.waitForTimeout(500); }],
  ['gearcompare', imp('gearcompareui', "m.openGearComparison(SS.ui, 'iron_scimitar')")],
  ['cooking', ev(`SS.ui.openCookMenu(J.next('range') || J.next('fire'))`)],
  ['smelting', ev(`SS.ui.openSmeltMenu(J.next('furnace'))`)],
  ['smithing', ev(`SS.ui.openSmithMenu(J.next('anvil'))`)],
  ['crafting', ev(`SS.ui.openCraftMenu(J.nearest('crafting_table') || J.nearest('loom') || {})`)],
  ['home', ev(`SS.ui.openHome ? SS.ui.openHome() : import('/src/ui/homeui.js').then((m) => m.openHome(SS.ui))`)],
  ['hawker-stall', ev(`SS.ui.openHawker()`)],
  ['photomode', async (p) => { await p.evaluate(`(SS.photo || window.__photo)?.open?.()`); await p.keyboard.press('p').catch(() => {}); await p.waitForTimeout(800); }],
  ['grave', async (p) => { await p.evaluate(`(() => { const g = SS.game; g.playerDeath(); })()`); await p.waitForTimeout(900); }],
  ['grave-window', async (p) => { await p.evaluate(`(() => { const g = SS.game; J.run(12); g.player.hp = g.maxHp(); SS.ui.playHud.openGrave(); })()`); await p.waitForTimeout(700); }],
  ['autobattle-settings', ev(`SS.ui.openAutoSettings()`)],
  ['objective-picker', ev(`SS.ui.openObjectivePicker()`)],
  ['mastery', ev(`SS.ui.openMastery()`)],
  ['improve-gear', ev(`SS.ui.openImproveGear()`)],
  ['perks', ev(`SS.ui.openPerks()`)],
  ['life-perks', ev(`SS.ui.openLifePerks()`)],
  ['class-perks', ev(`SS.ui.openClassPerks()`)],
  ['keyboard', ev(`SS.ui.openKeyboardGuide()`)],
  ['export-save', ev(`SS.ui.openExportSave()`)],
  ['slayer', ev(`SS.ui.openSlayerMaster(SS.game.npcs.find((n) => /slayer/.test(n.npcId)) || SS.game.npcs[0])`)],
  ['transport', ev(`SS.ui.openTransport(J.nearest('mrt_station') || SS.game.world.objects.find((o) => o.def.type === 'transport'))`)],
  ['offering', ev(`SS.ui.openOfferingShrine()`)],
  ['report', ev(`SS.ui.openReport()`)],
  ['loadouts', imp('loadoutui', 'm.openLoadouts(SS.ui)')],
  ['dismantle', imp('salvageui', 'm.openDismantle(SS.ui)')],
  ['contracts', imp('lifeskillui', 'm.openSkillContracts(SS.ui)')],
  ['ranks', imp('ranksui', 'm.openRanksGuide(SS.ui)')],
  ['first-journey', ev(`SS.ui.openFirstJourney()`)],
  ['style-choice', ev(`SS.ui.openStyleChoice()`)],
  ['museum', imp('museumui', 'm.openMuseum(SS.ui)')],
  ['gearguide', ev(`SS.ui.openGearGuide('weapon')`)],
  ['context-world', async (p, m) => { const vp = p.viewportSize(); if (m === 'phone') return; await p.mouse.click(vp.width / 2 + 40, vp.height / 2 + 40, { button: 'right' }); await p.waitForTimeout(500); }],
];

const browser = await chromium.launch();
try {
  for (const mode of (MODE_ARG && MODE_ARG !== 'both' ? [MODE_ARG] : ['desktop', 'phone'])) {
    const { ctx, page } = await boot(browser, mode);
    for (const [name, run] of SHOTS) {
      if (ONLY && !ONLY.has(name)) continue;
      try {
        await reset(page, mode);
        if (!['bag', 'gear', 'skills', 'combat', 'journal', 'settings', 'bag-menu', 'equip-best'].includes(name)) await fold(page, mode);
        await run(page, mode);
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${OUT}/${mode}-${name}.png` });
        const title = await page.evaluate(`SS.ui.modal?.title || ''`);
        console.log(`[${mode}] ${name} ok ${title}`);
      } catch (e) { console.log(`[${mode}] ${name} FAILED ${e.message.split('\n')[0]}`); }
    }
    await ctx.close();
  }
} finally { await browser.close(); }

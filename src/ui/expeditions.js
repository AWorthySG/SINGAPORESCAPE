import { expeditionModels } from './combatModels.js';
import { raidCampaignPanel } from './raidCampaign.js';
import { cancelGameFrame, requestGameFrame } from '../core/loop-controller.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { EXPEDITIONS, EXPEDITION_TIERS } from '../data/expeditions.js';
import { TOWN_RAIDS, SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { OVERSEAS_CREATURES } from '../data/overseasCreatures.js';
import { getItem } from '../data/items.js';
import { startTownRaid, goToRaidFoe } from '../game/townRaid.js';
import { raidCargo, RAID_COIN_BONUS, startRaidSupplies, claimRaidSupplies, raidSupplyState, raidSupplyReward } from '../game/raidSupplies.js';
import { openCountryMap } from './countryMap.js';
import { drawRide, hasCab } from '../render/vehicleRide.js';
import { expeditionReward, expeditionQuality } from '../data/expeditionRewards.js';
import {
  TRAITS, travelIssue, entryIssue, expeditionStats, startExpedition, answerLock, enterChamber,
  expeditionAction, advanceExpedition, dangerAt, payExpedition, expeditionCoins,
} from '../game/expeditions.js';
import { qualityName } from '../game/loot.js';
import { itemArtSrc } from '../render/icons.js';
import { classPortrait } from '../data/classRoster.js';
import { motionOff } from './motion.js';

const bossArt = id => 'assets/creatures/bosses/' + id + '.webp';
const heroArt = cls => 'assets/' + classPortrait(cls);
const siteArt = place => place.country ? 'assets/overseas/' + place.landmark + '.webp' : 'assets/world/obj-' + place.landmark + '.webp';
const seconds = ms => (ms / 1000).toFixed(1) + 's';
const number = n => n.toLocaleString('en-SG');
const el = (parent, tag, cls, text) => {
  const child = document.createElement(tag);
  if (cls) child.className = 'ex-' + cls;
  if (text != null) child.textContent = text;
  parent.append(child);
  return child;
};
function art(parent, src, cls = 'art') {
  const item = el(parent, 'img', cls);
  item.src = src;
  item.alt = '';
  item.draggable = false;
  return item;
}
function button(parent, text, onClick, cls = '') {
  const b = el(parent, 'button', cls, text);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}
function line(root, cls, src, first, second, third) {
  const row = el(root, 'div', cls);
  art(row, src);
  const copy = el(row, 'div');
  if (first) el(copy, 'small', '', first);
  el(copy, 'h3', '', second);
  if (third) el(copy, 'p', '', third);
  return row;
}
function screen(ui, title, back, draw, active = false) {
  ui.openModal(title, body => {
    const modal = ui.modal;
    if (modal.expedition) return;
    modal.expedition = true;
    // Reuse the local match clock. The launcher, replay and held world
    // actions resume from the same point when this modal is replaced.
    if (active) modal.sportsRound = true;
    const root = el(body, 'section', 'page');
    body.replaceChildren(root);
    body.scrollTop = 0;
    draw(root, modal);
  }, { back, locked: active, backLabel: 'Previous menu' });
}

function reward(root, place, tier, label, note) {
  const id = expeditionReward(place.id);
  line(root, 'loot', itemArtSrc(id), label, qualityName(id, expeditionQuality(tier)), note);
}
function howTo(root, stats, place) {
  const rules = el(root, 'details', 'rules');
  el(rules, 'summary', '', 'Controls and combat rules');
  el(rules, 'p', '', 'Tap Strike or press Z. Three hits charge Burst (X). Tap a safe lane or use 1, 2, 3 to move. A sidestep in the last 0.36 seconds gives an extra charge.');
  el(rules, 'p', '', 'Guard (C) during a warning to block one attack and earn a charge. It takes 2.5 seconds to recover. Save it for attacks that cover every lane.');
  el(rules, 'p', '', place.hint);
  el(rules, 'p', '', 'Your current damage per second, life and defence set your expedition stats. Expeditions have their own HP and do not spend ammo or supplies. Only time in battle counts towards your record.');
  if (stats) el(rules, 'b', '', TRAITS[stats.mode]);
}

export function openOverseas(ui, back = null) {
  const g = ui.game;
  if (!g.world.country) return openExpeditions(ui, back, true);
  if (g.townRaid) return ui.openWorldMap(g.townRaid.pillage ? { pillage: g.townRaid.place.id } : null);
  const itinerary = () => screen(ui, 'Raid campaign · ' + g.world.country, back, root => {
    raidCampaignPanel(ui, root, itinerary);
    button(root, 'Towns & villages', () => ui.openWorldMap(), 'primary');
    button(root, 'Raid guide', () => openRaidSupplies(ui, itinerary));
  });
  itinerary();
}

export function openTownRaid(ui, townId, tier = 0, pillage = false) {
  const g = ui.game;
  const place = SETTLEMENT_RAIDS.find(t => t.id === townId);
  const issue = entryIssue(g, place, tier, pillage);
  if (issue) { g.msg(issue, 'system'); return false; }
  if (!startTownRaid(g, place, tier, pillage)) return false;
  ui.closeModal();
  if (!pillage) goToRaidFoe(g);
  return true;
}

export function openRaidSupplies(ui, back = null, receipt = '') {
  const g = ui.game;
  const { active, claimed, pending, complete } = raidSupplyState(g);
  const country = g.world.country;
  const shipment = TOWN_RAIDS.find(t => t.id === pending);
  const remaining = [...new Set(TOWN_RAIDS.map(t => t.country))].filter(c => !claimed.includes(c));
  const showGuide = () => openRaidSupplies(ui, g.world.country === country ? back : null);
  screen(ui, 'Supplies Across the Straits', back, root => {
    const chapter = claimed.length + 1;
    const goal = complete ? 'Both routes are open!' : shipment ? 'Report the ' + shipment.name + ' shipment'
      : active ? 'Win a town raid in ' + remaining.join(' or ') : 'Help stock the morning stalls';
    line(root, 'banner', shipment ? siteArt(shipment) : 'assets/icons/skill-sailing.webp',
      'Supply routes · ' + claimed.length + '/2 reported', goal,
      complete ? 'You can raid any town again for cargo and coins. Clear higher difficulties for larger hauls.'
        : 'Singapore’s stallholders need fresh supplies. Clear one town in each country and report each shipment in Singapore. Keep the goods for your own recipes and gear.');
    el(root, 'p', 'hint', 'Open Combat → Raid campaign to see the weekly raids and Mythic rewards. Each victory gives raid seals. Clear a port or its village once to unlock its relic in the treasury.');
    el(root, 'p', 'hint', 'On each street, use Go to mark or move onto the mint square before the foe falls. Each objective adds local materials and +' + RAID_COIN_BONUS + '% coins on victory. Secure all three to double the base cargo. Watch for a new attack pattern at half boss HP.');
    el(root, 'p', 'hint', 'Choose Pillage on the map. Open Siege plan & loot to search by building or item. Attack any building with your weapons, skills, ram or torch. You keep each building’s drops even if you leave early.');
    el(root, 'p', 'hint', 'Defeat the three street guards and every reinforcement. Town raids have two waves. Pillage has three, called when a quarter, half and three quarters of the buildings fall. Raze the watchtower early to delay them. Nightmare and Mythic add a guard to each wave.');
    el(root, 'p', 'hint', 'During Pillage, raze every building and stay within 24 tiles of the centre. Targets shows guards, residents and loot. With Auto Battle, choose Guards first, Buildings first or Residents first.');
    el(root, 'p', 'hint', 'Residents and the original patrols are optional. An injured resident calls guards for help. Stun responding guards or lure them more than 3 tiles away to break their protection.');
    el(root, 'p', 'hint', 'Wave leaders mark the ground. Dodge the scout’s second aim, leave the boat guard’s marked tile or step away from a shield sweep.');
    el(root, 'p', 'hint', 'Harming residents or destroying property earns a local bounty. Repeat pillages bring faster, tougher reserves. Win a regular town raid to lower your bounty by one level or pay restitution from the map near the settlement.');
    el(root, 'p', 'hint', 'Ruins rebuild five minutes after you leave. Only towns earn shipment stamps.');
    if (receipt) el(root, 'p', 'hint', 'Shipment reported · ' + receipt).setAttribute('role', 'status');
    if (complete) {
      button(root, country ? 'Local map' : 'Overseas travel', () => country ? ui.openWorldMap() : openOverseas(ui), 'primary');
      return;
    }
    const { coins, xp } = raidSupplyReward(claimed.length);
    line(root, 'loot', itemArtSrc('coins'), 'Chapter ' + chapter + ' · Report reward',
      number(coins) + ' coins', number(xp.combat) + ' combat XP · ' + number(xp.sailing) + ' Sailing XP before bonuses');
    const alert = el(root, 'p', 'alert');
    alert.setAttribute('role', 'status');
    if (!active) {
      button(root, 'Start the supply run', () => {
        if (!startRaidSupplies(g)) { alert.textContent = 'Choose a class and return to life first.'; return; }
        ui._journalView = 'active';
        showGuide();
      }, 'primary');
      el(root, 'p', 'hint', 'Choose either country first. Only new victories count. Report your first shipment before collecting the next.');
      return;
    }
    if (g.townRaid) {
      if (g.townRaid.pillage || g.townRaid.guardDown) button(root, g.townRaid.pillage ? 'Return to pillage' : 'Return to raid', () => ui.closeModal(), 'primary');
      else button(root, 'Engage ' + g.townRaid.foe.name, () => { ui.closeModal(); goToRaidFoe(g); }, 'primary');
      return;
    }
    if (shipment && !country) {
      button(root, 'Report shipment and collect reward', () => {
        const gains = claimRaidSupplies(g);
        if (!gains) { alert.textContent = 'You must be alive in Singapore to report a shipment.'; return; }
        ui._journalView = raidSupplyState(g).complete ? 'done' : 'active';
        openRaidSupplies(ui, back, gains);
      }, 'primary');
      return;
    }
    const travel = dest => {
      const issue = travelIssue(g);
      if (issue) { alert.textContent = issue; return; }
      openCountryMap(ui, dest, country ? null : showGuide, showGuide);
    };
    if (!country) {
      for (const dest of remaining) {
        const towns = TOWN_RAIDS.filter(t => t.country === dest);
        const go = button(root, 'Travel to ' + dest, () => travel(dest), 'primary');
        el(go, 'small', '', towns[0].travel);
      }
      return;
    }
    if (shipment || !remaining.includes(country)) {
      button(root, 'Return to Singapore', () => travel('Singapore'), 'primary');
      return;
    }
    el(root, 'p', 'hint', 'In a town raid, follow the gold marker or tap Engage. Use Intercept to attack reinforcements. Stay within 16 tiles of the centre.');
    for (const town of g.world.towns) {
      const place = TOWN_RAIDS.find(t => t.id === town.id);
      const nearby = Math.max(Math.abs(town.x - g.player.x), Math.abs(town.y - g.player.y)) <= 12;
      const cargo = raidCargo(place, 0).map(([id, qty]) => qty + ' × ' + getItem(id).name).join(' · ');
      const card = el(root, 'article', 'shipment');
      line(card, 'hero', siteArt(place), place.name + ' · Normal cargo', cargo, place.hook);
      const streets = el(card, 'ol', 'streets');
      [place.mini, place.defender, place.boss].forEach(([id, foe], i) => {
        const district = el(streets, 'li');
        art(district, OVERSEAS_CREATURES[id].art);
        el(district, 'b', '', place.districts[i]);
        el(district, 'small', '', foe);
      });
      button(card, nearby ? 'Start Normal raid · ' + town.name : 'Find ' + town.name + ' on map', () => {
        if (!nearby) return ui.openWorldMap(town.id, { back: showGuide });
        const issue = entryIssue(g, place, 0);
        if (issue) { alert.textContent = issue; return; }
        openTownRaid(ui, town.id);
      }, nearby ? 'primary' : '');
    }
  });
}

export function openExpeditions(ui, back = null, overseas = false) {
  const g = ui.game;
  if (g.world.country) return ui.openWorldMap();
  function departures() {
    screen(ui, 'Overseas travel', overseas ? back : directory, root => {
      line(root, 'banner', 'assets/world/obj-home_chest.webp', 'Departing Singapore · Solo exploration',
        'Choose a country', 'Roam freely, gather resources, hunt bosses and take town quests. Open the local map to find a raid or return home for free.');
      button(root, 'Supplies Across the Straits · Raid guide', () => openRaidSupplies(ui, departures), 'primary');
      raidCampaignPanel(ui, root, departures);
      const options = el(root, 'div', 'routes');
      const alert = el(root, 'p', 'alert');
      alert.setAttribute('role', 'status');
      for (const country of new Set(TOWN_RAIDS.map(town => town.country))) {
        const towns = TOWN_RAIDS.filter(town => town.country === country);
        const clears = towns.reduce((n, town) => n + (g.expeditions?.[town.id]?.length || 0), 0);
        const go = button(options, '', () => {
          const issue = travelIssue(g);
          if (issue) { alert.textContent = issue; return; }
          g.releaseAttack?.();
          g.player.stick = null;
          openCountryMap(ui, country, departures);
        }, 'departure');
        const strip = el(go, 'span', 'scenes');
        for (const town of towns) art(strip, siteArt(town), 'town');
        el(go, 'b', '', country);
        el(go, 'small', '', towns.map(t => t.name).join(' · '));
        el(go, 'small', '', clears + ' / ' + towns.length * EXPEDITION_TIERS.length + ' cleared');
        el(go, 'span', 'depart', (g.overseasVisits?.[country] ? 'Resume in ' : 'Travel to ') + country);
      }
      alert.textContent = travelIssue(g);
      el(root, 'p', 'hint', 'Each country remembers your last position. Reloading the game brings you back to your departure point in Singapore with your loot and quest progress.');
    });
  }
  function directory() {
    screen(ui, 'Singapore dungeons', back, root => {
      const cleared = EXPEDITIONS.reduce((sum, p) => sum + (g.expeditions?.[p.id]?.length || 0), 0);
      line(root, 'banner', 'assets/world/obj-home_chest.webp', 'Solo expeditions · ' + cleared + ' / 40 cleared',
        'Choose your next descent', 'Solve the lock, beat the sentry and choose a route to the boss. Each first clear earns a piece of gear.');
      button(root, 'Overseas raids · Malaysia & Indonesia', departures, 'primary');
      const list = el(root, 'div', 'routes');
      for (const place of EXPEDITIONS) {
        const count = g.expeditions?.[place.id]?.length || 0;
        const tile = button(list, '', () => preview(place, Math.min(count, EXPEDITION_TIERS.length - 1)), 'route');
        tile.style.setProperty('--ex-tint', place.tint);
        art(tile, bossArt(place.boss[0]));
        const copy = el(tile, 'span');
        el(copy, 'b', '', place.name);
        el(copy, 'small', '', count === 4 ? 'Mythic cleared' : EXPEDITION_TIERS[count].name + ' · ' + count + '/4');
        art(tile, itemArtSrc(expeditionReward(place.id)), 'token');
      }
    });
  }
  function preview(place, tier) {
    const rules = EXPEDITION_TIERS[tier], wins = g.expeditions?.[place.id];
    screen(ui, place.name, directory, root => {
      root.style.setProperty('--ex-tint', place.tint);
      line(root, 'banner', bossArt(place.boss[0]), place.mini[1] + ' → ' + place.boss[1], place.move, place.hook);
      const tabs = el(root, 'div', 'options');
      for (const [index, rule] of EXPEDITION_TIERS.entries()) {
        const locked = index > (wins?.length || 0);
        const b = button(tabs, rule.name, () => preview(place, index));
        b.setAttribute('aria-pressed', String(index === tier));
        b.disabled = locked;
        el(b, 'small', '', locked ? 'Locked' : wins?.[index] ? seconds(wins[index].best) : 'Open');
      }
      const record = wins?.[tier];
      reward(root, place, tier, record ? 'Gear claimed · ' + number(record.wins) + ' clears' + (record.clean ? ' · Flawless' : '') : 'First clear · Added to your Bag',
        'Every win earns ' + rules.coins + ' coins. The risky path pays ' + expeditionCoins(rules, true) + '.');
      const stats = g.jobClass && expeditionStats(g);
      if (stats) line(root, 'hero', heroArt(g.jobClass), CLASS_BY_ID[g.jobClass].name + ' · ' + stats.hp + ' HP · ' + stats.hit + ' per strike',
        'Your expedition kit', TRAITS[stats.mode]);
      el(root, 'p', 'hint', 'Tap a safe lane when danger appears. If all three lanes flash, use Guard. Strike often and spend three charges on Burst.');
      howTo(root, stats, place);
      const message = el(root, 'span', 'alert', entryIssue(g, place, tier));
      message.setAttribute('role', 'status');
      button(root, 'Enter ' + rules.name + ' · Solo', () => {
        const run = startExpedition(g, place, tier);
        if (!run) { message.textContent = entryIssue(g, place, tier); return; }
        g.releaseAttack?.();
        if (g.player) g.player.stick = null;
        room(run);
      }, 'primary');
      el(root, 'small', '', 'Clear each difficulty to unlock the next. Your local world pauses during a run.');
    });
  }
  function room(run) {
    const { place, tier, stage } = run;
    const exit = () => preview(place, tier);
    const active = stage !== 'won' && stage !== 'lost';
    screen(ui, place.name + ' · ' + run.rules.name, active ? null : exit, (root, modal) => {
      root.style.setProperty('--ex-tint', place.tint);
      const rerender = () => room(run);
      if (stage === 'fight') {
        fight(ui, root, modal, run, rerender, exit);
        return;
      }
      if (stage === 'puzzle') {
        line(root, 'banner', siteArt(place), 'Room 1 / 4 · The lock', 'Open the way', place.puzzle);
        el(root, 'p', 'hint', 'Answer correctly to start both fights with a full Burst. A wrong answer opens the door without the bonus.');
        for (const index of run.choices) button(root, place.answers[index], () => {
          answerLock(run, index);
          rerender();
        });
      } else if (stage === 'unsealed') {
        line(root, 'banner', siteArt(place), 'Room 1 / 4 · ' + (run.solved ? 'Burst ready' : 'No bonus'), run.solved ? 'Solved!' : 'The lock gives way', place.lore);
        line(root, 'hero', bossArt(place.mini[0]), 'Room 2 / 4 · Sentry', place.mini[1], place.hint);
        howTo(root, run.stats, place);
        button(root, 'Fight the sentry', () => { enterChamber(run); rerender(); }, 'primary');
      } else if (stage === 'fork') {
        line(root, 'banner', bossArt(place.boss[0]), 'Room 3 / 4 · ' + run.hp + ' / ' + run.stats.hp + ' HP left', 'Two paths to ' + place.boss[1], place.hint);
        el(root, 'p', 'hint', 'Both paths earn the same first-clear gear. Your choice starts the boss fight.');
        for (const risk of [false, true]) {
          const pick = button(root, '', () => { enterChamber(run, risk); rerender(); }, risk ? 'risk' : 'primary');
          el(pick, 'b', '', risk ? place.risk : place.shelter);
          el(pick, 'small', '', risk ? 'No healing · 24% more boss HP · ' + expeditionCoins(run.rules, true) + ' coins'
            : 'Recover up to 40% HP · ' + run.rules.coins + ' coins');
        }
      } else {
        const won = stage === 'won';
        const prize = won ? payExpedition(g, run) : null;
        line(root, 'banner', bossArt((run.final ? place.boss : place.mini)[0]), run.rules.name + ' · ' + seconds(run.elapsed),
          won ? run.wounds ? 'Dungeon cleared!' : 'Flawless clear!' : 'Expedition ended',
          number(run.guards) + ' blocks · ' + number(run.dodges) + ' dodges · ' + number(run.wounds) + ' hits taken');
        if (prize) {
          const next = EXPEDITION_TIERS[tier + 1];
          if (prize.item) reward(root, place, tier, 'New gear in your Bag', next ? next.name + ' unlocked here.' : 'All four difficulties cleared here.');
          line(root, 'hero', itemArtSrc('coins'), prize.record ? 'Personal best!' : 'Clear reward', '+' + number(prize.coins) + ' coins', 'Best combat time · ' + seconds(prize.best));
          if (next) button(root, 'Try ' + next.name, () => preview(place, tier + 1), 'primary');
        } else el(root, 'p', 'hint', won ? 'Return to the open island to earn rewards.' : 'You kept your items and life. ' + place.hint);
        button(root, 'Retry ' + run.rules.name, exit, won ? '' : 'primary');
        button(root, 'All dungeons', directory);
        return;
      }
      button(root, 'Leave run · No rewards', exit, 'exit');
    }, active);
  }
  if (overseas) departures();
  else directory();
}

// Keep one board mounted through the whole fight. Only the bars, warnings
// and position change on a frame, so phone controls never move under a tap.
function fight(ui, root, modal, run, done, leave) {
  const { place } = run;
  const [sprite, name] = run.final ? place.boss : place.mini;
  const reduce = motionOff(ui.game, true);
  root.classList.add('ex-fight');
  if (reduce) root.classList.add('ex-still');
  const stage = el(root, 'div', 'scene');
  stage.style.setProperty('--ex-ground', 'url("assets/world/ground-' + place.floor + '.webp")');
  const foe = el(stage, 'div', 'foe');
  art(foe, siteArt(place), 'backdrop');
  art(foe, bossArt(sprite), 'enemy');
  const foeDamage = el(foe, 'b', 'damage');
  const lanes = el(stage, 'div', 'lanes');
  const tiles = ['Left', 'Centre', 'Right'].map((label, i) => {
    const tile = button(lanes, '', () => input(i), 'lane');
    tile.setAttribute('aria-label', label + ' lane');
    el(tile, 'b', '', label);
    return { tile, note: el(tile, 'span') };
  });
  const mounted = hasCab(run.cls) || run.cls === 'delivery_rider';
  const hero = mounted ? el(lanes, 'canvas', 'runner') : art(lanes, heroArt(run.cls), 'runner');
  if (mounted) { hero.width = 240; hero.height = 128; }
  const driver = mounted && hero.getContext('2d');
  const models = expeditionModels(ui.game,stage,run,sprite,reduce);
  const panel = el(root, 'div', 'panel');
  const top = el(panel, 'div', 'tools');
  const room = el(top, 'strong');
  const pauseBtn = button(top, 'Pause', pause);
  function meter(label) {
    const copy = el(panel, 'div', 'reading');
    el(copy, 'b', '', label);
    const count = el(copy, 'b');
    const fill = el(el(panel, 'div', 'gauge'), 'i');
    return (health, max) => {
      const text = health + ' / ' + max;
      if (count.textContent !== text) {
        count.textContent = text;
        fill.style.transform = 'scaleX(' + health / max + ')';
      }
    };
  }
  const enemyHP = meter(name), playerHP = meter('Your HP');
  const call = el(panel, 'div', 'call');
  call.setAttribute('role', 'status');
  const timer = el(el(panel, 'div', 'clock'), 'i');
  const buttons = el(panel, 'div', 'buttons');
  function control(caption, action) {
    const b = button(buttons, caption, () => input(action));
    return { b, note: el(b, 'small') };
  }
  const strike = control('Strike', 'strike'), burst = control('Burst', 'burst'), guard = control('Guard', 'guard');
  const rest = el(root, 'section', 'rest');
  rest.hidden = true;
  el(rest, 'h3', '', 'Expedition paused');
  el(rest, 'p', '', place.hint);
  el(rest, 'p', '', 'Tap a lane or press 1–3 to move. Strike with Z, Burst with X, Guard with C. Escape pauses and resumes.');
  const resume = button(rest, 'Resume', () => {
    if (!active() || document.hidden || ui.game.backgroundProgress) return;
    rest.hidden = true;
    panel.inert = stage.inert = paused = false;
    last = null;
    frame = requestGameFrame(step);
    focusBoard();
  }, 'primary');
  button(rest, 'Leave run · No rewards', leave);
  const events = new AbortController();
  const { signal } = events;
  let frame, last, paused = false;
  const active = () => !signal.aborted && ui.modal === modal;
  const cancel = () => { if (frame != null) cancelGameFrame(frame); frame = null; };
  modal.leaveArena = () => { cancel(); events.abort(); };
  stage.tabIndex = -1;
  const focusBoard = () => stage.focus({ preventScroll: true });
  const text = (e, value) => { if (e.textContent !== value) e.textContent = value; };
  function draw() {
    if (run.stage !== 'fight') { done(); return; }
    enemyHP(run.foeHp, run.foeMax);
    playerHP(run.hp, run.stats.hp);
    text(room, run.fury ? 'Enraged · ' + place.move : run.final ? '4 / 4 · ' + place.move : '2 / 4 · Sentry');
    text(call, run.notice);
    call.classList.toggle('urgent', run.danger === 7);
    timer.style.transform = 'scaleX(' + (run.danger ? (run.next - run.elapsed) / run.windup : 0) + ')';
    hero.style.left = (run.lane * 100 / 3) + '%';
    const rendered = models?.draw();
    if (!rendered && driver) {
      driver.clearRect(0, 0, hero.width, hero.height);
      drawRide(driver, run.cls, 120, 116, 104, 1, run.elapsed, !reduce);
    }
    hero.classList.toggle('guard', run.guarding);
    hero.classList.toggle('hurt', run.elapsed - run.hurtAt < 200);
    foe.classList.toggle('struck', run.elapsed - run.hitAt < 230);
    text(foeDamage, run.damage ? '−' + run.damage : '');
    for (const [i, { tile, note }] of tiles.entries()) {
      const danger = dangerAt(run, i);
      tile.classList.toggle('danger', danger);
      tile.classList.toggle('chosen', i === run.lane);
      text(note, danger ? 'Danger' : run.danger ? 'Safe' : String(i + 1));
    }
    const wait = run.lastStrike + run.stats.speed - run.elapsed;
    const lock = run.guardReady - run.elapsed;
    strike.b.classList.toggle('spent', wait > 0);
    burst.b.classList.toggle('spent', wait > 0 || run.charge < 3);
    guard.b.classList.toggle('spent', run.guarding || !run.danger || lock > 0);
    text(strike.note, wait > 0 ? seconds(wait) : 'Z · Ready');
    text(burst.note, 'X · ' + run.charge + '/3');
    text(guard.note, run.guarding ? 'Up' : lock > 0 ? seconds(lock) : 'C · Block');
  }
  function input(action) {
    if (!active() || paused || action == null) return;
    const previous=run.lastStrike;
    expeditionAction(run, action);
    models?.action(action,previous);
    draw();
  }
  function pause() {
    if (!active() || paused) return;
    cancel();
    panel.inert = stage.inert = paused = true;
    rest.hidden = false;
    resume.focus({ preventScroll: true });
  }
  function step(now) {
    frame = null;
    if (!active() || paused) return;
    if (document.hidden || ui.game.backgroundProgress) return pause();
    if (last != null) advanceExpedition(run, Math.max(0, now - last));
    last = now;
    draw();
    if (active() && !paused) frame = requestGameFrame(step);
  }
  const keys = { Digit1: 0, Digit2: 1, Digit3: 2, KeyZ: 'strike', KeyX: 'burst', KeyC: 'guard' };
  window.addEventListener('keydown', e => {
    if (!active() || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    if (e.code !== 'Escape' && !Object.hasOwn(keys, e.code)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.repeat) return;
    if (e.code === 'Escape') paused ? resume.click() : pause();
    else input(keys[e.code]);
  }, { capture: true, signal });
  window.addEventListener('blur', pause, { signal });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, { signal });
  draw();
  focusBoard();
  frame = requestGameFrame(step);
}

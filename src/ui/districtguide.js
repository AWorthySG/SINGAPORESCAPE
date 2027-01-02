// A place to read the story before deciding to travel. Reuse the same
// portraits, locations, requirements and unlocks as the world and Journal.
import { DISTRICT_STORIES, REGION_GIVERS } from '../data/regionQuests.js';
import { OBJECTS } from '../data/objects.js';
import { districtArtwork } from '../data/districtVisuals.js';
import { regionGuide } from '../game/regionquests.js';
import { rankFor, rankPerkText, repPoints, repProgress } from '../game/reputation.js';
import { townPortrait } from '../render/sprites.js';
import { openEntry } from './encyclopediaui.js';
import { revealJourney } from './journeyui.js';
import { modalReturnTask } from './taskreturn.js';

const esc = value => String(value ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// The Journal itself defers images when closed. Its visible rows and
// the open guide should draw immediately, like the other game icons.
export function storyPortrait(id, size) {
  const art = townPortrait(id);
  if (!art) return '';
  const tint = art.filter ? ` style="filter:${esc(art.filter)}"` : '';
  return `<img class="ds-face" src="${esc(art.src)}" alt="" width="${size}" height="${size}"${tint}>`;
}

const remote = new Set(['The Celestial Peaks', 'The Shadow Rift', 'The Wilderness']);

// Landscape paintings fill the frame. A district without a panorama uses
// its painted cutout on the same tinted paper as its Journal stamp.
export function storyScene(region, base = globalThis.document?.baseURI) {
  const art = districtArtwork(region);
  if (!art) return '';
  const slug = region.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const image = art.scenery || (remote.has(region) ? art.src : `assets/places/street-district-${slug}.webp`);
  // Custom-property URLs resolve against the *consuming* stylesheet, which
  // lives in styles/. Resolve here so subdirectory installs work as well.
  const src = base ? new URL(image, base).href : image;
  return `--ds-ink:${art.ink};--ds-paper:${art.paper};--ds-image:url('${esc(src.replaceAll("'", '%27'))}');--ds-fit:${art.scenery ? 'cover' : 'contain'}`;
}

export function districtVisited(game, region) {
  return !!game.zonesVisited?.has(region) || game.currentZoneName === region ||
    game.quests?.[DISTRICT_STORIES.get(region)?.id]?.state === 'done';
}

// Picking up supplies and handing them over have the same quest text.
// Describe the trip the button will actually make at this moment.
export function storyDirection(step, objective) {
  if (step.kind === 'hunt' || step.kind === 'boss') return { heading: 'Next step · Auto Battle', action: 'Go and fight', fight: true };
  if (step.buy) return { heading: 'Next step · Shop', action: 'Find the shop' };
  if (step.kind === 'npc' && (step.handIn || objective?.kind === 'give')) {
    return { heading: 'Ready to hand in', action: 'Return to hand in' };
  }
  if (step.kind === 'obj' && objective?.kind === 'give') {
    const type = OBJECTS[step.objId]?.type;
    if (type === 'rock') return { heading: 'Next step · Mining', action: 'Go and mine' };
    if (type === 'tree') return { heading: 'Next step · Woodcutting', action: 'Go and chop' };
  }
  return { heading: 'Next step', action: 'Go to next step' };
}

export function districtStory(game, region) {
  const line = DISTRICT_STORIES.get(region);
  if (!line || game.world?.country || !districtVisited(game, region)) return null;
  const q = game.quests?.[line.id];
  if (!q) return null;
  const giver = REGION_GIVERS[line.giver].name, done = q.state === 'done', active = q.state === 'active';
  const step = regionGuide(game, line.id, { preview: true });
  const locked = !done && !active && step.kind === 'none';
  const status = done ? 'Complete' : active ? `Step ${q.step + 1} of ${line.steps.length}`
    : locked ? `Fight level ${line.level} needed` : 'Ready to start';
  const direction = storyDirection(step, line.steps[q.step]);
  const fight = !!direction.fight;
  const action = step.kind === 'none' ? '' : !active ? `Meet ${giver}` : direction.action;
  // Keep a snapshot of the intent, not a stale pointer to a mutable quest.
  const key = [line.id, q.state, q.step, step.kind, step.npcId, step.objId, step.target, !!game.autoQuest].join(':');
  return { line, giver, status, locked, active, done, step, fight, action, key };
}

function standing(game, region) {
  const points = repPoints(game, region), rank = rankFor(points), goal = repProgress(points);
  const detail = goal ? `${goal.need.toLocaleString('en-SG')} more to ${goal.next.name}` : 'Highest rank';
  const perk = rank.id === 'stranger' ? rankPerkText(goal.next) : rankPerkText(rank);
  return `<div class="ds-standing">
    <div><b>${esc(rank.name)}</b> <span>${esc(detail)}</span></div>
    <progress aria-label="Reputation in ${esc(region)}" max="100" value="${goal ? Math.round(goal.frac * 100) : 100}"></progress>
    <p>${rank.id === 'stranger' ? 'Once you’re Known, people here will greet you as a regular.' : esc(perk)}</p>
  </div>`;
}

function alternativeStory(game, current) {
  for (const [region, l] of DISTRICT_STORIES) {
    if (region !== current && districtVisited(game, region) && game.quests[l.id]?.state === 'notStarted' &&
        l.level <= game.fightLevel()) return l;
  }
}

export function storyHTML(game, model) {
  const { line, giver, status, locked, active, done, step, fight, action } = model;
  const { region, name, unlock } = line;
  const alternative = locked && alternativeStory(game, region);
  const task = active ? step.text : done ? line.thanks : line.desc;
  const hint = locked ? `Your fight level is ${game.fightLevel()}. Come back at level ${line.level}.`
    : game.autoQuest && action ? 'Auto Quest is on. Going here changes its target.'
    : fight ? 'Auto Battle starts when you reach the fight.' : '';
  const more = alternative ? `<button type="button" class="ds-other" data-other="${esc(alternative.region)}"><span>Available in ${esc(alternative.region)}</span>${esc(alternative.name)}</button>` : '';
  return `<section class="ds-guide" style="${storyScene(region)}">
    <div class="ds-postcard"><span class="ds-view" aria-hidden="true"></span>
      <span class="ds-portrait">${storyPortrait(line.giver, 108)}</span>
      <b class="ds-name">${esc(giver)}</b>
    </div>
    <div class="ds-copy">
      <div class="ds-status">${esc(status)}</div>
      <h3>${esc(name)}</h3>
      <p>${esc(task)}</p>
      ${hint ? `<p class="ds-hint">${esc(hint)}</p>` : ''}
      ${action ? `<button type="button" class="ds-primary" data-depart>${esc(action)}</button>` : ''}
      ${more}
      <p class="ds-error" role="status"></p>
    </div>
    <div class="ds-unlock"><b>${done ? 'Unlocked' : 'When you finish'}</b> ${esc(unlock.text)}.</div>
    <div class="ds-links">
      <button type="button" data-card>Quest details</button>
      ${game._rqGivers?.[line.giver] ? `<button type="button" data-locate>Map<span class="ds-link-name"> · ${esc(giver)}</span></button>` : ''}
      <button type="button" data-place>Places</button>
    </div>
    ${standing(game, region)}
  </section>`;
}

// The dialogue's first objective and the story page share one departure.
export function takeStoryStep(ui, story, reopen) {
  const { game } = ui;
  const region = story.line.region;
  if (districtStory(game, region)?.key !== story.key || !story.action) return false;
  const here = ui.modal;
  if (!game.questTravel(story.line.id)) return false;
  if (ui.modal === here) ui.closeModal();
  revealJourney(ui);
  ui.setSourceReturn?.(modalReturnTask(reopen, region));
  return true;
}

/** Opening never changes a target or a route. Recheck the step on departure:
 *  the player can finish a fight or an Auto Quest while this page is open. */
export function openDistrictGuide(ui, region, navigation = {}) {
  const { game } = ui;
  if (ui.modal?.locked || !districtStory(game, region)) return false;
  const reopen = () => openDistrictGuide(ui, region, navigation);
  const render = (body) => {
    const story = districtStory(game, region);
    if (!story) { ui.closeModal(); return; }
    const { line, giver, key } = story;
    body.innerHTML = storyHTML(game, story);
    const here = ui.modal;
    const bind = (attr, fn) => {
      const b = body.querySelector(`[data-${attr}]`);
      if (b) b.onclick = () => {
        if (ui.modal !== here) return;
        if (districtStory(game, region)?.key !== key) { render(body); return; }
        fn(b);
      };
    };
    bind('depart', () => {
      if (!takeStoryStep(ui, story, reopen) && ui.modal === here) {
        body.querySelector('.ds-error').textContent = 'You can’t go there just now. Check the map or try again in a moment.';
      }
    });
    bind('card', () => {
      ui.closeModal();
      ui.revealJournalEntry('quest', line.id);
    });
    bind('locate', b => {
      const npc = game._rqGivers?.[line.giver];
      if (!npc) { render(body); return; }
      ui.openWorldMap({ x: npc.spawnX ?? npc.x, y: npc.spawnY ?? npc.y, label: giver },
        { back: ui.rememberModal?.(b) || reopen, returnTask: modalReturnTask(reopen, region) });
    });
    bind('place', b => openEntry(ui, 'region', region, { back: ui.rememberModal?.(b) || reopen, backLabel: region }));
    bind('other', b => openDistrictGuide(ui, b.dataset.other, { back: reopen, backLabel: region }));
  };
  ui.openModal(region, render, navigation);
  return true;
}

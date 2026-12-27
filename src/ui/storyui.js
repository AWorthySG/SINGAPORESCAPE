// The story's UI (src/game/story.js): the Journal tab's Story view (chapters,
// progress, what to do next with a Go button, lore pages and sets) and the
// overlay that draws a chapter scene (letterbox bars, the speaker's portrait
// and line in a speech bubble, Skip). ui.js only calls installStoryUI; the
// panel's HTML builder returns a plain string so tests can render it headlessly.
import { speakerModel } from './speakerModel.js';
import { CHAPTERS, STORY_NAME } from '../data/story.js';
import { LORE_SETS, STORY_SET, STORY_SET_REWARD } from '../data/lore.js';
import { getNpc, NPCS } from '../data/npcs.js';
import { getItem } from '../data/items.js';
import { pageCount, spotTile, guardianKind } from '../game/lore.js';
import { canUseBukitTimahShortcut } from '../game/consequences.js';
import { homecomingAnchor } from '../game/homecoming.js';
import { riftOutpostStatus, RIFT_OUTPOST_ESME, RIFT_OUTPOST_LAMPS } from '../game/riftoutpost.js';
import { temasekManifest } from '../game/sealCargo.js';
import { townPortrait, portraitFor } from '../render/sprites.js';
import { glyphArtHTML, storyBadgeHTML } from '../render/icons.js';
import { cutoutPortrait } from '../render/worldcutout.js';
import { choiceBadgeHTML, choiceLineHTML } from './pathui.js';   // each chapter's Good / Evil choice
import { keepTabInDialog } from './windowease.js';
import { motionOff, swapIn } from './motion.js';
import { setText, setAttr } from './uifx.js';
import { hudFlag, bodyFlag } from './hudflags.js';
import { questXpHTML } from './questXp.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const chip = (state, text) => `<span class="q-chip ${state === 'done' ? 'done' : state === 'active' ? 'active' : 'todo'}">${esc(text)}</span>`;
const HOW = { drop: 'a rare drop from monsters here', spot: 'a glinting note hidden near the region’s quest giver', chapter: 'finishing its story chapter' };

/** A speaker's picture: their own townsfolk art, the one they borrow (recoloured), or a boss's or creature's portrait. */
export function speakerArt(who) {
  const town = townPortrait(who);
  if (town) return town;
  const def = NPCS[who];
  const p = def && portraitFor(who, def);
  return p ? { src: p.src, filter: p.tint || '', pos: p.pos, size: p.size } : null;
}

const rewardText = (r) => [`${r.coins.toLocaleString('en-SG')} coins`,
  ...r.items.map(([id, qty]) => `${qty} × ${getItem(id).name}`), `title “${r.title}”`].join(' · ');

function townFoot(text, action = '', label = '') {
  return `<div class="q-foot"><span class="q-next">${esc(text)}</span>`
    + (action ? `<button type="button" class="q-go" ${action}>${esc(label)}</button>` : '') + '</div>';
}

function townStoryFoot(game, chapter) {
  if (chapter === 'ch2' && canUseBukitTimahShortcut(game)) {
    return townFoot('The scout in Lantern Court knows a shortcut to Bukit Timah.', 'data-story-npc="life_pagoda_scout"', 'Visit scout');
  }
  if (chapter === 'ch9') {
    const outpost = riftOutpostStatus(game);
    if (!outpost.unlocked) return townFoot('Help Esme repair the approach lamps to open a place to rest and resupply.', `data-quest="${RIFT_OUTPOST_LAMPS}"`, 'Help Esme');
    const text = outpost.ward ? 'The Rift Outpost is open and Esme’s ward is lit.'
      : outpost.wardRoute ? 'The Rift Outpost is open. Esme is ready to restore the ward.'
        : 'You can rest and resupply at the Rift Outpost.';
    return townFoot(text, `data-story-npc="${RIFT_OUTPOST_ESME}"`, 'Visit Esme');
  }
  if (chapter === 'ch11') {
    const manifest = temasekManifest(game);
    if (!manifest || !manifest.shipped) return '';
    const reconciled = game.quests?.rq_temasek?.sealCargo === 'recovered';
    return townFoot(reconciled ? 'Temasek has all twelve crates. The missing one has been recovered.'
      : `Temasek’s shipment arrived with ${manifest.shipped} of ${manifest.total} crates.`);
  }
  return '';
}

/** The Story view's HTML. */
export function storyPanelHTML(game) {
  const s = game.story;
  if (!s) return '';
  const done = s.done.size, total = CHAPTERS.length;
  const pc = pageCount(s);
  let html = `<div class="story-head story-overview">
    <div class="story-cover"><img src="assets/story/shadow-rift.webp" alt="" width="1152" height="443" decoding="async" onerror="this.remove()"><h2>${esc(STORY_NAME)}</h2></div>
    <div class="story-progress"><span>Chapter ${Math.min(s.ch + 1, total)} of ${total} · ${done} done · ${pc.have}/${pc.total} lore pages</span>
    <progress class="journal-meter" aria-label="Chapters completed" value="${done}" max="${total}"></progress></div></div>`;
  if (s.done.has('ch12')) {
    html += '<div class="quest-row story-ch done"><div class="q-top"><b>Homecoming in Kampong Glam</b></div>'
      + townFoot('Visit the A-Worthy Monument to see who has come to welcome you home.', 'data-homecoming', 'Go to Monument') + '</div>';
  }
  const badges = CHAPTERS.map((c) => {
    const earned = s.done.has(c.id), title = esc(c.reward.title);
    return `<span class="story-badge${earned ? ' got' : ''}" role="img" aria-label="${title} badge ${earned ? 'earned' : 'locked'}" title="${title}">${earned ? storyBadgeHTML(c, 20) : '·'}</span>`;
  }).join('');
  html += `<div class="story-badges" role="group" aria-label="Chapter badges">${badges}</div>`;
  const titles = s.titles();
  if (titles.length) html += `<div class="story-titles">Titles earned: ${titles.map((t) => `<i>${esc(t)}</i>`).join(', ')}</div>`;
  if (game.autoBattle || game.autoQuest) html += '<div class="modal-hint story-hint">Scenes are told in the chat while auto battle or auto quest is on.</div>';

  // The chapters: the open one in full, the rest as one line each.
  CHAPTERS.forEach((c, i) => {
    const isDone = s.done.has(c.id), open = i === s.ch;
    const pr = s.progress(c);
    const town = open || isDone ? townStoryFoot(game, c.id) : '';
    const replay = ['intro', 'outro'].filter((p) => s.seen.has(`${c.id}:${p}`))
      .map((p) => `<button class="story-replay" type="button" data-replay="${c.id}:${p}" title="Replay the ${p}">${p === 'intro' ? '▶ Intro' : '▶ Ending'}</button>`).join('');
    const heading = `<span class="story-chapter-heading"><span class="story-chapter-mark">
      <span class="story-num">${storyBadgeHTML(c, 32)}</span><span class="story-chapter-number">${i + 1}</span></span>
      <b>${esc(c.title)}${choiceBadgeHTML(game, c.id)}</b></span>`;
    if (open) {
      const next = s.nextStep();
      html += `<div class="quest-row story-ch open"><div class="q-top">${heading}${chip('active', `${pr.have}/${pr.need}`)}</div>`
        + `<div class="story-landscape" aria-hidden="true"><img src="assets/story/${c.id}.webp" alt="" width="504" height="252" loading="lazy" decoding="async" onerror="this.parentElement.remove()"></div>`
        + `<span class="q-desc">${esc(c.summary)}</span>${choiceLineHTML(game, c.id)}`
        + `<ul class="story-quests">${pr.quests.map((q) => `<li class="${q.state}">${q.state === 'done' ? '✔' : q.state === 'active' ? '➤' : '○'} ${esc(q.name)}${q.region ? ` <small>${esc(q.region)}</small>` : ''}</li>`).join('')}</ul>`
        + (next ? `<div class="q-foot"><span class="q-next">${next.canGo ? '&#10148; ' : ''}${esc(next.text || next.name)}</span>`
          + (next.canGo ? `<button class="q-go" type="button" data-quest="${next.quest}" title="Walk there and start on it">Go</button>` : '') + '</div>' : '')
        + town + `<span class="q-desc story-reward">Chapter rewards · ${esc(rewardText(c.reward))} · ${storyBadgeHTML(c, 16)} badge</span>`
        + questXpHTML(game, c.reward)
        + (replay ? `<div class="story-replays">${replay}</div>` : '') + '</div>';
    } else if (isDone) {
      html += `<div class="quest-row story-ch done"><div class="q-top">${heading}${chip('done', 'Done')}</div>`
        + `<span class="q-desc">${esc(c.summary)}</span>${choiceLineHTML(game, c.id)}${town}${replay ? `<div class="story-replays">${replay}</div>` : ''}</div>`;
    } else {
      html += `<div class="quest-row story-ch locked"><div class="q-top">${heading}${chip('todo', 'Later')}</div>`
        + `<span class="q-desc">${esc(c.regions.join(', '))}</span></div>`;
    }
  });

  // Lore pages, set by set.
  html += `<div class="story-head story-lore-head"><b>Lore pages</b><span>${pc.have}/${pc.total} found · drops, hidden notes and chapters</span></div>`;
  for (const set of LORE_SETS) {
    const n = pageCount(s, set.region), full = n.have === n.total;
    const guard = s.guard[set.region];
    let foot = '';
    if (set.region === STORY_SET) {
      if (s.storyPaid) foot = `<span class="q-desc">Set complete: title “${esc(STORY_SET_REWARD.title)}”.</span>`;
    } else if (guard === 'ready') {
      const t = spotTile(game, set.region), kind = guardianKind(set.region);
      foot = `<div class="q-foot"><span class="q-next">&#10148; The Guardian of ${esc(set.region)} (a champion ${esc(getNpc(kind)?.name?.toLowerCase() || 'foe')}) waits by the hidden spot</span>`
        + (t ? `<button class="q-go" type="button" data-tile="${t.x},${t.y}" title="Walk to the guardian">Go</button>` : '') + '</div>';
    } else if (guard === 'done') foot = '<span class="q-desc">Set complete: its guardian is laid to rest.</span>';
    html += `<details class="quest-row story-set${full ? ' full' : ''}"><summary class="q-top"><b>${esc(set.region)}</b>${chip(full ? 'done' : n.have ? 'active' : 'todo', `${n.have}/${n.total}`)}</summary>`;
    for (const p of set.pages) {
      html += s.pages.has(p.id)
        ? `<details class="lore-page"><summary><span class="story-page-icon" aria-hidden="true">${glyphArtHTML('item-clue_scroll_easy', '📜', 20)}</span>${esc(p.title)}</summary><p>${esc(p.text)}</p></details>`
        : `<div class="lore-page missing">??? <small>Found by ${esc(HOW[p.from])}.</small></div>`;
    }
    html += `${foot}</details>`;
  }
  return html;
}

/** Wire the Story view and the scene overlay into the UI. */
export function installStoryUI(ui) {
  const game = ui.game;
  if (typeof document === 'undefined') return;
  const panel = document.getElementById('story-panel');
  const visible = () => panel && !panel.closest('.panel-view')?.classList.contains('hidden');
  const openSets = new Set();
  ui.renderStoryPanel = () => {
    if (!visible()) return;
    // Keep open sets (and pages) open across redraws.
    panel.querySelectorAll('details.story-set[open] > summary b').forEach((b) => openSets.add(b.textContent));
    panel.querySelectorAll('details.story-set:not([open]) > summary b').forEach((b) => openSets.delete(b.textContent));
    const html = storyPanelHTML(game);
    if (html === ui._storyHTML && panel.innerHTML) return;
    ui._storyHTML = html;
    panel.innerHTML = html;
    panel.querySelectorAll('details.story-set').forEach((d) => { if (openSets.has(d.querySelector('summary b')?.textContent)) d.open = true; });
  };
  panel?.addEventListener('click', (e) => {
    const go = e.target.closest?.('.q-go');
    if (go?.dataset.quest) { game.questTravel(go.dataset.quest); ui.renderStoryPanel(); return; }
    if (go?.dataset.storyNpc) {
      const npc = game.npcs.find((n) => n.alive && n.npcId === go.dataset.storyNpc);
      if (npc) game.goToNpc(npc);
      else game.msg('That resident is away from their post just now.', 'system');
      return;
    }
    if (go?.hasAttribute('data-homecoming')) {
      const tile = homecomingAnchor(game);
      if (tile) game.travelToTile(tile, { label: 'Kampong Glam homecoming' });
      else game.msg('The Monument approach is unavailable on this map.', 'system');
      return;
    }
    if (go?.dataset.tile) {
      const [x, y] = go.dataset.tile.split(',').map(Number);
      if (game.travelToTile({ x, y })) game.msg('You set off to find the guardian.', 'system');
      return;
    }
    const rp = e.target.closest?.('.story-replay');
    if (rp) { const [ch, part] = rp.dataset.replay.split(':'); game.story.replay(ch, part); }
  });
  const soon = () => ui._soon ? ui._soon('story', () => ui.renderStoryPanel(), 250) : ui.renderStoryPanel();
  for (const ev of ['story', 'quest', 'autoquest', 'autobattle', 'skills', 'levelup', 'play', 'gatherstreak', 'trailchange']) game.bus.on(ev, soon);

  // ---- The scene overlay ----
  const root = document.getElementById('game-root') || document.body;
  const el = document.createElement('div');
  el.id = 'story-scene';
  el.className = 'story-scene hidden';
  el.tabIndex = -1;
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-labelledby', 'scene-title');
  el.innerHTML = `
    <header class="ss-bar ss-top">
      <span class="ss-title" id="scene-title"></span>
      <button class="ss-skip" type="button" data-scene-action="skip" title="Skip (Esc)">Skip</button>
    </header>
    <div class="ss-bar ss-bottom" aria-hidden="true"></div>
    <div class="ss-bubble" inert>
      <div class="ss-copy" tabindex="0">
        <span class="ss-portrait none" aria-hidden="true"><img alt=""></span>
        <div class="ss-text" aria-live="polite" aria-atomic="true"><b class="ss-name"></b><p class="ss-line"></p></div>
      </div>
      <div class="ss-controls">
        <span class="ss-count"></span>
        <button type="button" data-scene-action="back" title="Previous line (←)">Back</button>
        <button type="button" data-scene-action="pause">Pause</button>
        <button type="button" data-scene-action="next" title="Next line (→)">Next</button>
      </div>
    </div>`;
  root.appendChild(el);
  const $ = (sel) => el.querySelector(sel);
  const bubble = $('.ss-bubble'), copy = $('.ss-copy'), text = $('.ss-text'), name = $('.ss-name'), caption = $('.ss-line');
  const title = $('.ss-title'), count = $('.ss-count'), portrait = $('.ss-portrait'), img = portrait.querySelector('img');
  const skip = $('.ss-skip'), back = $('[data-scene-action="back"]'), pause = $('[data-scene-action="pause"]'), next = $('[data-scene-action="next"]');
  let shownScene, shownLine, opener, artKey;
  // While a scene plays the HUD steps aside and the tip in the notice lane
  // hides (story.css; hudflags.js).
  const sceneFlags = () => {
    hudFlag('story-on', el.classList.contains('on'));
    bodyFlag('story-shown', !el.classList.contains('hidden'));
  };
  const update = () => {
    const s = game.story?.scene;
    if (!s || s.done) {
      if (!shownScene) return;
      const restore = el.contains(document.activeElement);
      el.classList.remove('on');
      el.classList.add('hidden');
      sceneFlags();
      bubble.classList.remove('shown');
      bubble.inert = true;
      if (restore && opener?.isConnected) opener.focus({ preventScroll: true });
      speakerModel(portrait,game,null);
      shownScene = shownLine = opener = artKey = null;
      return;
    }
    const still = s.reduce || motionOff(game);
    el.classList.toggle('still', still);
    if (s !== shownScene) {
      if (!shownScene) opener = document.activeElement;
      shownScene = s;
      shownLine = null;
      title.textContent = s.letter ? `A letter · ${s.title}` : s.title;
      el.classList.remove('hidden');
      if (!still) void el.offsetWidth;
      el.focus({ preventScroll: true });
    }
    el.classList.toggle('on', s.phase !== 'out');
    el.classList.toggle('letter', !!s.letter);
    sceneFlags();
    // Redrawn on every camera move of a scene: only what reads differently is
    // written (the same words again still restyle the HUD, see uifx.js).
    if (skip.disabled !== (s.phase === 'out')) skip.disabled = s.phase === 'out';
    const line = s.line;
    bubble.classList.toggle('shown', !!line);
    if (!line && el.contains(document.activeElement) && document.activeElement !== el) el.focus({ preventScroll: true });
    bubble.inert = !line;
    if (!line) return;
    if (back.disabled !== (s.i === 0)) back.disabled = s.i === 0;
    if (back.disabled && document.activeElement === back) next.focus({ preventScroll: true });
    setText(pause, s.paused ? 'Resume' : 'Pause');
    setAttr(pause, 'aria-label', s.paused ? 'Resume automatic advance' : 'Pause automatic advance');
    setText(next, s.i < s.lines.length - 1 ? 'Next' : 'Finish');
    setText(count, `${s.i + 1} / ${s.lines.length}`);
    if (line !== shownLine) {
      shownLine = line;
      name.textContent = line.name;
      caption.textContent = line.text;
      copy.scrollTop = 0;
      const art = speakerArt(line.who);
      const key = art ? `${art.src}|${art.filter}|${art.pos}|${art.size}` : '';
      const modeled=speakerModel(portrait,game,art?null:line.who,{scene:s,line,text:line.text});
      portrait.classList.toggle('none', !art&&!modeled);
      if (art && key !== artKey) {
        artKey = key;
        img.src = art.src;
        img.style.filter = art.filter || '';
        img.style.objectPosition = art.pos || '50% 20%';
        // Match the measured square crop while keeping the image proportional.
        // With contain, the longer dimension fills the box before zooming.
        const zoom = art.size && Math.max(...art.size.split(' ').map(parseFloat)) / 100;
        img.style.objectFit = zoom ? 'contain' : '';
        img.style.transformOrigin = art.pos || '';
        img.style.transform = zoom ? `scale(${zoom})` : '';
        cutoutPortrait(art.src, (src) => { if (artKey === key && img.getAttribute('src') !== src) img.src = src; });
        if (!still) swapIn(portrait, game);
      }
      if (!art) artKey = '';
      if (!still) swapIn(text, game);
    }
  };
  game.bus.on('storyscene', update);
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    const action = e.target.closest('button[data-scene-action]')?.dataset.sceneAction;
    if (action === 'skip') game.story.sceneSkip();
    else if (action === 'back') game.story.sceneBack();
    else if (action === 'pause') game.story.scenePause();
    else if (action === 'next' || e.target === el) game.story.sceneNext();
  });
  document.addEventListener('keydown', (e) => {
    if (!game.story?.scene || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    if (e.key === 'Tab') { keepTabInDialog(e, el); return; }
    const advance = e.key === 'Enter' || e.key === ' ';
    if (advance && !e.repeat && el.contains(e.target) && e.target.closest?.('button')) return;
    if (!advance && !['Escape', 'ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.key === 'Escape') game.story.sceneSkip();
    else if (e.key === 'ArrowLeft') game.story.sceneBack();
    else game.story.sceneNext();
  }, true);
}

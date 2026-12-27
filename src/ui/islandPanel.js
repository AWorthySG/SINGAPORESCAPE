// The island stays live while you move. Only the open panel needs to sample
// distances, and typing a name or opening an invite doesn't join anything.
import { nearbyPortrait } from './islandModels.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { ISLAND_RANGE, validChannel, validNickname } from '../arena/islandProtocol.js';
import { keyOwner } from '../data/keyboard.js';
import { MRT_FARE } from '../data/transport.js';
import { meetingPlace } from '../game/islandTravel.js';
import { drawIslandSticker } from '../render/islandPlayers.js';
import { heroArtSrc } from '../render/sprites.js';
import { keyboardBlocked } from './keyboard.js';
import { installIslandSocial } from './islandSocial.js';
import { openCommunity } from './community.js';

const activity = {
  idle: 'Resting', walk: 'Walking', fight: 'Fighting', mine: 'Mining',
  chop: 'Woodcutting', fish: 'Fishing', gather: 'Gathering',
};
const reactions = { wave: 'Wave', cheer: 'Cheer', heart: 'Heart', here: 'Over here!' };
const shortcut = 'Shift+P';
const friend = 'assets/icons/ui-hover-friend.webp';

function sticker(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.scale(2, 2);
    drawIslandSticker(ctx, kind, 16, 14, 0);
  }
  return canvas;
}

function createPanel() {
  const panel = document.createElement('section');
  panel.id = 'island-panel';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'island-title');
  panel.innerHTML = `
    <header>
      <img src="assets/icons/ui-hover-friend.webp" alt="" width="38" height="38">
      <h2 id="island-title">Shared island</h2>
      <kbd>Shift+P</kbd>
      <button type="button" class="is-close" aria-label="Close shared island" title="Close (Esc)">×</button>
    </header>
    <nav class="is-tabs" aria-label="Shared island activities" hidden>
      <button data-tab="people" aria-pressed="true">People</button>
      <button data-tab="party" aria-pressed="false">Party</button>
      <button data-tab="trade" aria-pressed="false">Trade</button>
      <button data-tab="guild" aria-pressed="false">Guild</button>
    </nav>
    <div class="is-content is-people">
      <section class="is-views" aria-label="Play together">
        <div><strong>One island, both views</strong>
          <small>Switch cameras here. Your character and party stay together.</small></div>
        <button class="is-camera" type="button">Try 3D</button>
      </section>
      <section class="is-invite" hidden>
        <div class="is-row">
          <div class="is-flex"><small>Meeting invite</small><strong></strong></div>
          <button class="is-dismiss" aria-label="Dismiss invitation">×</button>
        </div>
        <p></p>
        <button class="is-switch-invite">Leave &amp; switch</button>
      </section>
      <form class="is-join" novalidate autocomplete="off">
        <div class="is-switch" role="group" aria-label="Who can join">
          <button type="button" data-mode="public">Public</button>
          <button type="button" data-mode="code">By code</button>
        </div>
        <div class="is-row is-private" hidden>
          <input class="is-code" aria-label="Eight-character island code" placeholder="Island code" maxlength="8"
            spellcheck="false" autocapitalize="characters" autocorrect="off">
          <button type="button" class="is-random">New code</button>
        </div>
        <p class="is-privacy"></p>
        <label for="island-name">Public nickname</label>
        <input id="island-name" type="text" maxlength="16" placeholder="e.g. Kaya Toast" spellcheck="false"
          aria-describedby="island-name-hint" autocorrect="off">
        <small id="island-name-hint">3–16 letters, numbers or spaces. Start with a letter.</small>
        <button type="submit" class="is-primary">Join island</button>
        <small>Choose the same island and meeting point as your friends. Select a nearby player to invite them to a party or trade.</small>
      </form>
      <div class="is-session" hidden>
        <div class="is-row">
          <div class="is-flex"><strong class="is-me"></strong><small class="is-channel"></small></div>
          <button class="is-leave">Leave</button>
        </div>
        <p class="is-connection" role="status"></p>
        <section class="is-live" hidden>
          <label class="is-costume"><input type="checkbox" class="is-wear">
            <span>Show my gear and skills<small>Nearby players in both views can see your equipped designs and moves until you leave.</small></span>
          </label>
          <div class="is-switch">
            <button class="is-chat">Friends</button>
            <button class="is-finder">Find a party</button>
          </div>
          <div class="is-row"><h3>Nearby <span class="is-count"></span></h3><small class="is-pop"></small></div>
          <div class="is-peers" role="group" aria-label="Players within ${ISLAND_RANGE} tiles"></div>
          <p class="is-empty">No one within ${ISLAND_RANGE} tiles yet. Send a meeting link to a friend below.</p>
          <small class="is-pick">Choose a name here or right-click a player to invite, trade, walk over or mute.</small>
          <div class="is-row is-actions" hidden>
            <button class="is-add-friend">Add friend</button>
            <button class="is-party-invite is-primary">Invite to party</button>
            <button class="is-trade-invite is-primary">Trade items &amp; coins</button>
            <button class="is-raid-invite">Trade raid loot</button>
            <button class="is-primary is-approach" title="Walk to their current position once">Go to</button>
            <button class="is-mute" title="Hide this player on your device">Mute locally</button>
          </div>
          <div class="is-neighbour"></div>
          <h3>React to everyone nearby</h3>
          <div class="is-reactions"></div>
        </section>
        <details class="is-muted" hidden>
          <summary></summary>
          <div></div>
        </details>
      </div>
      <section class="is-rally">
        <div class="is-row">
          <img src="assets/icons/ui-mrt.webp" width="32" height="32" alt="">
          <h3>Meet at a station or town</h3>
        </div>
        <select aria-label="Meeting point"></select>
        <div class="is-row">
          <button class="is-travel">Ride · ${MRT_FARE} coins</button>
          <button class="is-copy is-primary">Copy link</button>
        </div>
        <input class="is-link" readonly aria-label="Meeting link to copy" hidden>
        <small></small>
      </section>
    </div>
    <div class="is-content is-other" hidden></div>
    <div class="is-feedback" role="status" hidden></div>`;
  return panel;
}

function reactionButtons(container) {
  for (const [kind, label] of Object.entries(reactions)) {
    const button = document.createElement('button');
    button.dataset.emote = kind;
    const art = sticker(kind);
    art.setAttribute('aria-hidden', 'true');
    button.append(art, label);
    container.append(button);
  }
}

// Keep each button mounted while its player moves, even if their distance
// order changes. The row being clicked or navigated by keyboard stays put.
function updatePeople(list, people, player, select) {
  const rows = new Map(Array.from(list.children, row => [row.dataset.id, row]));
  for (const person of people) {
    const id = String(person.id);
    let row = rows.get(id);
    if (!row) {
      row = document.createElement('button');
      row.className = 'is-person';
      row.dataset.id = id;
      row.innerHTML = `<span class="is-face"><img width="44" height="44" alt=""></span><span class="is-flex">
        <strong></strong><small></small></span><span class="is-distance"></span>`;
      row.onclick = () => select(person.id);
      list.append(row);
    }
    rows.delete(id);
    const src = heroArtSrc(person.cls) || friend;
    const face = row.firstElementChild;
    if (face.firstElementChild.getAttribute('src') !== src) face.firstElementChild.src = src;
    if (face.dataset.emote !== person.emote) {
      face.dataset.emote = person.emote;
      face.querySelector('canvas')?.remove();
      if (Object.hasOwn(reactions, person.emote)) {
        const art = sticker(person.emote);
        art.setAttribute('aria-label', reactions[person.emote]);
        face.append(art);
      }
    }
    const distance = Math.round(Math.hypot(person.x - player.fx, person.y - player.fy));
    const pressed = String(!!person.selected);
    if (row.getAttribute('aria-pressed') !== pressed) row.setAttribute('aria-pressed', pressed);
    const title = row.querySelector('strong'), subtitle = row.querySelector('small');
    const status = (CLASS_BY_ID[person.cls]?.name || 'Adventurer') + ' · ' + (activity[person.activity] || 'Exploring');
    const range = distance + (distance === 1 ? ' tile' : ' tiles');
    if (title.textContent !== person.name) title.textContent = person.name;
    if (subtitle.textContent !== status) subtitle.textContent = status;
    if (row.lastElementChild.textContent !== range) row.lastElementChild.textContent = range;
  }
  for (const row of rows.values()) row.remove();
}

export function installIslandPanel(ui, island) {
  const root = document.getElementById('game-root');
  const map = document.getElementById('minimap-panel');
  const toggle = document.createElement('button');
  toggle.id = 'island-toggle';
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-controls', 'island-panel');
  toggle.innerHTML = '<img width="25" height="25" src="' + friend + '" alt=""><span hidden></span>';
  map.append(toggle);
  const panel = createPanel();
  root.append(panel);
  const find = selector => panel.querySelector(selector);
  const form = find('form'), name = find('#island-name'), code = find('.is-code');
  const rally = find('select'), link = find('.is-link'), feedback = find('.is-feedback');
  const muted = find('.is-muted'), list = find('.is-peers'), game = ui.game;
  const outfits=nearbyPortrait(game,find('.is-neighbour'));
  const camera = find('.is-camera');
  camera.onclick = () => ui.setWorldView(!game.camera.view3d);
  ui.refreshIslandCamera = (three, busy) => {
    camera.disabled = busy;
    camera.textContent = busy ? 'Loading…' : three ? 'Use 2.5D' : 'Use 3D';
    if (!panel.hidden && !busy) refresh();
  };
  camera.hidden = !ui.setWorldView;
  camera.textContent = game.camera?.view3d ? 'Use 2.5D' : 'Use 3D';
  island.listen?.('wardrobe',id=>outfits.refresh(id));
  const costumes=find('.is-wear');
  costumes.onchange=()=>island.shareOutfit(costumes.checked);
  const hasShortcut = () => keyOwner(game.shortcutBindings, shortcut) === shortcut;
  const blocked = () => game.photoMode || game.pvpScene || game.arenaDuel || game.story?.scene || ui.modal;
  let byCode = false, selected, mutedKey, refreshTimer, noticeTimer, opener, invite;

  function notice(text) {
    clearTimeout(noticeTimer);
    feedback.textContent = text;
    feedback.hidden = !text;
    if (text) noticeTimer = setTimeout(() => { feedback.hidden = true; }, 4500);
  }

  function setMode(privateMode) {
    byCode = privateMode;
    find('[data-mode=public]').setAttribute('aria-pressed', String(!byCode));
    find('[data-mode=code]').setAttribute('aria-pressed', String(byCode));
    find('.is-private').hidden = !byCode;
    if (byCode && !code.value) code.value = island.newChannel();
    find('.is-privacy').textContent = (byCode ? 'Players with this code' : 'Anyone on the public island') +
      ' within ' + ISLAND_RANGE + ' tiles on your map can see your nickname, class, activity, position and reactions. Sharing continues when you change countries.';
    find('.is-rally small').textContent = byCode ? 'Anyone with the link gets the island code and meeting point.'
      : 'The link shares this meeting point on the public island.';
    link.hidden = true;
    notice('');
  }

  let rallyWorld;
  function fillMeetups() {
    if (rallyWorld === game.world) return;
    rallyWorld = game.world;
    link.hidden = true;
    rally.replaceChildren();
    for (const place of island.rallies()) rally.add(new Option(place.name, place.id));
    rally.value = island.rallyId;
    if (rally.selectedIndex < 0) rally.selectedIndex = 0;
    find('.is-rally h3').textContent = game.world.country ? 'Meet in ' + game.world.country : 'Meet at a Singapore station';
    find('.is-travel').textContent = game.world.country ? 'Walk to town' : 'Ride · ' + MRT_FARE + ' coins';
  }

  function prepareChannel() {
    if (island.state !== 'off') return true;
    const value = byCode ? code.value.trim().toUpperCase() : 'public';
    if (!island.setChannel(value)) {
      notice('Use eight letters or numbers for the island code.');
      code.focus();
      return false;
    }
    return true;
  }

  function dismissInvite() {
    invite = null;
    find('.is-invite').hidden = true;
  }

  // Selecting a meeting point never starts sharing or spends a fare.
  // A link to another channel can't silently end an active session.
  function applyInvite() {
    const { channel, place } = invite;
    if (island.channel !== channel && (island.state !== 'off' || !island.setChannel(channel))) {
      notice('Leave this island to use the invite.');
      return;
    }
    if (island.state === 'off') {
      code.value = channel === 'public' ? '' : channel;
      setMode(!!code.value);
    }
    island.rallyId = place.id;
    if ((game.world.country || 'Singapore') === place.country) rally.value = place.id;
    link.hidden = true;
    invite.applied = true;
    refresh();
  }

  function refreshMuted() {
    const entries = island.muted();
    const key = JSON.stringify(entries);
    if (key === mutedKey) return;
    mutedKey = key;
    muted.hidden = !entries.length;
    find('summary').textContent = 'Muted on this device (' + entries.length + ')';
    const container = find('.is-muted div');
    container.replaceChildren();
    for (const entry of entries) {
      const row = document.createElement('div'), label = document.createElement('span');
      const button = document.createElement('button');
      row.className = 'is-row';
      label.textContent = entry.name;
      button.textContent = 'Unmute';
      button.onclick = () => island.unmute(entry.id);
      row.append(label, button);
      container.append(row);
    }
  }

  function refresh() {
    const online = island.state === 'online', off = island.state === 'off';
    find('.is-tabs').hidden = !online;
    const people = online ? island.visible() : [];
    const count = toggle.lastElementChild;
    count.hidden = !online;
    count.textContent = String(people.length);
    toggle.dataset.state = island.state;
    toggle.title = 'Shared island' + (hasShortcut() ? ' (Shift+P)' : '') + (online ? ' · ' + people.length + ' nearby' : '');
    toggle.setAttribute('aria-label', toggle.title);
    if (hasShortcut()) toggle.setAttribute('aria-keyshortcuts', shortcut);
    else toggle.removeAttribute('aria-keyshortcuts');
    if (panel.hidden) return;
    if (blocked()) return close(false);
    fillMeetups();
    find('kbd').hidden = !hasShortcut();
    form.hidden = !off;
    find('.is-session').hidden = off;
    find('.is-live').hidden = !online;
    costumes.checked=!!island.showOutfit;
    find('.is-leave').textContent = island.state === 'error' ? 'Back' : 'Leave';
    find('.is-me').textContent = island.name;
    const country = game.world.country || 'Singapore';
    find('.is-channel').textContent = country + ' · ' +
      (island.channel === 'public' ? 'Public island' : 'Code ' + island.channel);
    if (invite) {
      const prompt = find('.is-invite p');
      const switchButton = find('.is-switch-invite');
      switchButton.hidden = !!invite.applied;
      switchButton.textContent = off ? 'Use invite' : 'Leave & switch';
      const channel = invite.channel === 'public' ? 'the public island' : 'island ' + invite.channel;
      const instruction = invite.place.country !== country
        ? 'Travel to ' + invite.place.country + ' from the Map first. Your meeting point will be waiting.'
        : 'Choose ' + (game.world.country ? 'Walk to town' : 'Ride') + ' below when you’re ready to travel.';
      prompt.textContent = invite.applied
        ? (off ? 'Join ' + channel + ' to share. ' : '') + instruction
        : 'This invite is for ' + channel + '. ' + (off ? 'Apply it before joining.' : 'Switching ends your current session.');
    }
    const status = find('.is-connection');
    status.hidden = off || online;
    status.textContent = island.message || (island.state === 'retrying' ? 'Reconnecting…' :
      island.state === 'error' ? 'Unable to connect. Go back to try again.' : 'Connecting…');
    selected = people.find(person => person.selected);
    find('.is-actions').hidden = !selected;
    outfits.show(selected);
    find('.is-count').textContent = String(people.length);
    find('.is-pop').textContent = island.population + ' on island';
    find('.is-empty').hidden = !!people.length;
    find('.is-pick').hidden = !people.length || !!selected;
    list.hidden = !people.length;
    updatePeople(list, people, game.player, id => island.select(selected?.id === id ? null : id));
    refreshMuted();
    const tray = find('.is-reactions');
    if (online && !tray.childElementCount) reactionButtons(tray);
    const cooling = !!island.myEmote;
    for (const button of tray.children) if (button.disabled !== cooling) button.disabled = cooling;
  }

  function open(id) {
    if (blocked()) return;
    if (id != null) { social.show('people'); island.select(id); }
    if (panel.hidden) {
      opener = document.activeElement;
      if (!ui._collapse?.panelPinned) ui._closeSidePanel?.();
      name.value = island.name || '';
      code.value = island.channel === 'public' ? '' : island.channel;
      setMode(!!code.value);
      fillMeetups();
      panel.hidden = false;
      if (id == null) social.reopen();
      toggle.setAttribute('aria-expanded', 'true');
      refreshTimer = setInterval(() => {
        if (blocked()) close(false);
        else if (island.state === 'online') refresh();
      }, 500);
    }
    refresh();
    const target = (id != null && list.querySelector('[aria-pressed=true]')) || find('.is-close');
    target.focus({ preventScroll: true });
    if (id != null) target.scrollIntoView({ block: 'nearest' });
  }

  function close(restore = true) {
    clearInterval(refreshTimer);
    outfits.remove();
    social.suspend();
    notice('');
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (restore) (opener?.offsetWidth && opener !== document.body ? opener : toggle).focus({ preventScroll: true });
  }

  const social = installIslandSocial(ui, island, { panel, toggle, open, close, notice });
  find('.is-chat').onclick = () => { close(false); openCommunity(ui); };
  find('.is-finder').onclick = () => { close(false); openCommunity(ui, 'finder'); };
  find('.is-add-friend').onclick = () => {
    if (selected && !island.command({ op: 'community.request', target: selected.id })) notice('Reconnect to send a request.');
  };
  find('.is-party-invite').onclick = () => selected && social.invite('party', selected.id);
  find('.is-trade-invite').onclick = () => selected && social.invite('trade', selected.id, 'character');
  find('.is-raid-invite').onclick = () => selected && social.invite('trade', selected.id, 'raid');
  ui.openSharedIsland = open;
  for (const tab of ['Party', 'People', 'Guild', 'Trade']) {
    ui['openShared' + tab] = () => {
      if (ui.modal?.locked) return;
      if (ui.modal) ui.closeModal();
      if (blocked()) return;
      open();
      social.show(tab.toLowerCase());
    };
  }
  ui.offerIslandRally = (channel, id) => {
    if (!validChannel(channel)) return false;
    const place = meetingPlace(game, id);
    if (!place || blocked()) return false;
    open();
    social.show('people');
    invite = { channel, place };
    find('.is-invite').hidden = false;
    find('.is-invite strong').textContent = place.name + ' · ' + place.country;
    find('.is-content').scrollTop = 0;
    if (island.state === 'off' || island.channel === channel) applyInvite();
    else refresh();
    return true;
  };
  find('.is-dismiss').onclick = dismissInvite;
  find('.is-switch-invite').onclick = () => {
    if (island.state !== 'off') island.leave();
    applyInvite();
  };
  toggle.onclick = () => panel.hidden ? open() : close();
  find('.is-close').onclick = () => close();
  find('[data-mode=public]').onclick = () => { if (byCode) dismissInvite(); setMode(false); };
  find('[data-mode=code]').onclick = () => { if (!byCode) dismissInvite(); setMode(true); };
  find('.is-random').onclick = () => { dismissInvite(); code.value = island.newChannel(); link.hidden = true; code.select(); };
  code.oninput = () => { dismissInvite(); link.hidden = true; };
  form.onsubmit = event => {
    event.preventDefault();
    if (!prepareChannel()) return;
    if (!validNickname(name.value.trim())) {
      notice('Start with A–Z. Use 3–16 letters, numbers or spaces.');
      name.focus();
      return;
    }
    if (!island.join(name.value.trim())) return notice('Choose a class before joining the island.');
    notice('');
    find('.is-leave').focus();
  };
  find('.is-leave').onclick = () => {
    const failed = island.state === 'error';
    island.leave();
    notice(failed ? '' : 'You left the island.');
    find('[data-mode][aria-pressed=true]').focus();
  };
  find('.is-approach').onclick = () => {
    if (selected) notice(island.approach(selected.id) ? 'Walking to ' + selected.name + '’s current position.' : 'Can’t walk there right now. See the log.');
  };
  find('.is-mute').onclick = () => {
    if (selected) {
      island.mute(selected.id);
      notice('Player muted on this device.');
    }
  };
  find('.is-reactions').onclick = event => {
    const kind = event.target.closest('button')?.dataset.emote;
    if (!kind || !island.emote(kind)) return;
    notice(reactions[kind] + ' sent nearby');
    refresh();
  };
  rally.onchange = () => { dismissInvite(); link.hidden = true; notice(''); };
  find('.is-travel').onclick = () => notice(island.travel(rally.value) ?
    'Heading to ' + rally.selectedOptions[0].text + '.' : 'You can’t travel there right now.');
  find('.is-copy').onclick = async () => {
    if (!prepareChannel()) return;
    const url = island.rallyLink(rally.value);
    if (!url) return notice('Please choose another meeting point.');
    try {
      await navigator.clipboard.writeText(url);
      notice('Meeting link copied.');
    } catch {
      if (panel.hidden) return;
      link.value = url;
      link.hidden = false;
      link.select();
      notice('Copy the selected meeting link.');
    }
  };

  // Leave the playfield interactive. Other HUD tools can take the space back.
  root.addEventListener('pointerdown', event => {
    if (!panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target) &&
        event.target.id !== 'game-canvas') close(false);
  }, true);
  window.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.altKey || event.metaKey ||
        root.inert || root.hidden || document.body.matches('.title-on,.account-required') ||
        game.photoMode || keyboardBlocked(ui, game)) return;
    const escape = event.key === 'Escape' && !panel.hidden;
    if (!escape && (!event.shiftKey || event.key.toLowerCase() !== 'p' || !hasShortcut() ||
        event.target.closest?.('input,select,textarea,[contenteditable]'))) return;
    event.preventDefault();
    if (panel.hidden) open();
    else close();
  }, true);
  island.subscribe(refresh);
  refresh();
}

// Private communications live in this window for the current connection.
// Every action names a contact handle, never a nickname or an account key.
import { RAID_BOSSES } from '../arena/islandRaid.js';
import { ACHIEVEMENTS } from '../data/achievements.js';
import { ITEMS } from '../data/items.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';
import { itemIconSVG } from '../render/icons.js';

const apps = new WeakMap();
const tabs = { friends: 'Friends', finder: 'Find a party', mentor: 'Mentors', settings: 'Privacy' };
const activities = {
  ...Object.fromEntries(Object.values(RAID_BOSSES).map(b => [b.id, b.name])),
  fishing: 'Fishing trip', gathering: 'Gathering', hawker: 'Hawker shift', mentor: 'Guided run', explore: 'Explore Singapore',
};
const favourites = ['Exploring', 'Boss battles', 'Fishing', 'Crafting', 'Trading', 'Hawkering', 'PvP'];
function node(parent, tag, label, style) {
  const n = document.createElement(tag);
  if (label != null) n.textContent = label;
  if (style) n.className = style;
  parent.append(n);
  return n;
}
const row = parent => node(parent, 'div', null, 'km-row');
const panel = (p, title) => {
  const n = node(p, 'section');
  if (title) node(n, 'h3', title);
  return n;
};
function button(p, label, click, style) {
  const b = node(p, 'button', label, style);
  b.type = 'button';
  b.onclick = click;
  return b;
}
function select(p, title, choices, value) {
  const label = node(p, 'label', title), s = node(label, 'select');
  for (const [id, name] of Object.entries(choices)) s.add(new Option(name, id));
  s.value = value;
  return s;
}
function check(p, label, value) {
  const box = node(p, 'label', null, 'km-switch');
  const input = node(box, 'input');
  input.type = 'checkbox';
  input.checked = value;
  box.append(label);
  return input;
}
function identity(parent, player, status) {
  const top = row(parent), icon = node(top, 'img');
  icon.src = heroArtSrc(player.cls) || 'assets/icons/ui-hover-friend.webp';
  icon.width = icon.height = 52;
  icon.alt = '';
  const body = node(top, 'div');
  node(body, 'strong', player.name);
  node(body, 'small', [CLASS_BY_ID[player.cls]?.name, status].filter(Boolean).join(' · '));
  return top;
}
function presence(friend) {
  if (friend.quiet) return 'Muted';
  if (friend.online == null) return 'Status private';
  if (friend.online) return friend.same ? 'On this island' : 'Online';
  return friend.seen ? 'Last seen ' + new Date(friend.seen).toLocaleString('en-SG',
    { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'Offline';
}
function createApp(ui, island) {
  let page, body, tabBar, status, contacts, board = [], selected, profile;
  let activity = 'merlion', friendly = true, pendingSync, delivery = '', saved = false;
  const letters = new Map(), drafts = new Map(), unread = new Set();
  const active = () => ui.modal?.kind === 'community' && body?.isConnected;
  const tell = text => { if (active()) status.textContent = text; };
  const send = (op, info) => {
    if (!island.command({ op: 'community.' + op, ...info })) tell('Reconnect to the shared island.');
  };
  const leaveTo = fn => { ui.closeModal(); fn(); };
  const party = () => leaveTo(() => ui.openSharedParty());
  const selectedFriend = () => contacts?.contacts.find(f => f.id === selected && f.state === 'friend');
  function badge() {
    const total = unread.size + (contacts?.contacts.filter(f => f.state === 'received' || f.role === 'invited').length || 0);
    const b = document.querySelector('#island-panel .is-chat');
    if (b) b.textContent = total ? 'Friends · ' + total : 'Friends';
    document.getElementById('island-toggle')?.classList.toggle('km-unread', total > 0);
  }

  function switchPage(tab) {
    selected = profile = null;
    page = tab;
    tell('');
    if (page === 'finder') send('board');
    else send('sync');
    render(true);
  }
  function choose(f) {
    selected = f.id;
    profile = null;
    unread.delete(f.id);
    badge();
    tell('');
    send('profile', { id: f.id });
    render(true);
  }

  function friends() {
    const people = contacts.contacts;
    const newPeople = panel(body, 'Meet someone');
    node(newPeople, 'p', 'Select a nearby player in People and choose Add friend. Accepted friends can meet and chat across islands.');
    const actions = row(newPeople);
    button(actions, 'Nearby players', () => leaveTo(() => ui.openSharedPeople()), 'km-primary');
    button(actions, 'Refresh', () => send('sync'));
    for (const state of ['received', 'friend', 'sent']) {
      const list = people.filter(f => f.state === state);
      if (!list.length) continue;
      node(body, 'h3', ({ received: 'Requests', friend: 'My friends', sent: 'Waiting for a reply' })[state] + ' · ' + list.length);
      for (const person of list) {
        const card = panel(body);
        const top = identity(card, person, state === 'friend' ? presence(person) : '');
        const id = person.id;
        if (state === 'friend') {
          button(top, unread.has(id) ? 'New message' : 'Open', () => choose(person), unread.has(id) ? 'km-primary' : '');
        } else if (state === 'received') {
          const r = row(card);
          button(r, 'Accept', () => send('accept', { id }), 'km-primary');
          button(r, 'Decline', () => send('remove', { id }));
          button(r, 'Block', () => send('block', { id }));
        } else button(top, 'Cancel request', () => send('remove', { id }));
      }
    }
  }

  function drawProfile(slot, f) {
    slot.replaceChildren();
    if (!profile || profile.id !== f.id) return;
    const info = [f.favourite, profile.wins + ' raid wins', ...f.badges];
    node(slot, 'p', info.join(' · '));
    const kit = row(slot);
    for (const id of profile.gear) {
      if (!Object.hasOwn(ITEMS, id) || !ITEMS[id].equip) continue;
      const item = node(kit, 'span', null, 'km-item');
      item.innerHTML = itemIconSVG(id, 28);
      item.append(ITEMS[id].name);
    }
    for (const id of profile.awards) {
      const award = ACHIEVEMENTS.find(a => a.id === id);
      if (award) node(kit, 'span', '★ ' + award.name, 'km-award');
    }
    if (kit.children.length) node(slot, 'small', 'Gear and awards are a snapshot shared by this player.');
  }

  function drawLetters(slot, f) {
    slot.replaceChildren();
    const entries = letters.get(f.id) || [];
    if (!entries.length) node(slot, 'small', 'New messages appear here until you leave or disconnect.');
    for (const entry of entries) {
      const letter = node(slot, 'div', null, 'km-letter' + (entry.own ? ' km-own' : ''));
      node(letter, 'small', (entry.own ? 'You' : entry.name) + ' · ' +
        new Date(entry.at).toLocaleTimeString('en-SG', { hour: '2-digit', minute: '2-digit' }));
      if (entry.room) {
        if (entry.own) node(letter, 'p', 'Shared your home');
        else button(letter, 'Visit home', () => leaveTo(() => ui.visitRoom(entry.room, entry.name)));
      } else if (entry.channel) {
        if (entry.own) node(letter, 'p', 'Sent an island invitation');
        else button(letter, 'Meet at Kampong Glam', () => leaveTo(() => ui.offerIslandRally(entry.channel, 'kampong_glam')));
      } else node(letter, 'p', entry.text);
    }
    slot.scrollTop = slot.scrollHeight;
  }
  function friend(f) {
    const id = f.id;
    button(body, '‹ Back to list', () => switchPage(page));
    const card = panel(body);
    identity(card, f, presence(f));
    drawProfile(node(card, 'div', null, 'km-profile'), f);
    if (f.same && f.canTalk) button(card, 'Invite to my party', () => send('invite', { id }), 'km-primary');
    const chat = panel(body, 'Private messages');
    if (!f.quiet) drawLetters(node(chat, 'div', null, 'km-letters'), f);
    if (f.online && f.canTalk) {
      const form = node(chat, 'form', null, 'km-row');
      const field = node(form, 'input');
      field.type = 'text';
      field.maxLength = 160;
      field.autocomplete = 'off';
      field.placeholder = 'Send a private message';
      field.setAttribute('aria-label', 'Message to ' + f.name);
      field.value = drafts.get(id) || '';
      field.oninput = () => drafts.set(id, field.value);
      node(form, 'button', 'Send', 'km-primary').type = 'submit';
      form.onsubmit = e => {
        e.preventDefault();
        const text = field.value.trim();
        if (!text) return;
        delivery = field.value;
        send('message', { id, text });
      };
      const options = row(chat);
      button(options, island.channel === 'public' ? 'Share public island' : 'Share private island code', () => send('rally', { id }));
      if (ui.shareRoom && ui.visitRoom) button(options, 'Share home', () => {
        const data = ui.shareRoom();
        if (data) send('home', { id, room: data });
        else tell('Set up your home first.');
      });
      node(chat, 'small', 'Keep personal details private. Sharing a private island gives this friend its code.');
    } else node(chat, 'p', f.online === false ? 'Your friend is offline. You can chat when they return.' : 'Messaging is unavailable. Check your privacy settings.');
    const options = row(panel(body));
    button(options, f.quiet ? 'Unmute' : 'Mute', () => send('quiet', { id, quiet: !f.quiet }));
    for (const [op, label] of [['remove', 'Remove friend'], ['block', 'Block contact']]) {
      button(options, label, () => {
        options.replaceChildren();
        node(options, 'p', label + ' — ' + f.name + '? This ends your friendship and any mentorship.');
        button(options, 'Cancel', () => render());
        button(options, label, () => send(op, { id }), 'km-danger');
      });
    }
  }

  function settings() {
    const { settings: s, blocks } = contacts;
    const p = panel(body, 'My privacy');
    const requests = check(p, 'Accept nearby friend requests', s.requests);
    const messages = check(p, 'Allow private messages and invites from friends', s.messages);
    const presence = check(p, 'Share online status and last seen with friends', s.presence);
    node(p, 'small', 'Hidden status disables incoming messages and invites. Nearby players can still see you on this island.');
    const profile = panel(body, 'My friend profile');
    const favourite = select(profile, 'Favourite activity', Object.fromEntries(favourites.map(x => [x, x])), s.favourite);
    const gear = check(profile, 'Share current equipment', !!s.gear?.length);
    const awards = check(profile, 'Share my three most recent awards', !!s.awards?.length);
    node(profile, 'small', 'Only friends can inspect this snapshot. Save again after changes or untick to remove it.');
    button(profile, 'Save preferences', () => {
      saved = true;
      send('settings', { requests: requests.checked, messages: messages.checked, presence: presence.checked,
        favourite: favourite.value, gear: gear.checked ? Object.values(ui.game.equipment.slots).filter(Boolean) : [],
        awards: awards.checked ? [...ui.game.achievements].slice(-3) : [] });
    }, 'km-primary');
    if (blocks.length) {
      const list = panel(body, 'Blocked contacts');
      for (const person of blocks) {
        const r = row(list);
        node(r, 'strong', person.name);
        button(r, 'Unblock', () => send('unblock', { id: person.id }));
      }
    }
  }

  function mentor() {
    const book = contacts, friends = book.contacts.filter(p => p.state === 'friend' && (!p.quiet || p.role));
    const top = panel(body, 'Learn a raid together');
    node(top, 'p', 'After your first raid win, offer to guide one friend. When both of you contribute to a victory, each earns an extra token for the first three wins in that role.');
    node(top, 'p', 'Three wins together unlock a profile badge. Your progress carries over if you change partners.');
    node(top, 'strong', 'Kampong Guide · ' + Math.min(3, book.teaching) + '/3   •   Island Graduate · ' + Math.min(3, book.learning) + '/3');
    button(top, 'Find a beginner group', () => { friendly = true; switchPage('finder'); }, 'km-primary');
    const active = friends.find(p => p.role);
    if (!active && !friends.length) button(top, 'Make a friend first', () => switchPage('friends'));
    for (const f of active ? [active] : friends) {
      const p = panel(body), top = identity(p, f, presence(f));
      const act = op => send(op, { id: f.id });
      if (f.role === 'invited') {
        node(p, 'p', f.name + ' offered to guide you.');
        button(p, 'Accept mentor', () => act('approve'), 'km-primary');
      } else if (f.role === 'offered') node(p, 'p', 'Waiting for a reply.');
      else if (f.role) {
        node(p, 'p', f.name + ' is your ' + (f.role === 'mentor' ? 'apprentice' : 'mentor') + ' · ' + f.guided + ' shared wins');
        button(p, 'Chat and invite', () => choose(f), 'km-primary');
      } else if (contacts.wins > 0) button(top, 'Offer to mentor', () => act('mentor'));
      if (f.role) button(p, ({ invited: 'Decline', offered: 'Withdraw' })[f.role] || 'End mentorship', () => act('end'));
    }
  }

  function finder() {
    const team = island.social.party?.data.party;
    const mine = board.find(g => g.mine);
    const top = panel(body, 'Find a group on this island');
    if (team) button(top, 'Open my party', party, 'km-primary');
    if (!team || team.leader === island.id) {
      const picker = select(top, 'Activity', activities, activity);
      picker.onchange = () => { activity = picker.value; };
      const kind = check(top, 'Beginner friendly', friendly);
      kind.onchange = () => { friendly = kind.checked; render(); };
      const r = row(top);
      if (!team) button(r, 'Find or host', () => send('quick', { activity, friendly }), 'km-primary');
      button(r, mine ? 'Update listing' : 'List my group', () => send('list', { activity, friendly }));
      if (mine) button(r, 'Stop listing', () => send('unlist'));
      node(top, 'small', 'Open listings let anyone on this island join your party of up to four. Find or host joins a matching group or starts a new one.');
      node(top, 'small', 'Only raid battles share rewards here. Other activities help you organise a meetup.');
    }
    const heading = row(body);
    node(heading, 'h3', 'Open parties');
    button(heading, 'Refresh', () => send('board'));
    const shown = board.filter(g => g.mine || team || !friendly || g.friendly);
    if (!shown.length) node(body, 'p', 'No matching groups yet. List yours to welcome other players.');
    for (const group of shown) {
      const p = panel(body);
      identity(p, group, (group.mine ? 'My group · ' : '') + group.size + '/4');
      node(p, 'strong', activities[group.activity] + (group.friendly ? ' · Beginner friendly' : ''));
      if (!team && group.size < 4) button(p, 'Join party', () => send('join', { id: group.id, activity: group.activity, friendly }), 'km-primary');
    }
  }

  function render(top = false) {
    if (!active()) return;
    const scroll = ui.el.modalBody.scrollTop;
    const typing = body.querySelector('form input') === document.activeElement;
    body.replaceChildren();
    tabBar.replaceChildren();
    for (const [tab, label] of Object.entries(tabs)) {
      const count = tab === 'friends' ? unread.size + (contacts?.contacts.filter(f => f.state === 'received').length || 0)
        : tab === 'mentor' && contacts?.contacts.some(f => f.role === 'invited') ? 1 : 0;
      button(tabBar, label + (count ? ' · ' + count : ''), () => switchPage(tab)).setAttribute('aria-pressed', String(tab === page));
    }
    if (!contacts) node(body, 'p', 'Loading your island contacts…');
    else if (selectedFriend()) friend(selectedFriend());
    else if (page === 'settings') settings();
    else if (page === 'finder') finder();
    else if (page === 'mentor') mentor();
    else friends();
    if (typing) body.querySelector('form input')?.focus({ preventScroll: true });
    ui.el.modalBody.scrollTop = top ? 0 : scroll;
  }
  function receive(data) {
    if (!data) {
      clearTimeout(pendingSync);
      letters.clear();
      drafts.clear();
      unread.clear();
      board = [];
      contacts = profile = selected = null;
      badge();
      if (active()) ui.closeModal();
      return;
    }
    if (data.kind === 'refresh') {
      clearTimeout(pendingSync);
      if (active() && page !== 'settings') pendingSync = setTimeout(() => {
        if (active()) send('sync');
      }, 800);
    } else if (data.kind === 'contacts') {
      const prev = contacts;
      contacts = data;
      for (const id of letters.keys()) {
        if (!data.contacts.some(row => row.id === id && row.state === 'friend')) {
          letters.delete(id);
          unread.delete(id);
          drafts.delete(id);
        }
      }
      if (prev) for (const row of data.contacts) {
        const last = prev.contacts.find(p => p.id === row.id);
        if (!last && row.state === 'received') ui.game.msg(row.name + ' sent you a friend request. Open Friends.', 'system');
        if (last?.role !== 'invited' && row.role === 'invited') ui.game.msg(row.name + ' offered to guide you. Open Mentors.', 'system');
      }
      if (active() && page === 'settings' && saved) {
        tell('Preferences saved.');
        saved = false;
      }
      if (!selectedFriend()) selected = profile = null;
      badge();
      render();
    } else if (data.kind === 'profile') {
      if (data.id !== selected) return;
      profile = data;
      const slot = active() && body.querySelector('.km-profile');
      if (slot && selectedFriend()) drawProfile(slot, selectedFriend());
    } else if (data.kind === 'message') {
      const thread = letters.get(data.id) || [];
      thread.push(data);
      letters.set(data.id, thread.slice(-24));
      const slot = active() && data.id === selected && body.querySelector('.km-letters');
      if (slot && selectedFriend()) {
        drawLetters(slot, selectedFriend());
        if (data.own && data.text) {
          const input = body.querySelector('form input');
          if (input && input.value === delivery) { input.value = ''; drafts.delete(data.id); }
        }
        tell('');
      } else if (!data.own) {
        unread.add(data.id);
        badge();
        ui.game.msg('Private message from ' + data.name + '. Open Friends to read it.', 'system');
        if (active() && page === 'friends' && !selected) render();
      }
    } else if (data.kind === 'finder') {
      board = data.listings;
      if (active() && page === 'finder') render();
    } else if (data.kind === 'joined') {
      if (active()) party();
    }
  }
  island.listen('community', receive);
  island.listen('notice', message => { if (message) tell(message); });
  return tab => {
    if (island.state !== 'online') { leaveTo(() => ui.openSharedPeople()); return; }
    page = Object.hasOwn(tabs, tab) ? tab : 'friends';
    selected = profile = null;
    ui.openModal('KampongChat', container => {
      ui.modal.kind = 'community';
      container.replaceChildren();
      const root = node(container, 'div', null, 'km-chat');
      tabBar = node(root, 'nav');
      tabBar.setAttribute('aria-label', 'KampongChat sections');
      status = node(root, 'div', null, 'km-status');
      status.setAttribute('role', 'status');
      body = node(root, 'div', null, 'km-body');
      render(true);
    });
    send('sync');
    if (page === 'finder') send('board');
  };
}

export function installCommunity(ui, island = ui.game.sharedIsland) {
  if (!apps.has(ui)) apps.set(ui, createApp(ui, island));
}

export function openCommunity(ui, page = 'friends') {
  installCommunity(ui);
  apps.get(ui)(page);
}

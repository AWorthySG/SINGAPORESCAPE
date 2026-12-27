import { guildPortrait } from './islandModels.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';

// Guild names and nicknames go through textContent. The roster uses the
// nickname and class chosen at enrolment, even on a different island.
function el(tag, style, text) {
  const node = document.createElement(tag);
  if (style) node.className = style;
  if (text != null) node.textContent = text;
  return node;
}
function button(text, onClick, style) {
  const b = el('button', style, text);
  b.type = 'button';
  b.onclick = onClick;
  return b;
}
function image(src, size) {
  const img = el('img');
  img.src = src;
  img.alt = '';
  img.width = img.height = size;
  return img;
}
function banner(name, description, src) {
  const box = el('div', 'ig-banner');
  const label = el('div');
  label.append(el('h3', '', name), el('small', '', description));
  box.append(image(src, 52), label);
  return box;
}

function entry(send) {
  const page = el('div', 'ig-stack');
  const switches = el('div', 'ig-actions');
  const form = el('form', 'ig-stack');
  form.autocomplete = 'off';
  const field = el('label', 'ig-label');
  const caption = el('span'), input = el('input');
  input.autocorrect = 'off';
  input.spellcheck = false;
  input.required = true;
  field.append(caption, input);
  const hint = el('small');
  const consent = el('label', 'ig-consent');
  const check = el('input');
  check.type = 'checkbox';
  check.required = true;
  consent.append(check, el('span', '', 'Share my current nickname and class with guild members across islands until I leave.'));
  const submit = el('button', 'is-primary');
  submit.type = 'submit';
  const join = button('Join a guild', () => mode(false));
  const found = button('Create guild', () => mode(true));
  switches.append(join, found);
  let creating;
  function mode(create) {
    if (creating === create) return;
    creating = create;
    found.setAttribute('aria-pressed', String(create));
    join.setAttribute('aria-pressed', String(!create));
    caption.textContent = create ? 'Guild name' : 'Guild invite code';
    input.value = '';
    input.maxLength = create ? 24 : 16;
    input.minLength = create ? 3 : 10;
    input.autocapitalize = create ? 'words' : 'characters';
    input.placeholder = create ? 'e.g. East Coast Otters' : 'XXXXX-XXXXX';
    hint.textContent = create ? 'Start with a letter. Use 3–24 letters, spaces or digits.' :
      'Ask your guild leader for a 10-character code. Island codes are separate.';
    check.checked = false;
    submit.textContent = create ? 'Create my guild' : 'Join guild';
  }
  mode(false);
  form.onsubmit = event => {
    event.preventDefault();
    if (check.checked) send(creating ? { op: 'guild.create', name: input.value, consent: true } :
      { op: 'guild.join', code: input.value, consent: true });
  };
  form.append(field, hint, consent, submit);
  page.append(banner('Guild hall', 'Earn new crests together in boss battles.', 'assets/icons/item-merlion_amulet.webp'),
    switches, form, el('small', '', 'Join one guild at a time. Your membership stays with you when you switch islands or sign out.'));
  return page;
}

function invites(code, request) {
  const box = el('details', 'ig-box');
  const summary = el('summary', '', 'Invite guildmates');
  const field = el('input', 'ig-code');
  field.readOnly = true;
  field.setAttribute('aria-label', 'Guild invite code');
  field.value = code.slice(0, 5) + '-' + code.slice(5);
  const actions = el('div', 'ig-actions');
  const feedback = el('small');
  feedback.setAttribute('role', 'status');
  actions.append(button('Copy code', async () => {
    try {
      await navigator.clipboard.writeText(field.value);
      feedback.textContent = 'Invite code copied.';
    } catch {
      field.select();
      feedback.textContent = 'Copy the selected invite code.';
    }
  }, 'is-primary'), button('Change code', () => request('rotate', 'Change code', 'Everyone with the old code will need a new one.')));
  box.append(summary, el('small', '', 'Anyone with this code can join. Send it privately.'), field, actions, feedback);
  return box;
}

function hall(guild, send, game, memory) {
  const { members, name, rank, points } = guild;
  const self = members.find(m => m.self);
  const page = el('div', 'ig-stack');
  const label = rank.name + ' crest · ' + points + (points === 1 ? ' point' : ' points');
  const crest = banner(name, label, 'assets/icons/item-' + rank.name.toLowerCase() + '_kiteshield.webp');
  const progress = el('div', 'ig-progress');
  const next = rank.next ? (rank.next - points) + ' to ' + rank.nextName : 'Top rank reached';
  const bar = el('progress');
  bar.max = rank.next ? rank.next - rank.start : 1;
  bar.value = rank.next ? points - rank.start : 1;
  bar.setAttribute('aria-label', next);
  progress.append(bar, el('strong', '', next));
  page.append(crest, progress, el('small', '', 'Each guildmate who contributes to a boss victory earns one guild point.'));
  guildPortrait(game,page,guild,memory);
  if (!self) return page;

  // Ask at the point of action. A fresh roster drops stale confirmations.
  function request(op, title, text, target) {
    const box = el('div', 'ig-box ig-confirm');
    const heading = el('strong', '', title + '?');
    const actions = el('div', 'ig-actions');
    const origin = document.activeElement;
    const cancel = button('Cancel', () => {
      box.remove();
      if (origin?.isConnected) origin.focus();
    });
    actions.append(cancel, button('Confirm', () => {
      if (send({ op: 'guild.' + op, self: self.id, target })) box.remove();
    }, 'ig-danger'));
    box.append(heading, el('p', '', text), actions);
    page.querySelector('.ig-confirm')?.remove();
    (origin?.closest?.('.ig-box') || page).append(box);
    cancel.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest' });
  }
  if (self.leader && guild.code) page.append(invites(guild.code, request));
  page.append(el('h3', '', 'Members · ' + members.length + ' / ' + guild.capacity));
  const roster = el('div', 'ig-roster');
  for (const m of members) {
    const manage = self.leader && !m.self;
    const card = el(manage ? 'details' : 'div', 'ig-box');
    const line = el(manage ? 'summary' : 'div', 'ig-person');
    const label = el('div');
    const role = m.leader ? 'Leader · ' : '';
    label.append(el('strong', '', m.name + (m.self ? ' (you)' : '')),
      el('small', '', role + (CLASS_BY_ID[m.cls]?.name || 'Adventurer')));
    line.append(image(heroArtSrc(m.cls) || 'assets/icons/ui-hover-friend.webp', 36), label,
      el('span', 'ig-wins', m.wins + (m.wins === 1 ? ' win' : ' wins')));
    card.append(line);
    if (manage) {
      line.append(el('span', 'ig-more', '⌄'));
      const actions = el('div', 'ig-actions');
      actions.append(button('Make leader', () => request('transfer', 'Make ' + m.name + ' leader',
        'You will become a member and the invite code will change.', m.id)),
      button('Remove', () => request('kick', 'Remove ' + m.name, 'They will leave the guild. The invite code will change.', m.id), 'ig-danger'));
      card.append(actions);
    }
    roster.append(card);
  }
  page.append(roster);
  if (self.leader && members.length > 1) {
    page.append(el('small', '', 'Select a member to manage them. Pass on leadership before leaving.'));
  } else {
    const title = self.leader ? 'Disband guild' : 'Leave guild';
    const message = self.leader ? 'This permanently removes the guild, its crest and all its points.' :
      'The guild keeps its points. You will need an invite to rejoin and your win count will start over.';
    page.append(button(title, () => request('leave', title, message), 'ig-danger'));
  }
  return page;
}

export function createGuildView(parent, send, game) {
  const memory={};
  const root = el('section', 'is-guild');
  parent.append(root);
  let signature;
  return {
    update(guild) {
      const key = JSON.stringify(guild || null);
      if (key === signature) return;
      signature = key;
      root.replaceChildren(guild ? hall(guild, send, game, memory) : entry(send));
    },
    destroy() { root.remove(); },
  };
}

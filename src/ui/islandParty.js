import { partyPortrait } from './islandModels.js';
import { LINK_MS, RAID_BOSSES, raidKit, raidPair } from '../arena/islandRaid.js';
import { CLASS_BY_ID } from '../data/classes.js';
import { heroArtSrc } from '../render/sprites.js';

const bosses = Object.values(RAID_BOSSES);
const bossFor = id => bosses.find(boss => boss.id === id) || bosses[0];

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text != null) el.textContent = text;
  return el;
}

function picture(src, size) {
  const img = element('img');
  img.width = img.height = size;
  img.alt = '';
  img.src = src;
  return img;
}

function button(label, key, run, style = '') {
  const b = element('button', style, label);
  b.type = 'button';
  b.dataset.partyControl = key;
  b.onclick = run;
  return b;
}

// The ready count includes the leader. A disconnected member still occupies
// their place but cannot carry a ready vote into the next round.
export function partyReadiness(party, myId) {
  const players = party.players;
  const me = players.find(p => p.id === myId);
  const ready = players.filter(p => p.online && p.ready).length;
  const leader = party.leader === myId;
  const canReady = !!me?.online && players.length >= 2 && players.length <= 4 && !party.active;
  return { me, leader, ready, canReady, canStart: leader && canReady && ready === players.length };
}

function resultCard(result) {
  const boss = bossFor(result.bossId);
  const card = element('div', 'ip-result ' + (result.won ? 'ip-win' : 'ip-loss'));
  card.setAttribute('role', 'status');
  const info = element('div');
  info.append(element('strong', '', (result.won ? 'Victory' : 'Defeat') + ' · ' + boss.name),
    element('small', '', result.summary || (result.won ? 'View your rewards in Trade.' : 'Regroup and try again.')));
  card.append(picture('assets/creatures/boss-portraits/' + boss.asset + '.webp', 48), info);
  return card;
}

function encounter(boss, choose) {
  const card = element('section', 'ip-boss');
  card.dataset.boss = boss.id;
  if (choose) {
    const group = element('div', 'ip-choices');
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', 'Choose a boss');
    for (const option of bosses) {
      const choice = button('', option.id, () => choose(option.id), 'ip-choice');
      choice.setAttribute('aria-label', option.name + ' · ' + option.difficulty);
      choice.setAttribute('aria-pressed', String(option.id === boss.id));
      choice.title = option.name;
      choice.append(picture('assets/creatures/bosses/' + option.asset + '.webp', 58), option.difficulty);
      group.append(choice);
    }
    card.append(group);
  }
  const title = element('div');
  title.append(element('small', '', boss.region + (choose ? '' : ' · ' + boss.difficulty)),
    element('h3', '', boss.name), element('p', '', boss.tactic));
  if (!choose) card.append(picture('assets/creatures/bosses/' + boss.asset + '.webp', 80));
  card.append(title);
  return card;
}

function memberRow(player, isMe, isLeader, active, remove) {
  const row = element('li', 'ip-member');
  const info = element('div');
  const status = !player.online ? 'Offline' : active ? 'In battle' : player.ready ? 'Ready' : 'Waiting';
  const label = element('strong', '', player.name + (isMe ? ' (you)' : ''));
  if (isLeader) {
    const star = element('span', 'ip-star', '★ ');
    star.setAttribute('aria-label', 'Party leader');
    star.title = 'Party leader';
    label.prepend(star);
  }
  info.append(label, element('small', '', CLASS_BY_ID[player.cls]?.name || 'Adventurer'));
  row.append(picture(heroArtSrc(player.cls) || 'assets/icons/ui-hover-friend.webp', 40), info,
    element('span', 'ip-vote ip-' + (active && player.online ? 'ready' : status.toLowerCase()), status));
  if (remove) {
    const kick = button('×', 'kick-' + player.id, remove, 'ip-remove');
    kick.title = 'Remove ' + player.name;
    kick.setAttribute('aria-label', kick.title);
    row.append(kick);
  }
  return row;
}

export function createPartyView(parent, send, game) {
  const memory={};
  let exhibit;
  const stop=game?.sharedIsland?.listen?.('wardrobe',()=>exhibit?.refresh());
  const root = element('div', 'ip-party');
  parent.append(root);
  let key, preview = bosses[0], confirmation;

  function confirm(source, question, label, command) {
    confirmation?.remove();
    const prompt = confirmation = element('div', 'ip-prompt');
    const actions = element('div', 'ip-pair');
    const cancel = button('Cancel', 'cancel', () => { prompt.remove(); source.focus(); });
    actions.append(cancel, button(label, 'confirm', () => {
      prompt.remove();
      send(command);
    }, 'is-leave'));
    prompt.append(element('strong', '', question), actions);
    const member = source.closest('.ip-member');
    if (member) member.append(prompt);
    else source.closest('.ip-heading').after(prompt);
    cancel.focus();
  }

  function lobby(invite) {
    if (invite) {
      const invitation = element('section', 'ip-prompt');
      const pair = element('div', 'ip-pair');
      pair.append(button('Join party', 'join', () => send({ op: 'party.accept', id: invite.id }), 'is-primary'),
        button('Decline', 'decline', () => send({ op: 'party.decline', id: invite.id })));
      invitation.append(element('strong', '', invite.name + ' invited you to a party.'), pair);
      root.append(invitation);
    }
    root.append(element('h3', '', 'Boss battles · 2–4 players'),
      element('p', '', 'Form a party and invite nearby players from People. Fight together in real time to earn tradeable loot and help your guild.'));
    if (!invite) root.append(button('Create party', 'create', () => send({ op: 'party.create' }), 'is-primary'));
    root.append(element('strong', '', 'Preview a boss'), encounter(preview, id => {
      preview = bossFor(id);
      render(null, invite, null, id);
    }));
    exhibit=partyPortrait(game,root,null,null,preview,memory);
  }

  function roster(party, myId) {
    const { me, leader, ready, canReady, canStart } = partyReadiness(party, myId);
    const boss = bossFor(party.bossId);
    const heading = element('div', 'ip-heading');
    heading.append(element('h3', '', 'Party · ' + party.players.length + '/4'));
    if (!party.active) heading.append(button('Leave party', 'leave', e =>
      confirm(e.currentTarget, 'Leave your party?', 'Leave', { op: 'party.leave' }), 'ip-leave'));
    root.append(heading);
    const members = element('ul', 'ip-members');
    for (const p of party.players) {
      const remove = leader && !party.active && p.id !== myId ? e =>
        confirm(e.currentTarget, 'Remove ' + p.name + ' from the party?', 'Remove', { op: 'party.kick', target: p.id }) : null;
      members.append(memberRow(p, p.id === myId, p.id === party.leader, party.active, remove));
    }
    root.append(members);
    if(!party.active)exhibit=partyPortrait(game,root,party,myId,boss,memory);
    if (party.active) {
      root.append(encounter(boss), button('Return to battle', 'resume', () => send({ op: 'party.resume' }), 'is-primary'));
      return;
    }
    if (leader && party.players.length < 4) root.append(element('p', '', 'Select a nearby player in People to invite them.'));
    root.append(encounter(boss, leader ? bossId => {
      if (bossId !== party.bossId) send({ op: 'party.choose', bossId });
    } : null));
    const kit = raidKit(me?.cls);
    if (kit) {
      const skill = element('div', 'ip-technique');
      skill.append(element('strong', '', 'Your skill · ' + kit.name), element('small', '', kit.description));
      const pairs = party.players.map(p => ({ p, pair: raidPair(me.cls, p.cls) })).filter(row => row.pair);
      if (pairs.length) {
        skill.append(element('strong', '', 'Team skills · cast within ' + LINK_MS / 1000 + 's of each other'));
        for (const { p, pair } of pairs) {
          skill.append(element('small', '', p.name + ' · ' + pair.name + ' · ' + pair.detail));
        }
      }
      root.append(skill);
    }
    const hint = party.players.length < 2 ? 'You need at least one teammate.' :
      !leader && me?.ready ? 'Your leader can start when everyone is ready.' :
      'Everyone must be ready. Changing the boss resets readiness.';
    const votes = element('p', '', ready + '/' + party.players.length + ' ready. ' + hint);
    votes.setAttribute('role', 'status');
    const controls = element('div', leader ? 'ip-pair' : 'ip-single');
    const vote = button(me?.ready ? 'Unready' : 'Ready', 'ready',
      () => send({ op: 'party.ready', ready: !me.ready }), me?.ready ? '' : 'is-primary');
    vote.disabled = !canReady;
    controls.append(vote);
    if (leader) {
      const start = button('Start battle', 'start', () => send({ op: 'party.start' }), canStart ? 'is-primary' : '');
      start.disabled = !canStart;
      controls.append(start);
    }
    root.append(votes, controls, element('small', '', 'Equip your raid relic in Trade before the battle.'));
  }

  let lastResult;
  function render(party, invite, myId, nextFocus) {
    const focus = nextFocus || (root.contains(document.activeElement) && document.activeElement.dataset.partyControl);
    exhibit?.remove();exhibit=null;
    root.replaceChildren();
    confirmation = null;
    if (lastResult && !party?.active) root.append(resultCard(lastResult));
    if (party) roster(party, myId);
    else lobby(invite);
    if (focus) {
      const matching = Array.from(root.querySelectorAll('button')).find(b => b.dataset.partyControl === focus);
      matching?.focus({ preventScroll: true });
    }
  }

  return {
    update(data, myId) {
      const { party, invite, result } = data || {};
      const next = JSON.stringify([myId, party, invite, result]);
      if (key === next) return;
      key = next;
      lastResult = result;
      render(party, invite, myId);
    },
    destroy() { stop?.();exhibit?.remove();root.remove(); },
  };
}

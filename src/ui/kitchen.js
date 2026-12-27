import { DISHES, STATIONS, ROTATION_MS, TIPS_PER_TOKEN, assignment, optionsFor, roleAt, stationsOf } from '../arena/islandKitchen.js';
import { dishCard } from './serving.js';
import { getItem } from '../data/items.js';
import { itemIconSVG } from '../render/icons.js';
import { heroArtSrc } from '../render/sprites.js';

function node(parent, tag, cls, caption) {
  const child = document.createElement(tag);
  if (cls) child.className = cls;
  if (caption != null) child.textContent = caption;
  parent.append(child);
  return child;
}
function button(parent, caption, key, click, cls) {
  const el = node(parent, 'button', cls, caption);
  el.type = 'button';
  el.dataset.kitchen = key;
  el.onclick = click;
  return el;
}
const seconds = ms => Math.max(0, Math.ceil(ms / 1000));
const clock = ms => Math.floor(seconds(ms) / 60) + ':' + String(seconds(ms) % 60).padStart(2, '0');

export function installKitchen(ui, island) {
  island.listen('kitchen', data => ui.modal?.kitchen?.draw(data));
  island.listen('notice', message => {
    if (message) ui.modal?.kitchen?.say(message);
  });
}

export function openKitchen(ui) {
  const island = ui.game.sharedIsland;
  ui.openModal('Makan · Marina Bay', body => {
    const modal = ui.modal;
    if (modal.kitchen) return;
    body.replaceChildren();
    const root = node(body, 'section', 'mk-shift');
    const header = node(root, 'div', 'mk-header');
    const stall = node(header, 'img');
    stall.src = 'assets/world/obj-hawker_counter.webp';
    stall.alt = '';
    const name = node(header, 'div');
    node(name, 'strong', '', 'Marina Bay kitchen');
    const tagline = node(name, 'span', '', 'Hawker co-op · 2–4 players');
    const countdown = node(header, 'time');
    const notice = node(root, 'div', 'mk-flash', 'Connecting to the kitchen…');
    notice.setAttribute('role', 'status');
    const content = node(root, 'div', 'mk-content');
    let timer, stamp = 0, state, times = [], closed = false, nextTap = 0;
    const serverTime = () => (state?.now || 0) + performance.now() - stamp;
    function say(text) { notice.textContent = text; }
    function send(op, extras) {
      if (closed) return;
      if (!island.command({ op: 'kitchen.' + op, id: state?.id, ...extras })) {
        say('Connection lost. Rejoin your island and open Makan again.');
      }
    }
    function lobby(data) {
      tagline.textContent = 'Hawker co-op · 2–4 players';
      say('Three minutes together. Ingredients are provided and no rent is needed.');
      const start = node(content, 'div', 'mk-bar');
      button(start, 'Open a kitchen', 'create', () => send('create'), 'mk-go');
      button(start, 'Refresh', 'view', () => send('view'));
      node(content, 'h3', '', 'Open kitchens');
      if (!data.lobbies.length) node(content, 'p', '', 'No one is recruiting. Open a kitchen and invite friends on this island to join from Makan.');
      for (const { id, name, size } of data.lobbies) {
        const row = node(content, 'div', 'mk-bar');
        node(row, 'strong', '', name + ' · ' + size + '/4');
        button(row, 'Join', id, () => send('join', { id }), 'mk-go');
      }
      if (data.report) {
        const { served, missed, tips, tokens, balance, tasks, best } = data.report;
        const report = node(content, 'section', 'mk-report');
        node(report, 'h3', '', 'Last shift · ' + served + ' served');
        node(report, 'p', '', missed + ' missed · Personal best ' + best + ' served');
        node(report, 'strong', '', tasks + ' steps · +' + tips + ' tips · +' + tokens + (tokens === 1 ? ' raid token' : ' raid tokens'));
        node(report, 'small', '', balance + '/' + TIPS_PER_TOKEN + ' tips towards your next token.');
      }
      instructions();
    }
    function instructions() {
      const help = node(content, 'details', 'mk-help');
      node(help, 'summary', '', 'How do shifts and tips work?');
      node(help, 'p', '', 'Read the ticket and tap the matching choice at your station. A mistake costs 4 seconds of patience and resets the streak. Stations rotate every 45 seconds.');
      node(help, 'p', '', 'Round two and three bring the lunch rush. Each completed order gives all helpers 3 tips each, plus 1 for fast service and 1 from the third order in a streak. Critics tip double.');
      node(help, 'p', '', 'Every ' + TIPS_PER_TOKEN + ' tips pays a raid token into Trade. Unspent tips carry over. Closing Makan leaves your station. Your share arrives when the shift ends.');
    }
    function crew(data) {
      const { start, round, queue, crew, score, served, streak, note } = data;
      const me = crew.find(p => p.id === island.id);
      if (!me) return;
      tagline.textContent = start ? 'You · ' + stationsOf(me.id, round, crew) : 'Meet your team · ' + crew.length + '/4';
      say(note || (start ? 'Check your tickets.' : 'The shift starts when everyone is ready.'));
      if (start) {
        const bar = node(content, 'div', 'mk-totals');
        node(bar, 'span', '', (round === 1 || round === 2 ? 'Rush' : 'Round') + ' ' + (round + 1) + '/4');
        node(bar, 'span', '', served + ' served');
        node(bar, 'span', '', streak + ' in a row');
        node(bar, 'span', '', score + ' tips');
      }
      const roster = node(content, 'div', 'mk-crew');
      for (const p of crew) {
        const row = node(roster, 'div', p === me ? 'mk-mine' : '');
        const img = node(row, 'img');
        img.alt = '';
        img.src = heroArtSrc(p.cls) || 'assets/icons/ui-hover-friend.webp';
        const label = node(row, 'div');
        node(label, 'b', '', p === me ? 'You' : p.name);
        node(label, 'small', '', stationsOf(p.id, round, crew) + (!start && p.ready ? ' ✓' : ''));
      }
      if (!start) {
        node(content, 'p', '', 'First handle ' + stationsOf(me.id, round, crew) + '. Stations rotate automatically every 45 seconds. Joining or leaving resets ready votes.');
        const row = node(content, 'div', 'mk-bar');
        const ready = button(row, me.ready ? 'Unready' : 'Ready for service', 'ready',
          () => send('ready', { ready: !me.ready }), 'mk-go');
        ready.disabled = crew.length < 2;
        if (ready.disabled) node(row, 'small', '', 'Waiting for a second player');
      } else {
        const strip = node(content, 'div', 'mk-bar');
        node(strip, 'strong', '', 'Order queue');
        const rotate = node(strip, 'small');
        times.push(now => { rotate.textContent = (round === 3 ? 'Closing in ' : 'Swap in ') + seconds(start + (round + 1) * ROTATION_MS - now) + 's'; });
        if (!queue.length) node(content, 'p', '', 'Counter clear. Waiting for the next customer…');
        const grid = node(content, 'div', 'mk-orders');
        for (const order of queue) ticket(grid, data, order, me);
      }
      button(content, start ? 'Leave shift' : 'Leave kitchen', 'leave', () => send('leave'), 'mk-leave');
      instructions();
    }
    function ticket(grid, data, order, me) {
      const { id, dish, step, vip, expires } = order;
      const owner = roleAt(step, data.round, data.crew);
      const mine = me === owner;
      const card = node(grid, 'article', mine ? 'mk-ticket mk-live' : 'mk-ticket');
      const title = node(card, 'div', 'mk-bar');
      node(title, 'b', '', '#' + id + (vip ? ' · Critic ★' : '') + ' · ' + STATIONS[step]);
      const wait = node(title, 'time');
      const remaining = node(card, 'progress');
      remaining.max = 32000;
      remaining.setAttribute('aria-label', 'Patience for order ' + id);
      const titleRow = node(card, 'div', 'mk-food');
      const item = DISHES[dish][0];
      const art=node(titleRow,'span');
      if(!dishCard(ui.game,item,art,83))art.innerHTML=itemIconSVG(item,44);
      const details = node(titleRow, 'div');
      node(details, 'strong', '', getItem(item).name);
      node(details, 'small', '', assignment(order, 2) + ' · ' + assignment(order, 3));
      if (mine) {
        const cue = ['Prepare ', 'Method · ', 'Serve with ', 'Deliver to '][step] + assignment(order);
        node(card, 'b', 'mk-cue', cue);
        const buttons = node(card, 'div', 'mk-actions');
        for (const choice of optionsFor(order)) {
          button(buttons, choice, id + '/' + step + '/' + choice, () => {
            if (state !== data || serverTime() >= expires || performance.now() < nextTap) return;
            nextTap = performance.now() + 650;
            send('work', { order: id, step, choice });
          });
        }
      } else node(card, 'small', 'mk-waiting', 'With ' + owner.name + ' · Step ' + (step + 1) + '/4');
      times.push(now => {
        remaining.value = Math.max(0, expires - now);
        wait.textContent = seconds(expires - now) + 's';
        card.classList.toggle('mk-low', expires - now < 8000);
      });
    }
    function tick() {
      if (!state) return;
      const now = serverTime();
      countdown.textContent = state.until ? clock(state.until - now) : '';
      for (const fn of times) fn(now);
    }
    function draw(data) {
      if (closed) return;
      const focus = root.contains(document.activeElement) && document.activeElement.dataset.kitchen;
      state = data;
      stamp = performance.now();
      times = [];
      content.replaceChildren();
      if (!data) {
        say('You left the island. Reconnect and reopen Makan to see your last shift.');
        countdown.textContent = '';
        return;
      }
      if (data.id) crew(data);
      else lobby(data);
      if (focus) [...root.querySelectorAll('button')].find(b => b.dataset.kitchen === focus)?.focus({ preventScroll: true });
      tick();
    }
    modal.kitchen = { draw, say };
    modal.leaveArena = () => {
      clearInterval(timer);
      send('close');
      closed = true;
    };
    timer = setInterval(tick, 200);
    send('view');
  }, { back: () => ui.openPhone(), backLabel: 'Phone' });
}

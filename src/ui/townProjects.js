import { PROJECTS, projectReady, readNeighbourhoods } from '../data/townProjects.js';
import { ITEMS } from '../data/items.js';
import { OBJECTS } from '../data/objects.js';
import { TERRAIN } from '../data/world.js';
import { marketCheckpoint } from '../game/marketCheckpoint.js';
import { exchangeStock } from '../game/characterExchange.js';

const places = new WeakMap();
const fmt = n => n.toLocaleString('en-SG');
const units = (id, n) => fmt(n) + ' × ' + ITEMS[id].name;
function el(parent, tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  parent.append(n);
  return n;
}
function button(parent, title, fn, cls) {
  const b = el(parent, 'button', title, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function picture(card, project) {
  const img = el(card, 'img');
  img.src = 'assets/world/obj-' + project.object + '.webp';
  img.alt = '';
}

// Pick an empty plot with a walkable border. Never occupy a road, another
// object's footprint, a spawn or the route a character is following.
function buildShop(game, p) {
  const w = game.world;
  const centre = w.station(p.station);
  if (!centre) return;
  const def = OBJECTS[p.object], [width, depth] = def.footprint || [1, 1];
  const held = new Set([game.player, ...(game.player.path || []), ...game.npcs].flatMap(n =>
    [w.idx(n.x, n.y), w.idx(n.tx, n.ty), w.idx(n.spawnX, n.spawnY)]));
  function clear(x, y) {
    for (let row = y - depth; row <= y + 1; row++) {
      for (let col = x - 1; col <= x + width; col++) {
        if (w.isBlocked(col, row) || w.objectAt(col, row) || held.has(w.idx(col, row))) return false;
        if (col >= x && col < x + width && row > y - depth && row <= y && w.terrainAt(col, row) !== TERRAIN.GRASS) return false;
      }
    }
    return true;
  }
  for (let d = 3; d <= 24; d++) {
    for (let y = centre.y - d; y <= centre.y + d; y++) for (let x = centre.x - d; x <= centre.x + d; x++) {
      if (Math.max(Math.abs(x - centre.x), Math.abs(y - centre.y)) !== d || !clear(x, y)) continue;
      const obj = w.addObject(p.object, x, y, { communityShop: p.id, def: { ...def, verb: 'Visit', name: p.name } });
      w._walkComponents = null;
      return obj;
    }
  }
  // A densely built neighbourhood can use the station concourse.
  return { x: centre.x, y: centre.y, concourse: true, communityShop: p.id };
}
function installShops(game, totals) {
  const saved = game.neighbourhoods ||= readNeighbourhoods();
  if (!places.has(game.world)) places.set(game.world, new Map());
  const sites = places.get(game.world);
  for (const p of PROJECTS) {
    if (totals && projectReady(p, totals[p.id]) && !saved.open.includes(p.id)) {
      saved.open.push(p.id);
      game.saveSoon = true;
      game.msg(p.name + ' is open! Visit it through Phone → Projects.', 'level');
    }
    if (!sites.has(p.id) && saved.open.includes(p.id)) sites.set(p.id, buildShop(game, p));
  }
  return sites;
}
export function installTownProjects(ui) {
  const g = ui.game;
  ui.openCommunityShop = obj => {
    const p = PROJECTS.find(row => row.id === obj.communityShop);
    if (!p || !g.player.alive || ui.modal?.locked) return false;
    const [give, qty, receive, count] = p.barter;
    const nearby = () => Math.max(Math.abs(g.player.x - obj.x), Math.abs(g.player.y - obj.y)) <= 5;
    ui.openModal(p.name, body => {
      const card = el(body, 'div', '', 'sg-projects');
      const box = el(card, 'article');
      picture(box, p);
      el(box, 'h3', obj.concourse ? 'Station pop-up' : 'Community counter');
      el(box, 'p', 'Give ' + units(give, qty) + ' from your Bag. Receive ' + units(receive, count) + '.');
      const actions = el(box, 'div', '', 'sg-actions');
      const note = el(box, 'p');
      note.setAttribute('role', 'status');
      if (!nearby()) button(actions, 'Directions', () => {
        ui.openWorldMap({ x: obj.x, y: obj.y + (obj.concourse ? 0 : 1), label: p.name });
      });
      else button(actions, 'Exchange', () => {
        if (!nearby() || !g.player.alive || g.sharedIsland.sync.tradePending) {
          note.textContent = 'Return to the counter to trade.'; return;
        }
        if (g.inventory.count(give) < qty || g.inventory.canAdd(receive, count) < count) {
          note.textContent = 'Check the items in your Bag.'; return;
        }
        g.inventory.remove(give, qty);
        g.inventory.add(receive, count);
        g.saveSoon = true;
        note.textContent = 'Received ' + units(receive, count) + '. You have ' + fmt(g.inventory.count(give)) + ' ' + ITEMS[give].name + ' left.';
      });
      body.replaceChildren(card);
    }, { back: () => openTownProjects(ui), backLabel: 'Projects' });
    return true;
  };
  installShops(g);
  g.bus.on('tick', () => { if (!places.has(g.world)) installShops(g); });
}

export function openTownProjects(ui) {
  const game = ui.game, sync = game.sharedIsland.sync;
  const open = () => openTownProjects(ui);
  let totals;
  const view = (title, draw, back = open, locked = false) => {
    ui.openModal(title, body => {
      const box = document.createElement('div');
      box.className = 'sg-projects';
      body.replaceChildren(box);
      draw(box);
    }, { back, locked, backLabel: back === ui.openPhone ? 'Phone' : 'Projects' });
  };
  function edit(project) {
    view(project.name, box => {
      const possible = exchangeStock(game).filter(row =>
        Object.hasOwn(project.costs, row.id) && (totals[project.id]?.[row.id] || 0) < project.costs[row.id]);
      if (!possible.length) {
        el(box, 'p', 'You have no outstanding supplies for this project. Bring one of the requested items in your Bag or bank.');
        button(box, 'Back to the list', open);
        return;
      }
      el(box, 'h3', 'Choose your contribution');
      const select = el(box, 'select');
      select.setAttribute('aria-label', 'Item and source');
      possible.forEach((r, i) => select.add(new Option((r.source === 'bag' ? 'Bag' : 'Bank') + ' · ' + units(r.id, r.qty), i)));
      const limit = el(box, 'p');
      const controls = el(box, 'div', '', 'sg-actions');
      const input = el(controls, 'input');
      input.type = 'number'; input.min = 1; input.step = 1; input.inputMode = 'numeric';
      input.setAttribute('aria-label', 'How many to give');
      select.onchange = () => {
        const r = possible[select.selectedIndex];
        const need = project.costs[r.id] - (totals[project.id]?.[r.id] || 0);
        input.max = Math.min(r.qty, need);
        input.value = 1;
        limit.textContent = fmt(need) + ' needed · You can give up to ' + fmt(Number(input.max)) + '.';
      };
      select.onchange();
      button(controls, 'Max', () => { input.value = input.max; }, 'sg-back');
      button(controls, 'Review', () => {
        input.required = true;
        if (!input.reportValidity()) return;
        const { id, source } = possible[select.selectedIndex];
        const qty = Number(input.value);
        view('Confirm contribution', root => {
          el(root, 'h3', project.name);
          el(root, 'p', 'Permanently give ' + units(id, qty) + ' from your ' + (source === 'bag' ? 'Bag' : 'bank') + '? This helps everyone and cannot be refunded.', 'sg-warn');
          const actions = el(root, 'div', '', 'sg-actions');
          button(actions, 'Change', () => edit(project), 'sg-back');
          const give = button(actions, 'Give now', async () => {
            if (give.disabled) return;
            give.disabled = true;
            view('Making your contribution', box => {
              el(box, 'p', 'Saving…').setAttribute('role', 'status');
            }, null, true);
            const modal = ui.modal;
            let result, message;
            try {
              result = await marketCheckpoint(game, sync, { action: 'projects', op: 'give', project: project.id, source, item: id, qty },
                text => {
                  const status = ui.el.modalBody.querySelector('[role="status"]');
                  if (modal === ui.modal && status) status.textContent = text;
                });
              if (result.totals) installShops(game, result.totals);
              message = 'Thank you! ' + units(id, qty) + ' contributed to ' + project.name + '.';
            } catch (err) { message = err.message; }
            if (modal !== ui.modal) return;
            modal.locked = false;
            view('Community projects', box => {
              el(box, 'p', message);
              button(box, 'View progress', open);
            });
          });
        });
      });
    });
  }
  function display(root) {
    const sites = installShops(game, totals);
    el(root, 'p', 'Everyone contributes to the same neighbourhoods. Even one log counts.');
    for (const p of PROJECTS) {
      const card = el(root, 'article');
      picture(card, p);
      el(card, 'h3', p.name);
      el(card, 'p', p.description);
      const site = sites.get(p.id);
      if (site) {
        button(card, site.concourse ? 'Visit station counter' : 'Visit new counter', () => ui.openCommunityShop(site));
        continue;
      }
      for (const [id, goal] of Object.entries(p.costs)) {
        const have = totals[p.id]?.[id] || 0;
        const row = el(card, 'div', '', 'sg-target');
        el(row, 'b', ITEMS[id].name);
        el(row, 'span', fmt(have) + ' / ' + fmt(goal));
        const progress = el(row, 'progress');
        progress.max = goal; progress.value = have; progress.setAttribute('aria-label', ITEMS[id].name);
      }
      button(card, 'Contribute', () => edit(p));
    }
  }
  view('Community projects', root => {
    el(root, 'p', 'Getting the latest contributions…');
    sync.api.call('arena', { method: 'POST', token: sync.account?.token, body: { action: 'projects', op: 'list' } }).then(reply => {
      if (!root.isConnected) return;
      root.replaceChildren();
      if (!reply.ok) {
        el(root, 'p', reply.error || 'Could not load the board.', 'sg-fail');
        button(root, 'Try again', open);
        return;
      }
      totals = reply.data.totals;
      display(root);
    });
  }, ui.openPhone);
}

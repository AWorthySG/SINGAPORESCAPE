import { ITEMS } from '../data/items.js';
import { PET_BY_ID } from '../game/pets.js';
import { itemIconSVG } from '../render/icons.js';
import { drawWardrobe } from './wardrobeui.js';
import { loadCutoutPortraits } from '../render/worldcutout.js';
import { petArt } from './collectionui.js';
import {
  PROPERTIES, FURNITURE, OUTFITS, FINISHES, TRAITS, ACCESSORIES, COATS, MARKINGS,
  arrange, canShow, roomItem, moveHome, personal, readRoom, shareRoom, pal, following,
  stage, phase, bond, feed, breed, mealGain, assist,
} from '../game/personal.js';

const pages = { home: 'City home', pets: 'Companions', wardrobe: 'Wardrobe' };
const fmt = n => n.toLocaleString('en-SG');
const clamp = n => Math.max(0, Math.min(100, Math.round(n)));
function el(root, tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = 'ps-' + cls;
  if (text != null) n.textContent = text;
  root.append(n);
  return n;
}
function button(root, text, fn, pressed = null) {
  const b = el(root, 'button', '', text);
  b.type = 'button';
  b.onclick = fn;
  if (pressed != null) b.setAttribute('aria-pressed', pressed);
  return b;
}
function select(root, label, options, run) {
  const row = el(root, 'label', 'field', label);
  const box = el(row, 'select');
  options.forEach(([value, text]) => box.add(new Option(text, value)));
  if (run) box.onchange = () => run(box.value);
  return box;
}
function item(root, id, size = 42) {
  const a = el(root, 'span', 'item');
  a.innerHTML = itemIconSVG(id, size);
  a.setAttribute('aria-hidden', 'true');
}
function room(root, { p, t }, choose, pick, place) {
  const [name, , cap, colour, district] = PROPERTIES[p];
  el(root, 'h3', '', district + ' · ' + name);
  const scene = el(root, 'div', 'scene');
  scene.style.setProperty('--ps-wall', colour);
  const window = el(scene, 'div', 'window');
  window.innerHTML = '<i></i><i></i><i></i><i></i><i></i>';
  el(scene, 'span', 'slots', t.length + '/' + cap);
  const floor = el(scene, 'div', 'floor');
  const map = el(floor, 'div', 'map');
  t.forEach(([id, x, y], i) => {
    const node = choose ? button(map, '', () => choose(i), pick === i) : el(map, 'div');
    node.className = 'ps-piece ' + (FURNITURE.includes(id) ? 'ps-furn' : ITEMS[id].equip ? 'ps-plinth' : 'ps-tank');
    node.style.left = x + '%'; node.style.top = y + '%'; node.style.zIndex = y + 1;
    node.title = ITEMS[id].name;
    node.setAttribute('aria-label', node.title);
    item(node, id, 66);
  });
  if (place) floor.onclick = e => {
    if (e.target.closest('.ps-piece')) return;
    const r = map.getBoundingClientRect();
    place(clamp((e.clientX - r.left) / r.width * 100), clamp((e.clientY - r.top) / r.height * 100));
  };
}

function decorate(root, g, view, refresh) {
  const s = personal(g), rows = s.rooms[s.p], pick = view.pick;
  const choose = i => { view.pick = i; refresh(); };
  const place = (x, y) => {
    if (pick == null) return refresh('Pick a decoration below, then tap the floor.');
    if (!arrange(g, pick, x, y)) return refresh('No room or that item is no longer available.');
    if (typeof pick === 'string') view.pick = rows.length - 1;
    refresh('Placed. Tap the floor again to move it.');
  };
  room(root, shareRoom(g), choose, pick, place);
  const id = typeof pick === 'string' ? pick : rows[pick]?.[0];
  if (id) {
    el(root, 'strong', '', ITEMS[id].name + ' · tap the floor to ' + (typeof pick === 'number' ? 'move' : 'place'));
    const controls = el(root, 'div', 'row');
    if (typeof pick === 'number') {
      const [,x,y] = rows[pick];
      for (const [label, dx, dy] of [['←',-6,0],['↑',0,-6],['↓',0,6],['→',6,0]]) {
        button(controls, label, () => place(clamp(x+dx), clamp(y+dy)));
      }
      button(controls, 'Remove', () => { rows.splice(pick,1); g.saveSoon = true; choose(null); });
    } else button(controls, 'Place in centre', () => place(50,50));
    button(controls, 'Done', () => choose(null));
  } else el(root, 'p', '', 'Choose a replica and tap anywhere on the floor. Originals stay with you.');
  const tabs = el(root, 'div', 'row');
  for (const label of ['Furniture', 'Gear', 'Fish', 'Move home']) {
    button(tabs, label, () => { view.shelf = label; choose(null); }, label === view.shelf);
  }
  if (view.shelf === 'Move home') {
    el(root, 'p', '', fmt(g.inventory.count('coins')) + ' Bag coins · a one-time purchase keeps each home and its layout. Your Kranji plot stays separate.');
    const list = el(root,'div','grid');
    PROPERTIES.forEach(([label, price, slots, colour, district], i) => {
      const owned = s.owned.includes(i);
      const b = button(list, '', () => {
        if (!owned && view.purchase !== i) { view.purchase = i; return refresh('Tap Confirm purchase to spend ' + fmt(price) + ' coins.'); }
        if (!moveHome(g,i)) return refresh('Carry enough coins in your Bag.');
        view.shelf = 'Furniture'; view.purchase = null; refresh('Welcome to ' + district + '!');
      }, s.p === i);
      b.style.borderTop = '6px solid ' + colour;
      el(b,'strong','',label);
      el(b,'small','',district + ' · ' + slots + ' spaces');
      el(b,'span','', i === s.p ? 'Current home' : owned ? 'Move in' :
        (view.purchase === i ? 'Confirm purchase · ' : '') + fmt(price) + ' coins');
      b.disabled = i === s.p || (!owned && price > g.inventory.count('coins'));
    });
    return;
  }
  const fish = view.shelf === 'Fish', gear = view.shelf === 'Gear';
  const ids = fish ? Object.keys(g.lifePlay?.album || {}) : gear ?
    [...new Set([...Object.values(g.equipment.slots), ...g.inventory.slots.map(r => r?.id), ...g.bank.items.map(r => r.id)])]
      .filter(id => ITEMS[id]?.equip) : FURNITURE;
  const available = ids.filter(id => roomItem(id) && (gear || canShow(g,id)));
  el(root,'p','',fish ? 'Every personal catch unlocks a miniature aquarium.' : gear ?
    'Choose equipment you wear or keep in your Bag or bank.' : 'Three free designs. Make more at a Construction workbench.');
  if (rows.length >= PROPERTIES[s.p][2]) el(root,'p','','All spaces filled. Select a piece to remove it, or move to a larger home.');
  if (rows.length) {
    const list = select(root,'Placed items', [['','Pick a piece'], ...rows.map(([k],i) => [i, (i+1) + ' · ' + ITEMS[k].name])],
      value => choose(value === '' ? null : Number(value)));
    if (Number.isInteger(pick)) list.value = pick;
  }
  const grid = el(root,'div','grid');
  function fill(filter = '') {
    grid.replaceChildren();
    const matches = available.filter(k => ITEMS[k].name.toLowerCase().includes(filter));
    let count = 0;
    function more() {
      for (const k of matches.slice(count,count+24)) {
        const b = button(grid,'',() => choose(k),pick === k);
        item(b,k);
        el(b,'span','',ITEMS[k].name);
        if (fish) el(b,'small','',g.lifePlay.album[k].cm + ' cm · personal best');
        b.disabled = rows.length >= PROPERTIES[s.p][2];
      }
      count += 24;
      if (matches.length > count) {
        const b = button(grid, 'Show more', () => { b.remove(); more(); });
      }
    }
    more();
    if (!matches.length) el(grid,'span','','No matching pieces yet.');
  }
  if (available.length > 12) {
    const search = document.createElement('input');
    search.type = 'search'; search.placeholder = 'Find a display piece'; search.setAttribute('aria-label', search.placeholder);
    search.oninput = () => fill(search.value.trim().toLowerCase());
    root.insertBefore(search,grid);
  }
  fill();
}

function dress(root, g, view, refresh) {
  const s = personal(g);
  const stage = el(root,'div','stage');
  const canvas = el(stage,'canvas');
  const copy = el(stage,'div');
  el(copy,'h3','',OUTFITS[s.outfit][0]);
  el(copy,'strong','',FINISHES[s.finish][0] + ' weapon finish');
  el(copy,'p','','Only your look changes. Your class, attacks and equipment stats stay the same.');
  drawWardrobe(canvas,g);
  function wear(k,i) {
    if (k === 'outfit' && i === 8 && !g.kills?.mangrove_hydra) return;
    s[k] = i; g.saveSoon = true; refresh('Look saved.');
  }
  el(root,'h3','','Outfit');
  const outfits = el(root,'div','grid');
  OUTFITS.forEach(([name,id],i) => {
    const b = button(outfits, '', () => wear('outfit',i), s.outfit === i);
    const image = el(b,'img','look');
    image.src = 'assets/creatures/hero/mascot/' + (id || g.jobClass) + '.webp';
    image.alt = '';
    el(b,'span','',name);
    if (i === 8 && !g.kills?.mangrove_hydra) {
      el(b,'small','','Defeat Mangrove Hydra'); b.disabled = true;
    }
  });
  el(root,'h3','','Weapon finish');
  const swatches = el(root,'div','row');
  FINISHES.forEach(([name,tint],i) => {
    const b = button(swatches,name,() => wear('finish',i),s.finish === i);
    const dot = el(b,'i','dot'); dot.style.filter = tint;
  });
}

function nursery(root, g, view, refresh) {
  const s = personal(g);
  const family = Object.keys(g.pets.owned).map(id => pal(g,id)).filter(Boolean).concat(s.young);
  function name(p) {
    const n = s.young.indexOf(p);
    return PET_BY_ID[p.id].name + (n < 0 ? '' : ' Jr. ' + (n+1));
  }
  const active = following(g);
  const p = family.includes(view.pet) ? view.pet : active || family[0];
  const row = el(root,'div','row');
  for (const [id, price] of [['pet_kopi_chick',0],['pet_kaya_otter',150]]) {
    if (g.pets.owned[id]) continue;
    const b = button(row, '', () => {
      if (g.pets.owned[id] || g.inventory.count('coins') < price) return refresh('Carry enough Bag coins.');
      if (price) g.inventory.remove('coins',price);
      g.pets.grant(id);
      view.pet = pal(g,id);
      refresh('Welcome, ' + name(view.pet) + '!');
    });
    el(b,'span').innerHTML = petArt(id,44);
    el(b,'span','', 'Adopt ' + PET_BY_ID[id].name + ' · ' + (price ? '150 Bag coins' : 'Free'));
  }
  if (!p) {
    el(root,'p','','Adopt a companion to start building your bond. Rare pets also join you through life skills and boss battles.');
    return;
  }
  if (family.length > 1) {
    const who = select(root,'Companion',family.map((c,i) => [i, name(c) + ' · ' + phase(c) + ' · ' + c.bond + '/100']),
      k => { view.pet = family[Number(k)]; refresh(); });
    who.value = family.indexOf(p);
  }
  const [trait, preference, action] = TRAITS[p.trait];
  const card = el(root,'div','stage');
  const portrait = el(card,'div','portrait');
  portrait.innerHTML = petArt(p.id,90 + stage(p)*11);
  loadCutoutPortraits(portrait);
  portrait.style.filter = COATS[p.coat][1];
  const copy = el(card,'div');
  el(copy,'h3','',phase(p) + ' ' + name(p));
  el(copy,'p','',trait + ' · ' + COATS[p.coat][0] + ' coat · ' + MARKINGS[p.pattern]);
  el(copy,'strong','','Bond ' + p.bond + '/100');
  const bar = el(copy,'progress'); bar.max = 100; bar.value = p.bond; bar.setAttribute('aria-label','Bond');
  el(copy,'small','',stage(p) === 2 ? 'Fully evolved' : stage(p) ? 'Guardian at 80' : 'Grown at 30');
  const follow = el(root,'div','row');
  button(follow, active === p ? 'Send home' : 'Follow me', () => {
    if (active === p) g.pets.dismiss();
    else {
      if (!g.pets.summon(p.id)) return;
      s.child = s.young.indexOf(p) + 1;
    }
    view.pet = p;
    refresh(active === p ? 'Resting at home.' : name(p) + ' is following you.');
  });
  const accessory = select(follow,'Accessory',ACCESSORIES.map((a,i) => [i,a]), i => {
    p.accessory = Number(i); g.saveSoon = true; refresh('Accessory saved.');
  });
  accessory.value = p.accessory;
  el(root,'p','',action + ' outside combat. ' + (stage(p) ? 'All companions share a cooldown.' : 'Unlocks at 30 bond.'));
  const help = button(root,'',() => refresh(assist(g) ? 'Your companion helped out!' :
    'Leave combat first and use this when your meter is below full.'));
  const meals = [...new Set(g.inventory.slots.map(t => t?.id))].filter(k => mealGain(p,k))
    .sort((a,b) => mealGain(p,b) - mealGain(p,a));
  let give;
  if (p.bond < 100) {
    el(root,'h3','','Care');
    el(root,'p','', 'Gain 1 bond every 30 seconds of training together. Favourite food gives 12 bond. Other meals give 6.');
    if (meals.length) {
      const dish = select(root,preference + ' preferred',meals.map(k => [k,ITEMS[k].name + ' · +' + mealGain(p,k)]));
      give = button(root,'',() => refresh(feed(g,p,dish.value) ? 'Meal shared.' : 'Check your Bag and feeding time.'));
    } else el(root,'small','','Bring food in your Bag. ' + preference + ' preferred.');
  }
  const label = (b, text, until, blocked) => {
    const left = Math.ceil((until-g.playMs)/1000);
    b.disabled = blocked || left > 0;
    b.textContent = text + (left > 0 ? ' · ' + left + 's' : '');
  };
  view.update = () => {
    if (bar.value !== p.bond) return refresh();
    label(help, active !== p ? 'Follow to assist' : 'Ask for help', s.abilityAt, active !== p || !stage(p));
    if (give) label(give, 'Feed one', p.nextMeal, false);
  };
  view.update();
  el(root,'h3','','Nursery · ' + s.young.length + '/12');
  const partners = family.filter(v => v !== p && stage(v));
  if (s.young.length >= 12) el(root,'p','','The nursery is full.');
  else if (!stage(p) || !partners.length) el(root,'p','','Raise two companions to 30 bond to breed them. Their little one inherits a look, personality and coat.');
  else {
    const partner = select(root, 'Second parent',partners.map((c,i) => [i,name(c) + ' · ' + TRAITS[c.trait][0] + ' · ' + COATS[c.coat][0]]));
    el(root,'p','','Each child takes one permanent nursery place and inherits one parent’s pattern. A 5% chance of a rare moonstone coat, otherwise a parent’s colour.');
    button(root,'Breed · 250 Bag coins',() => {
      const child = breed(g,p,partners[Number(partner.value)]);
      if (child) view.pet = child;
      refresh(child ? 'Welcome, ' + name(child) + '!' : 'Check your Bag coins and nursery space.');
    });
  }
}

export function openPersonal(ui, page = 'home') {
  const g = ui.game;
  if (!g.jobClass || g.pvpScene || ui.modal?.locked) return;
  const view = { page, shelf: 'Furniture', pick: null };
  const draw = (body, text) => {
    body.replaceChildren();
    view.update = null;
    const root = el(body,'section','panel');
    const refresh = next => {
      if (!root.isConnected) return;
      const before = body.scrollTop;
      draw(body,next);
      body.scrollTop = before;
    };
    const nav = el(root,'nav','row');
    for (const [key, title] of Object.entries(pages)) {
      button(nav,title,() => { view.page = key; refresh(); body.scrollTop = 0; },key === view.page);
    }
    if (text && typeof text === 'string') el(root,'div','message',text).setAttribute('role','status');
    if (view.page === 'wardrobe') dress(root,g,view,refresh);
    else if (view.page === 'pets') nursery(root,g,view,refresh);
    else decorate(root,g,view,refresh);
    ui.personalUpdate = () => { if (root.isConnected) view.update?.(); };
  };
  ui.openModal('My place',draw);
  ui.modal.kind = 'personal';
}

export function installPersonal(ui) {
  const g = ui.game;
  ui.openPersonal = page => openPersonal(ui,page);
  ui.shareRoom = () => shareRoom(g);
  ui.visitRoom = (data,name) => {
    if (g.pvpScene || ui.modal?.locked) return;
    const snapshot = readRoom(data);
    ui.openModal('Visiting a friend', body => {
      body.replaceChildren();
      const root = el(body,'section','panel');
      el(root,'strong','',String(name).slice(0,16) + ' shared this home');
      room(root,snapshot);
      el(root,'p','',snapshot.t.map(([id]) => ITEMS[id].name).join(' · ') || 'Ready to decorate');
      button(root,'My city home',() => ui.openPersonal('home'));
    });
  };
  let nextBond = g.playMs + 30000;
  g.bus.on('xp', e => {
    if (!g.pets.active || !e?.amount || g.playMs < nextBond) return;
    nextBond = g.playMs + 30000;
    const p = following(g);
    if (p && p.bond < 100) bond(g,p,1);
  });
  g.bus.on('tick', () => {
    if (ui.modal?.kind === 'personal') ui.personalUpdate?.();
    else ui.personalUpdate = null;
  });
}

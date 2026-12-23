import { getItem } from '../data/items.js';
import { SKILL_BY_ID } from '../data/skills.js';
import { SMELT, SMITH, smithToolRows } from '../data/smithing.js';
import { CRAFT } from '../data/crafting.js';
import { conRecipes } from '../data/construction.js';
import { DISHES } from '../data/cooking.js';
import { AWORTHY_CRAFT_LEVEL, AWORTHY_CREST, HIGH_TIERS } from '../data/aworthyEquipment.js';
import { workshopLevel } from '../data/resourcelevels.js';
import { COOKING, makeXp } from '../game/skilling.js';
import { makeCap, nextJob, tradeRecipes, WORKSHOP_ACTIONS } from '../game/autoprocess.js';
import { itemIconSVG, lazyIcon } from '../render/icons.js';
import { makeInputs, makeLabel, makeQtyOf, makeQtyRow } from './makeqty.js';
import { craftingRecipeKey, setCraftingProject } from '../game/craftingtracker.js';
import { fieldWorkshopRecipes } from '../game/skillguide.js';
import { mountItemSourcePanel } from './skillguideui.js';
import { canCompareGear } from '../game/gearcomparison.js';
import { gearCompareButton } from './gearcompareui.js';
import { openTakeApart, openGadgets } from './tinkerui.js';
import { openGlyphBinding } from './enchantui.js';
import { glyphAdviceHTML, glyphEffectHTML } from './glyphguide.js';

const TINKER_GROUPS = [['cogs', 'Cogs (from bars)'], ['gadgets', 'Gadgets for your life skills'], ['kits', 'Repair kits']];
const ENCHANT_GROUPS = [['runes', 'Runes for Magic'], ['glyphs', 'Glyphs (bind onto gear)'], ['charms', 'Charms (one use, ten minutes)']];

const number = new Intl.NumberFormat('en-GB');
const format = (n) => number.format(n);

export function recipeDetails(game, skill, kind, recipe) {
  const r = kind === 'cook' ? COOKING[recipe] : recipe;
  const toolId = kind === 'smith' ? 'hammer' : r.tool;
  const inputs = makeInputs(kind, recipe).map(({ id, qty }) => ({
    id, qty, available: game.inventory.count(id),
  }));
  const level = game.skills.level(skill);
  const tool = toolId ? { name: getItem(toolId === 'brush' ? 'soft_brush' : toolId).name, ready: game.hasTool(toolId) } : null;
  const batches = Math.min(...inputs.map(({ qty, available }) => Math.floor(available / qty)));
  return {
    result: r.result, label: r.label || getItem(r.result).name, yield: r.qty || 1, level, requiredLevel: r.level, tool, inputs, batches,
    xp: Math.round(game.skills.xpAtLevel(skill, makeXp(game, skill, r.xp, r.result), 'resource')),
    ready: level >= r.level && (!tool || tool.ready) && batches > 0,
  };
}

function action(label, fn) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', fn);
  return button;
}

function recipeItemLink(id, label, openSource) {
  const link = action(label, () => openSource(id, link));
  link.className = 'recipe-item-link';
  link.dataset.recipeItem = id;
  link.setAttribute('aria-label', `Where to get ${label}`);
  return link;
}

function renderCard(ui, details, skill, verb, onMake, openSource) {
  const card = document.createElement('article');
  card.className = 'recipe-card';
  const head = document.createElement('div');
  head.className = 'recipe-head item-plate';
  const art = document.createElement('span');
  art.className = 'item-plate-art';
  art.innerHTML = lazyIcon(itemIconSVG(details.result, 34));
  const copy = document.createElement('div');
  copy.className = 'item-plate-copy';
  const name = document.createElement('h4');
  name.className = 'item-plate-title';
  name.append(recipeItemLink(details.result, details.label, openSource));
  const key = craftingRecipeKey(skill, details.result, details.inputs);
  card.dataset.recipeKey = key;
  const pin = action('', () => {
    const game = ui.game;
    if (game.craftingProject?.key !== key) {
      const amount = makeQtyOf(game);
      if (!setCraftingProject(game, { key, batches: Number.isFinite(amount) ? makeCap({ limit: amount }) : 1 })) return;
      ui.renderTracker();
    }
    ui.openFeature(import('./craftingtrackerui.js'), 'openCraftingTracker', { back: ui.rememberModal?.(pin), backLabel: ui.modal?.title,
      returnTask: ui.modal?.recipeReturn?.(pin) });
  });
  pin.className = 'recipe-pin';

  const unlocked = details.level >= details.requiredLevel;
  const requiredLevel = `${SKILL_BY_ID[skill].name} ${format(details.requiredLevel)}`;
  const missing = details.inputs.filter(({ qty, available }) => available < qty);
  const requirements = [
    !unlocked && `${requiredLevel} needed`,
    details.tool && !details.tool.ready && `${details.tool.name} needed`,
    missing.length > 0 && `Missing ${missing.map(({ id }) => getItem(id).name).join(', ')}`,
  ].filter(Boolean);
  const readiness = document.createElement('p');
  readiness.className = details.ready ? 'recipe-status ready' : 'recipe-status recipe-missing';
  readiness.textContent = details.ready ? 'Ready to make' : requirements.join(' · ');
  copy.append(name, readiness);
  head.append(art, copy);

  const meta = document.createElement('ul');
  meta.className = 'recipe-meta';
  const yieldInfo = document.createElement('li');
  yieldInfo.textContent = `${format(details.yield)} per batch · ${format(details.xp)} XP`;
  const level = document.createElement('li');
  level.textContent = unlocked ? requiredLevel : `${requiredLevel} needed`;
  if (!unlocked) level.title = `Your ${SKILL_BY_ID[skill].name} level is ${format(details.level)}`;
  level.classList.toggle('recipe-missing', !unlocked);
  meta.append(yieldInfo, level);
  if (details.tool) {
    const tool = document.createElement('li');
    tool.textContent = details.tool.ready ? details.tool.name : `${details.tool.name} needed`;
    tool.classList.toggle('recipe-missing', !details.tool.ready);
    meta.append(tool);
  }
  const materials = document.createElement('dl');
  materials.className = 'recipe-materials';
  for (const { id, qty, available } of details.inputs) {
    const part = document.createElement('div');
    part.classList.toggle('recipe-missing', available < qty);
    const name = document.createElement('dt');
    name.innerHTML = lazyIcon(itemIconSVG(id, 18));
    name.append(recipeItemLink(id, getItem(id).name, openSource));
    const amount = document.createElement('dd');
    amount.textContent = `${format(available)} / ${format(qty)}`;
    amount.setAttribute('aria-label', `${format(available)} in pack, ${format(qty)} needed per batch`);
    part.append(name, amount);
    materials.append(part);
  }

  const make = action('', onMake);
  make.className = 'recipe-make';
  make.disabled = !details.ready;
  const buttons = document.createElement('footer');
  buttons.className = 'recipe-card-actions';
  buttons.append(make);
  if (canCompareGear(details.result)) buttons.append(gearCompareButton(ui, details.result, 'recipe'));
  buttons.append(pin);

  const recipeInfo = document.createElement('details');
  recipeInfo.className = 'recipe-info';
  const summary = document.createElement('summary');
  summary.textContent = 'Materials and XP';
  const materialLegend = document.createElement('p');
  materialLegend.className = 'recipe-material-legend';
  materialLegend.textContent = 'In pack / needed per batch';
  recipeInfo.append(summary, meta);
  if (details.inputs.length) recipeInfo.append(materialLegend, materials);
  card.append(head);
  if (skill === 'enchanting') {
    const effect = glyphEffectHTML(details.result);
    if (effect) card.insertAdjacentHTML('beforeend', effect);
  }
  card.append(buttons, recipeInfo);

  return {
    card,
    ready: details.ready,
    update(game) {
      const tracked = game.craftingProject?.key === key;
      pin.textContent = tracked ? 'View tracker' : 'Pin recipe';
      pin.setAttribute('aria-label', tracked ? `View tracker for ${details.label}` : `Pin recipe for ${details.label}`);
      pin.classList.toggle('recipe-pinned', tracked);
      make.textContent = details.ready ? makeLabel(game, details.batches, verb)
        : !unlocked ? 'Level required' : details.tool && !details.tool.ready ? 'Tool required' : 'Missing materials';
      make.setAttribute('aria-label', `${make.textContent} · ${details.label}`);
    },
  };
}

function openStation(ui, object, options, restore) {
  const { title, skill, mode, verb, empty = 'No recipes here.', extras = [] } = options;
  const game = ui.game;
  const groups = [...options.groups];
  // Keep rare materials opt-in. Only build cards for finds the player
  // actually carries, or the recipe they left to look up an ingredient.
  const kind = mode === 'cook' ? 'dish' : mode === 'craft' || mode === 'smelt' ? mode : 'recipe';
  const finds = fieldWorkshopRecipes(skill, mode).filter((r) => game.inventory.count(r.fieldFind) > 0
    || (restore?.recipeKey && craftingRecipeKey(skill, r.result, makeInputs(kind, r)) === restore.recipeKey));
  if (finds.length) {
    const ready = finds.filter((r) => recipeDetails(game, skill, kind, r).ready).length;
    groups.unshift({ name: `Field finds · ${ready} of ${finds.length} ready`, field: true,
      kind, recipes: finds, make: groups.find((group) => (group.kind || mode) === kind).make, expanded: !!restore?.field });
  }
  let readyOnly = restore?.readyOnly || false;
  let revealKey = restore?.recipeKey;
  let restoredCard;
  ui.openModal(title, (body) => {
    const root = document.createElement('div');
    root.className = 'recipe-view';
    const recipeReturn = (trigger) => {
      const card = trigger?.closest?.('[data-recipe-key]');
      const view = { readyOnly, scroll: body.scrollTop, quantity: makeQtyOf(game),
        recipeKey: card?.dataset.recipeKey, field: !!card?.closest('.field-recipes'), item: trigger?.dataset.recipeItem };
      return {
        label: 'Return to recipe',
        detail: card?.querySelector('.item-plate-title')?.textContent || title,
        resume(done, current) {
          const reopen = () => {
            if (!current()) return false;
            if (object && game.world.objectAt(object.x, object.y) !== object) {
              game.msg('That crafting station is no longer available.', 'system');
              return false;
            }
            game.makeQty = view.quantity;
            openStation(ui, object, options, view);
            done();
            return true;
          };
          if (!object) return reopen();
          if (game.world.objectAt(object.x, object.y) !== object) return reopen();
          const approach = () => game.beginAction({ type: 'resume-recipe', target: object, resume: reopen }, object, true);
          return game._isReached(object, true) ? approach() : game.goToObject(object, approach);
        },
      };
    };
    ui.modal.recipeReturn = recipeReturn;
    const openSource = (id, trigger) => mountItemSourcePanel(ui, body, id, { backLabel: title, trigger, returnTask: recipeReturn(trigger) });
    const toolbar = document.createElement('div');
    toolbar.className = 'recipe-toolbar';
    if (mode === 'craft' || mode === 'smith') {
      const quality = document.createElement('p');
      quality.className = 'modal-hint';
      quality.textContent = 'Levels above a recipe’s requirement improve your gear quality rolls. Use Improve quality in the pack menu to raise a piece one tier with materials.';
      root.append(quality);
    }
    const list = document.createElement('div');
    list.className = 'recipe-groups';
    // Keep both picks in view above the runes, independent of the Ready only filter.
    if (skill === 'enchanting') {
      list.innerHTML = glyphAdviceHTML(game, 'table');
      for (const pick of list.querySelectorAll('[data-jump-recipe]')) pick.onclick = () => {
        const link = list.querySelector(`.recipe-head [data-recipe-item="${pick.dataset.jumpRecipe}"]`);
        const card = link?.closest('.recipe-card');
        if (!card) return;
        // Reveal only this recipe if Ready only would otherwise hide it.
        if (card.hidden) { revealKey = card.dataset.recipeKey; redraw(); }
        link.focus({ preventScroll: true });
        const offset = getComputedStyle(toolbar).position === 'sticky' ? toolbar.offsetHeight : 0;
        body.scrollTop += card.getBoundingClientRect().top - body.getBoundingClientRect().top - offset - 12;
      };
    }
    const message = document.createElement('p');
    message.className = 'trade-empty';
    message.setAttribute('role', 'status');

    const sections = groups.filter((group) => group.recipes.length).map((group) => {
      const fold = group.level != null || group.field || group.collapsible;
      const section = document.createElement(fold ? 'details' : 'section');
      section.className = fold ? 'recipe-tier' : 'recipe-group';
      if (group.field) section.classList.add('field-recipes');
      if (group.name) {
        const title = document.createElement(fold ? 'summary' : 'h3');
        title.textContent = group.level != null ? `${group.name} · Crafting ${format(group.level)}` : group.name;
        if (group.material) {
          const mark = document.createElement('span');
          mark.innerHTML = lazyIcon(itemIconSVG(group.material, 28));
          title.prepend(mark);
        } else if (group.brand) {
          const mark = document.createElement('img');
          mark.src = 'assets/logo-mark.svg';
          mark.alt = '';
          mark.width = mark.height = 23;
          mark.style.verticalAlign = 'middle';
          title.prepend(mark);
        }
        section.append(title);
      }
      if (fold) {
        if (group.field) {
          const hint = document.createElement('p');
          hint.className = 'modal-hint';
          hint.textContent = 'Uses finds in your bag. Choose a recipe here to spend them. “' + verb + ' all here” skips them.';
          section.append(hint);
        }
        section.open = group.expanded;
        section.addEventListener('toggle', () => {
          if (group.expanded === section.open) return;
          group.expanded = section.open;   // keep the fold when returning from a material or the tracker
          if (section.open) redrawGroup();
        });
      }
      const grid = document.createElement('div');
      grid.className = 'recipe-list';
      section.append(grid);
      list.append(section);
      // Leave the cards and their artwork unbuilt until the tier is opened.
      const details = (recipe) => recipeDetails(game, skill, group.kind || mode, recipe);
      let cards;
      function redrawGroup() {
        if (fold && !section.open) {
          section.hidden = readyOnly && !group.recipes.some((r) => details(r).ready);
          return section.hidden ? 0 : 1;
        }
        if (!cards) {
          cards = group.recipes.map((recipe) => renderCard(ui, details(recipe), skill, verb, () => {
            group.make(recipe);
            ui.closeModal();
          }, openSource));
          grid.append(...cards.map(({ card }) => card));
        }
        let visible = 0;
        for (const item of cards) {
          item.update(game);
          const key = item.card.dataset.recipeKey;
          item.card.hidden = readyOnly && !item.ready && key !== revealKey;
          if (restore?.recipeKey && key === restore.recipeKey) restoredCard = item.card;
          if (!item.card.hidden) visible++;
        }
        section.hidden = visible === 0;
        return visible;
      }
      return redrawGroup;
    });

    const all = action(`${verb} all here`, () => {
      if (game.startAll(mode, object) !== false) ui.closeModal();
    });
    all.className = 'recipe-all';
    all.title = 'Uses available materials for eligible recipes, highest level first. Keeps your field finds.';
    all.disabled = !nextJob(game, mode);
    const filter = action('Ready only', () => {
      readyOnly = !readyOnly;
      revealKey = null;
      filter.setAttribute('aria-pressed', String(readyOnly));
      redraw();
    });
    filter.setAttribute('aria-pressed', String(readyOnly));

    function redraw() {
      let shown = 0;
      for (const redrawGroup of sections) shown += redrawGroup();
      message.hidden = shown > 0;
      message.textContent = readyOnly ? 'No recipes ready. Clear the filter to see requirements.' : empty;
    }

    const actions = document.createElement('div');
    actions.className = 'recipe-options trade-chips';
    actions.append(filter, all);
    // A station's own windows beside its recipes (the tinker's bench's Take apart and Your gadgets, the enchanting table's Bind glyphs).
    for (const [label, fn] of extras) actions.append(action(label, fn));
    toolbar.append(makeQtyRow(game, redraw), actions);
    root.append(toolbar, list, message);
    body.replaceChildren(root);
    redraw();
  }, { perfName: 'Crafting station' });
  ui.modal.kind = mode;
  if (restore) {
    const links = restoredCard ? [...restoredCard.querySelectorAll('[data-recipe-item], .recipe-pin')] : [];
    const focus = links.find((link) => link.dataset.recipeItem === restore.item) || links[0];
    const details = focus?.closest?.('details');
    if (details) details.open = true;
    ui.el.modalBody.scrollTop = restore.scroll;
    focus?.focus({ preventScroll: true });
  }
}

export function openCooking(ui, object) {
  const game = ui.game;
  const raws = [...new Set(game.inventory.slots.filter((s) => s && COOKING[s.id]).map((s) => s.id))];
  openStation(ui, object, {
    title: 'Cooking', skill: 'cooking', mode: 'cook', verb: 'Cook',
    groups: [
      { name: 'Raw food', recipes: raws, make: (raw) => game.startCooking(object, raw) },
      { name: 'Dishes', kind: 'dish', recipes: DISHES, make: (dish) => game.startDish(object, dish) },
    ],
  });
}

export function openSmelting(ui, object) {
  openStation(ui, object, {
    title: 'Smelting', skill: 'smithing', mode: 'smelt', verb: 'Smelt',
    groups: [{ recipes: SMELT, make: (r) => ui.game.startSmelt(r, object) }],
  });
}

export function openCrafting(ui, object) {
  const game = ui.game;
  const make = (r) => game.startCraft(r, object);
  const level = game.skills.level('crafting');
  const pinnacleLevel = workshopLevel(AWORTHY_CRAFT_LEVEL);
  const showPinnacle = level >= pinnacleLevel || game.inventory.has(AWORTHY_CREST);
  const current = HIGH_TIERS.findLast((tier) => level >= workshopLevel(tier.level));
  const tiers = new Map(HIGH_TIERS.map((tier) => [tier.key, {
    name: tier.name, level: workshopLevel(tier.level), material: tier.material, expanded: !showPinnacle && tier === current, recipes: [], make,
  }]));
  const pinnacle = { name: 'A-Worthy equipment', level: pinnacleLevel, brand: true, expanded: showPinnacle, recipes: [], make };
  const classGear = { name: 'Class equipment', recipes: [], make };
  const monsoon = { name: 'Monsoon Trails · Gear and relics', recipes: [], make, collapsible: true, expanded: false };
  const gifts = { name: 'Christmas on Orchard · Presents', recipes: [], make, collapsible: true, expanded: false };
  const festive = { name: 'Christmas on Orchard · Equipment', recipes: [], make, collapsible: true, expanded: false };
  const market = { name: 'Lantern Market · Clothing and jewellery', recipes: [], make, collapsible: true, expanded: false };
  const souvenirs = { name: 'Singapore souvenirs', recipes: [], make, collapsible: true, expanded: false };
  const materials = { name: 'Overseas materials', recipes: [], make, collapsible: true, expanded: false };
  const other = { name: 'Other recipes', recipes: [], make };
  for (const recipe of CRAFT) {
    const item = getItem(recipe.result);
    if (item.highTier || item.aworthy) {
      if (item.equip && game.unrelatedToClass(recipe.result)) continue;
      const group = item.aworthy ? pinnacle : tiers.get(item.highTier);
      group.recipes.push(recipe);
    } else if (item.classEquipment) {
      if (item.equip?.classId === game.jobClass) classGear.recipes.push(recipe);
    } else if (item.monsoonBoss) {
      if (!game.unrelatedToClass(recipe.result)) monsoon.recipes.push(recipe);
    } else if (item.christmasGift) {
      gifts.recipes.push(recipe);
    } else if (item.christmas) {
      if (!game.unrelatedToClass(recipe.result)) festive.recipes.push(recipe);
    } else if (item.lanternMarket) {
      if (!game.unrelatedToClass(recipe.result)) market.recipes.push(recipe);
    } else if (recipe.overseasMaterial) {
      materials.recipes.push(recipe);
      if (game.inventory.has(recipe.inputs[0].id)) materials.expanded = true;
    } else if (item.islandSouvenir) {
      souvenirs.recipes.push(recipe);
    } else other.recipes.push(recipe);
  }
  const groups = [classGear, ...tiers.values()];
  if (showPinnacle) groups.unshift(pinnacle);
  else groups.push(pinnacle);
  if (materials.expanded) groups.unshift(materials);
  else groups.push(materials);
  groups.push(gifts, festive, monsoon, market, souvenirs, other);
  openStation(ui, object, {
    title: 'Crafting', skill: 'crafting', mode: 'craft', verb: 'Craft',
    groups,
  });
}

export function openSmithing(ui, object) {
  const game = ui.game;
  const make = (r) => game.startSmith(r, object);
  openStation(ui, object, {
    title: 'Smithing', skill: 'smithing', mode: 'smith', verb: 'Smith',
    groups: [
      { name: 'Gathering tools', recipes: smithToolRows(game.skills.level('smithing')), make },
      { name: 'Weapons, armour and more', recipes: SMITH.filter((r) => !r.toolTag), make },
    ],
  });
}

const stationActions = {
  ...WORKSHOP_ACTIONS,
  saw: ['Sawmill', 'Saw'],
  kiln: ['Kiln', 'Fire'],
  build: ['Workbench', 'Build'],
  homebench: ['Home workbench', 'Build'],
  hawkering: ['Stall wok', 'Cook'],
  herblore: ['Herblore', 'Brew'],
  archaeology: ['Restoration bench', 'Restore'],
  tinkering: ['Tinker\'s bench', 'Tinker'],
  enchanting: ['Enchanting table', 'Enchant'],
  wau: ['Kite-maker\'s bench', 'Make'],
  fletching: ['Fletching', 'Fletch'],
};

export function openTradeStation(ui, skill, object) {
  const game = ui.game;
  const construction = skill === 'construction';
  const mode = construction ? object?.def?.type || 'build' : skill;
  const [title, verb] = stationActions[mode];
  const recipes = construction ? conRecipes(mode) : tradeRecipes(skill);
  const restore = skill === 'archaeology';
  const make = (r) => game.startRecipe(skill, r, object);
  // The tinker's bench's and the enchanting table's recipes come in groups, and each opens its own windows too (tinkerui.js, enchantui.js).
  const tinker = skill === 'tinkering', enchant = skill === 'enchanting';
  const grouped = tinker ? TINKER_GROUPS : enchant ? ENCHANT_GROUPS : null;
  const seasonal = recipes.filter(r => r.christmas);
  const ordinary = seasonal.length ? recipes.filter(r => !r.christmas) : recipes;
  openStation(ui, object, {
    title: construction ? object?.def?.name || title : title, skill, mode, verb,
    groups: grouped ? grouped.map(([id, name]) => ({ kind: 'recipe', name, recipes: recipes.filter((r) => r.group === id), make })) : [
      ...(seasonal.length ? [{ kind: 'recipe', name: 'Christmas on Orchard', recipes: seasonal, make, collapsible: true, expanded: false }] : []),
      { kind: 'recipe', recipes: restore ? ordinary.filter((r) => game.inventory.has(r.inputs[0][0])) : ordinary, make },
    ],
    empty: restore ? 'Bring an encrusted relic or porcelain from a heritage dig to see its recipes.' : undefined,
    extras: tinker ? [['Take apart…', () => openTakeApart(ui, object)], ['Your gadgets…', () => openGadgets(ui, object)]] : enchant ? [['Bind glyphs…', () => openGlyphBinding(ui, object)]]
      : skill === 'wau' ? [['Fly your kites…', () => { ui.closeModal(); game.wau.goFly(); }]] : [],   // (the kite fields, wau.js)
  });
}

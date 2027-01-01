import { TILE } from '../config.js';
import { chebyshev } from '../core/utils.js';
import { hidesPoint } from '../render/ambience.js';
import { NPC } from './npc.js';
import { removeNpcs } from './removeNpcs.js';

const REGION = 'Kampong Glam';
const CHAPTER = 'ch12';
const WELCOME = 'homecoming:welcome';
const KITCHEN = 'town_kampong_kitchen_chillies';
const LANTERNS = 'rq_chinatown';
const SIDES = [[0, 1], [-1, 0], [1, 0], [0, -1]];
const COURT_RADIUS = 8;
const DECORATION_CLEARANCE = 4;
const scenes = new WeakMap();
const noProps = [];

const GROUPS = [
  { guests: [
    { base: 'hawker', art: 'life_auntie_kim', name: 'Auntie Mariam', dx: -3, dy: 2,
      greeting: 'Welcome home, Champion. When the light came back, we could see all the way to the strait again.',
      question: 'How did everyone hear?', answer: 'The jetty crew saw it first. By the time I put the kettle on, the whole neighbourhood was outside.' },
    { art: 'villager', name: 'Iskandar', dx: 3, dy: 2,
      greeting: 'I used to count the stars beside the Monument. Tonight I can see the whole lot again.',
      question: 'What will the kampong do now?', answer: 'Open the shutters, let the kids stay up a little and get on with tomorrow. A good, ordinary tomorrow.' },
  ], props: [] },
  { quest: KITCHEN, guests: [
    { art: 'town_kampong_salma', dx: -3, dy: 5,
      greeting: 'The first pot we cooked in that kitchen barely fed two tables. Look at everyone it’s feeding now.',
      question: 'Did you put in the chillies?', answer: 'Of course. I made a milder pot for the little ones. Go and join the table, there’s a bowl for you.' },
  ], props: [{ kind: 'food', dx: -5, dy: 3 }] },
  { quest: LANTERNS, guests: [
    { art: 'rq_madam_tan', dx: 3, dy: 5,
      greeting: 'When you brought the lanterns back, I saved two especially bright ones. I brought them up from Pagoda Street tonight.',
      question: 'How is Pagoda Street?', answer: 'People stop under the lanterns to talk on their way home. I missed hearing that.' },
  ], props: [{ kind: 'lantern', dx: 4, dy: 1 }, { kind: 'lantern', dx: 5, dy: 4 }] },
];

function monumentAt(game) {
  return game.townMonuments?.find(({ x, y }) => game.world.zoneAt(x, y)?.name === REGION);
}

function openSquare(world, x, y) {
  return world.inBounds(x, y) && !world.isBlocked(x, y) && !world.objectAt(x, y)
    && world.zoneAt(x, y)?.name === REGION;
}

function entryTile(world, monument) {
  if (!monument) return null;
  for (const [dx, dy] of SIDES) {
    const x = monument.x + dx, y = monument.y + dy;
    if (openSquare(world, x, y)) return { x, y };
  }
  return null;
}

/** Give the Journal a walkable approach to the actual Monument on either map. */
export function homecomingAnchor(game) {
  return scenes.get(game)?.anchor || entryTile(game.world, monumentAt(game));
}

function courtTiles(world, monument, entry) {
  // Follow actual walkable steps off the entrance so guests have approaches that
  // work with either island layout and with the Monument's resolved placement.
  const court = [entry];
  const seen = new Set([world.idx(entry.x, entry.y)]);
  for (const tile of court) {
    for (const [dx, dy] of SIDES) {
      const x = tile.x + dx, y = tile.y + dy;
      if (chebyshev(x, y, monument.x, monument.y) > COURT_RADIUS || !openSquare(world, x, y)
        || !world.stepOk(tile.x, tile.y, x, y)) continue;
      const key = world.idx(x, y);
      if (seen.has(key)) continue;
      seen.add(key);
      court.push({ x, y });
    }
  }
  return court;
}

function courtPost(game, scene, posts, { dx, dy }, clearance = 2) {
  const { world } = game, { monument, court } = scene;
  const tx = monument.x + dx, ty = monument.y + dy;
  let best = null, bestDistance = Infinity;
  for (const tile of court) {
    const { x, y } = tile;
    const distance = (x - tx) ** 2 + (y - ty) ** 2;
    if (distance >= bestDistance || chebyshev(x, y, monument.x, monument.y) < clearance
      || (x === monument.x && y > monument.y) || !openSquare(world, x, y)
      || posts.some((p) => chebyshev(x, y, p.x, p.y) < 2)) continue;
    const openSides = SIDES.filter(([sx, sy]) => openSquare(world, x + sx, y + sy) && world.stepOk(x, y, x + sx, y + sy));
    if (openSides.length < 2) continue;
    const px = (x + .5) * TILE, py = (y + .5) * TILE;
    const hidden = (o) => hidesPoint(o, px, py);
    if (hidden(monument) || world.landmarks.some(hidden) || world.objectsIn(x - 3, y, x + 3, y + 8).some(hidden)) continue;
    best = tile;
    bestDistance = distance;
  }
  if (best) posts.push(best);
  return best;
}

function addGuest(game, spot, guest) {
  const n = game.story.quietly(() => new NPC(guest.base || guest.art, spot.x, spot.y));
  // Preserve the original NPC's post and ID for its own errands and shops.
  n.npcId = `homecoming_${guest.art}`;
  n.artId = guest.art;
  n.def = { name: guest.name || n.name, attackable: false, role: 'dialogue',
    examine: 'A neighbour celebrating at the Monument.' };
  n.wander = 0;
  n.homecoming = {
    start: { text: guest.greeting, options: [{ label: guest.question, next: 'answer' }, { label: 'See you around' }] },
    answer: { text: guest.answer, options: [{ label: 'See you around' }] },
  };
  game.npcs.push(n);
  return n;
}

function syncHomecoming(game) {
  let scene = scenes.get(game);
  if (!game.story.done.has(CHAPTER)) {
    if (scene) {
      removeNpcs(game, new Set(scene.guests));
      scenes.delete(game);
    }
    return;
  }
  const pending = GROUPS.filter(({ quest }) => !scene?.groups.has(quest) && (!quest || game.quests[quest]?.state === 'done'));
  if (!pending.length) return;
  if (!scene) {
    const monument = monumentAt(game), anchor = entryTile(game.world, monument);
    if (!anchor) return;
    scene = { monument, anchor, court: courtTiles(game.world, monument, anchor), groups: new Set(), guests: [], props: [] };
    scenes.set(game, scene);
  }
  // Reserve existing residents' posts rather than their current routines, so the
  // arrangement stays consistent on reload and no existing service is displaced.
  const posts = game.npcs.filter((n) => chebyshev(n.spawnX, n.spawnY, scene.monument.x, scene.monument.y) <= COURT_RADIUS + 1)
    .map((n) => ({ x: n.spawnX, y: n.spawnY }));
  posts.push(...scene.props, game.player);
  for (const { quest, guests, props } of pending) {
    for (const guest of guests) {
      const spot = courtPost(game, scene, posts, guest);
      if (spot) scene.guests.push(addGuest(game, spot, guest));
    }
    for (const prop of props) {
      const spot = courtPost(game, scene, posts, prop, DECORATION_CLEARANCE);
      if (spot) scene.props.push({ ...spot, kind: prop.kind });
    }
    scene.groups.add(quest);
  }
}

function welcomeAtMonument(game) {
  const scene = scenes.get(game), { player, story } = game;
  if (!scene || story.seen.has(WELCOME) || story.scene || game.ui?.modal || !player.alive
    || game.pendingClassChoice || game.pendingStyleChoice) return;
  const { x, y } = scene.anchor;
  if (chebyshev(player.x, player.y, x, y) > 3 || game.world.zoneAt(player.x, player.y)?.name !== REGION) return;
  story.seen.add(WELCOME);
  game.banner('<span class="big">Welcome home!</span>Your neighbours are waiting at the A-Worthy Monument.');
}

/** Load and chapter completion emit story. Region and town turn-ins emit equipment. */
export function installHomecoming(game) {
  const sync = () => syncHomecoming(game);
  game.bus.on('story', sync);
  game.bus.on('equipment', sync);
  game.bus.on('tick', () => welcomeAtMonument(game));
}

export function homecomingProps(game) { return scenes.get(game)?.props || noProps; }

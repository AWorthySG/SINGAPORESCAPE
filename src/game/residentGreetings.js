import { chebyshev } from '../core/utils.js';
import { SETTLEMENT_RAIDS } from '../data/townRaids.js';
import { settlementMemory } from './settlementMemory.js';

// The first line is hearsay. Only the named witness can speak firsthand.
// Port guides all use the same service key, but each has a different trade.
const lines = {
  Baker: ['Hide the banana cakes!', 'I saw you from the oven!'],
  'Trishaw driver': ['Every driver knows that face.', 'I rang my bell for help.'],
  'Mural painter': ['They want me to paint you.', 'I drew your face for the watch.'],
  'Signal electrician': ['The docks know your face.', 'I lit the lamps. I saw you.'],
  Fisher: ['The whole jetty’s talking.', 'I saw you from my boat.'],
  'Ferry pilot': ['Word travels by ferry too.', 'I saw you from the helm.'],
  shop: ['Hide the cash box!', 'I saw you through the shutters.'],
  hawker: ['Every stall’s heard of you.', 'I saw you from my stall.'],
  smith: ['More locks to forge, then.', 'I saw you across the forge.'],
  carpenter: ['We’ll need thicker doors.', 'I saw you. I fixed those doors.'],
  porter: ['Keep the crates close.', 'I dropped my load and ran.'],
  grower: ['Mind the fruit, raider.', 'I saw you from the field.'],
  tapper: ['Word reached the rubber grove.', 'I saw you between the trees.'],
  sawyer: ['Planks for shutters again?', 'I saw you from the sawpit.'],
  potter: ['Put the good jars away.', 'I still find shards in the clay.'],
  clerk: ['Your name’s in the ledger.', 'I wrote down what I saw.'],
  kilner: ['More bricks for repairs?', 'I saw you in the kiln light.'],
  spicer: ['Seal the spice jars.', 'I saw you over the spice sacks.'],
  tea_picker: ['Even the hills heard.', 'I saw it from the tea rows.'],
  miller: ['Hide the flour sacks.', 'I saw you through the dust.'],
  shipwright: ['Pull the boats ashore.', 'I watched from the slipway.'],
  weaver: ['Roll up the cloth, quick.', 'I hid under my loom.'],
  mechanic: ['Lock the tool chest.', 'I saw you from the winch.'],
  angler: ['They warned us out at sea.', 'I saw you from the reef.'],
  netmaker: ['Keep clear of our nets.', 'I saw you through the mesh.'],
  salter: ['Cover the drying racks.', 'I saw you by the racks.'],
  roaster: ['They talk over coffee.', 'I saw you through the smoke.'],
  basketmaker: ['Keep the baskets inside.', 'I watched from the cane pile.'],
};

// A visit belongs to the live scene, never the save or the NPC definition.
const visits = new WeakMap();
const places = new Map(SETTLEMENT_RAIDS.map(p => [p.id, p]));

export function tickResidentGreetings(g) {
  const { player: p, world, tickCount: tick } = g;
  if (!world.country || g.townRaid || g.backgroundProgress || g.skipPresentation || globalThis.document?.hidden ||
      !p.alive || p.target || g.photoMode || g.ui?.modal || g.story?.scene || g.pvpScene || g.arenaDuel) return;
  let visit = visits.get(world);
  if (!visit) {
    visit = { ready: 0 };
    visits.set(world, visit);
  }
  // Only a fresh approach can start a line. Leave a wider radius before
  // rearming so an idle player or a step back and forth stays quiet.
  if (visit.speaker && chebyshev(p.x, p.y, visit.speaker.x, visit.speaker.y) <= 8) return;
  visit.speaker = null;
  if (visit.x === p.x && visit.y === p.y) return;
  visit.x = p.x;
  visit.y = p.y;
  if (tick < visit.ready) return;
  let speaker, script, score = Infinity;
  for (const n of g.npcsNearTile(p.x, p.y, 5)) {
    if (!n.alive || n.temporary || n.attackable || n.chatTimer > 0) continue;
    const place = places.get(n.def.settlement);
    if (!place || place.country !== world.country) continue;
    const memory = settlementMemory(g, place);
    if (!(memory.bounty > 0)) continue;
    const witness = memory.witness === n.name;
    const distance = chebyshev(p.x, p.y, n.x, n.y) - (witness ? 6 : 0);
    if (distance >= score) continue;
    const job = n.npcId.slice(place.id.length + 1);
    const pair = lines[job] || lines[n.def.occupation];
    if (!pair) continue;
    score = distance;
    speaker = n;
    script = pair[witness ? 1 : 0];
  }
  if (!speaker) return;
  speaker.chatText = script;
  speaker.chatTimer = 6;
  visit.speaker = speaker;
  visit.ready = tick + 22;
}

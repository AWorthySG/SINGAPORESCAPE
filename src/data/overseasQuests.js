import { OVERSEAS_RESIDENTS } from './overseasResidents.js';
import { questPayout } from './questRewards.js';
import { TOWN_RAIDS } from './townRaids.js';

// Each local starts with an errand, then offers a hunt for the guardian
// in the open world. Fighting the same character in a raid is separate.
const gather = (target, amount, text) => ({ kind: 'gather', target, amount, text });
const hunt = (target, amount, text) => ({ kind: 'hunt', target, amount, text });
const stories = {
  johor_bahru: {
    life: 'woodcutting',
    title: 'Before the First Bus',
    story: 'The night rain soaked my bread crates. Cut wood for a fresh batch and chase off the bread-stealing binturongs before the first commuters arrive.',
    tasks: [gather('danga_resak', 3, 'Cut resak logs at Danga Grove'), hunt('my_bakery_binturong', 3, 'Defeat Bakery Binturongs by the Causeway')],
    reply: 'Hear that bell? The first loaves are out, just in time for the bus.',
    bounty: 'Claws on the Slipway',
    danger: 'The boatmen found a trail of crushed crates leading down to Danga Bay. Get past the Slipway Lobster and take the keys from the Danga Jailer.',
  },
  melaka: {
    life: 'mining',
    title: 'The Vanishing Bell',
    story: 'Civets have stolen our trishaw bells. Chase them off, then find tin so I can cast replacements.',
    tasks: [hunt('my_bell_civet', 4, 'Defeat Bell Thief Civets'), gather('jonker_seam', 2, 'Mine Jonker cassiterite for bell metal')],
    reply: 'Listen down Jonker Street. Every trishaw has its own note again.',
    bounty: 'Gate of Echoes',
    danger: 'The Tidal Admiral has mistaken our bells for a call to battle. Stop the Bastion Bull at the gate, then the admiral.',
  },
  george_town: {
    life: 'foraging',
    title: 'Chew Jetty Blues',
    story: 'I’ve run out of blue halfway through painting the sea. Bring me telang petals for dye, then stop the langurs running off with my brushes.',
    tasks: [gather('penang_telang', 4, 'Pick petals from Penang telang vines'), hunt('my_paint_langur', 4, 'Defeat Mural Langurs')],
    reply: 'Look closely at the jetty in the painting. That little figure holding the brush is you.',
    bounty: 'The Light in the Leaves',
    danger: 'The Lantern Moth Matron is luring artists away from the Esplanade. Follow its light to the Mural Kraken and bring the artists home.',
  },
  batam: {
    life: 'mining',
    title: 'A Signal for Barelang',
    story: 'The signal lamp at the shipyard has gone dark. Find copper for the wiring and drive the spark slugs out of its housing.',
    tasks: [gather('barelang_seam', 2, 'Mine Barelang malachite for copper'), hunt('id_spark_slug', 3, 'Defeat Spark Slugs')],
    reply: 'Two flashes from the ferry! The skipper can see the lamp again.',
    bounty: 'The Walking Furnace',
    danger: 'Iron Maw is dragging a living furnace towards the bridge. Stop the Furnace Rhino and break the shark’s grip on the shipyard.',
  },
  tanjung_pinang: {
    life: 'foraging',
    title: 'A Basket for the Catch',
    story: 'Pier Fiddlers have torn my fish baskets to shreds. Clear the landing, then bring me sea pandan to weave new ones.',
    tasks: [hunt('id_pier_fiddler', 4, 'Defeat Pier Fiddlers'), gather('bintan_pandan', 3, 'Gather strips from Bintan sea pandan')],
    reply: 'See the double weave at the bottom? The crabs will have a harder time with these.',
    bounty: 'Pearl of Penyengat',
    danger: 'The Rope Cutter has severed three mooring lines. Get past its claws and reclaim the boat lights from the Tide Oracle.',
  },
  pekanbaru: {
    life: 'hunter',
    title: 'Feathers on the Siak',
    story: 'We tie feathers to the ferry poles to read the wind. Look for shed plumes at the kingfisher roosts and clear the sago boars from the river road.',
    tasks: [gather('siak_roost', 3, 'Track kingfishers at a Siak roost'), hunt('id_sago_boar', 5, 'Defeat Sago Boars')],
    reply: 'The river wind has turned. Thanks to those feathers, the ferries can set off safely.',
    bounty: 'The Wrong Drumbeat',
    danger: 'The Ferry Drummer is luring boats into the Songket Weaver’s nets. Silence the drum and drive off the dragon before the next crossing.',
  },
};

export const OVERSEAS_BOARDS = Object.fromEntries(TOWN_RAIDS.map(({ id, name, country, mini, boss }, index) => {
  const s = stories[id];
  const tier = 1 + index % 3;
  const payout = (coins, combat, life) => questPayout({ coins, xp: { combat, [s.life]: life } });
  return [id, { id, name, country, giver: OVERSEAS_RESIDENTS[id + '_guide'].name, quests: [
    { title: s.title, story: s.story, reply: s.reply, tasks: s.tasks, payout: payout(1500 * tier, 650 * tier, 400 * tier) },
    { title: s.bounty, story: s.danger, reply: 'The town is safe again. You’ve earned this bounty.',
      tasks: [mini, boss].map(([target, foe]) => hunt(target, 1, 'Defeat ' + foe + ' in the wild')),
      payout: payout(9000 * tier, 6500 * tier, 2100 * tier) },
  ] }];
}));

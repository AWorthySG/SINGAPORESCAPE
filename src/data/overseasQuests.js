import { questPayout } from './questRewards.js';
import { TOWN_RAIDS } from './townRaids.js';

// Each local starts with an errand, then offers a hunt for the guardian
// in the open world. Fighting the same character in a raid is separate.
const gather = (target, amount, text) => ({ kind: 'gather', target, amount, text });
const hunt = (target, amount, text) => ({ kind: 'hunt', target, amount, text });
const stories = {
  johor_bahru: {
    giver: 'Auntie Mei', life: 'woodcutting',
    title: 'Before the First Bus',
    story: 'The night rain soaked my bread crates. Cut wood for a fresh batch and clear the rats before the first commuters arrive.',
    tasks: [gather('tree', 3, 'Chop a Tree for dry timber'), hunt('rat', 3, 'Defeat rats by the Causeway')],
    reply: 'Hear that bell? The first loaves are out, just in time for the bus.',
    bounty: 'Claws on the Slipway',
    danger: 'The boatmen found a trail of crushed crates leading down to Danga Bay. Follow it to the Coral Outrigger.',
  },
  melaka: {
    giver: 'Pak Idris', life: 'mining',
    title: 'The Vanishing Bell',
    story: 'Goblins took the trishaw bells apart. Chase them off, then find tin so I can cast replacements.',
    tasks: [hunt('goblin', 4, 'Defeat the goblins'), gather('tin_rock', 2, 'Mine a Tin rock for bell metal')],
    reply: 'Listen down Jonker Street. Every trishaw has its own note again.',
    bounty: 'Gate of Echoes',
    danger: 'A stone guardian at the fort thinks the bells are a call to battle. Stop the Cloister Sentinel before sunset.',
  },
  george_town: {
    giver: 'Uncle Boon', life: 'foraging',
    title: 'A Mural in Mint',
    story: 'My mural of Chew Jetty needs one last shade of green. Help me mix it, then stop the macaques running off with my brushes.',
    tasks: [gather('mint_verge', 4, 'Forage at Mint and reeds'), hunt('macaque', 4, 'Defeat the macaques')],
    reply: 'Look closely at the jetty in the painting. That little figure holding the brush is you.',
    bounty: 'The Light in the Leaves',
    danger: 'A moving light is luring people away from the Esplanade. Find the Canopy Lantern and put a stop to it.',
  },
  batam: {
    giver: 'Sari', life: 'mining',
    title: 'A Signal for Barelang',
    story: 'The signal lamp at the shipyard has gone dark. Find copper for the wiring and drive the slimes out of its housing.',
    tasks: [gather('copper_rock', 2, 'Mine a Copper rock for wiring'), hunt('swamp_slime', 3, 'Defeat swamp slimes')],
    reply: 'Two flashes from the ferry! The skipper can see the lamp again.',
    bounty: 'The Walking Furnace',
    danger: 'The shipyard furnace just took a step towards the bridge. Bring down the Slag Titan before it takes another.',
  },
  tanjung_pinang: {
    giver: 'Ibu Rina', life: 'fishing',
    title: 'The Silver Catch',
    story: 'Mud crabs have taken over my landing. Make room for the nets and find out whether the little silver fish have returned.',
    tasks: [hunt('mud_crab', 4, 'Defeat mud crabs'), gather('sentosa_coast', 3, 'Fish at Penyengat reef')],
    reply: 'Those silver scales are a good sign. Tonight the whole pier will be out with their nets.',
    bounty: 'Pearl of Penyengat',
    danger: 'A single claw has sliced through three mooring ropes. Track down the Pearl Pincer on the shore.',
  },
  pekanbaru: {
    giver: 'Arif', life: 'hunter',
    title: 'Feathers on the Siak',
    story: 'We tie feathers to the ferry poles to read the wind. Check the snares for feathers and clear the boars from the river road.',
    tasks: [gather('bird_snare', 3, 'Work a Bird snare'), hunt('wild_boar', 5, 'Defeat wild boars')],
    reply: 'The river wind has turned. Thanks to those feathers, the ferries can set off safely.',
    bounty: 'The Wrong Drumbeat',
    danger: 'Someone is copying the ferry signal in the palms. Silence the Nipa Drummer before the next crossing.',
  },
};

export const OVERSEAS_BOARDS = Object.fromEntries(TOWN_RAIDS.map(({ id, name, country, mini }, index) => {
  const s = stories[id];
  const tier = 1 + index % 3;
  const payout = (coins, combat, life) => questPayout({ coins, xp: { combat, [s.life]: life } });
  return [id, { id, name, country, giver: s.giver, quests: [
    { title: s.title, story: s.story, reply: s.reply, tasks: s.tasks, payout: payout(1500 * tier, 650 * tier, 400 * tier) },
    { title: s.bounty, story: s.danger, reply: 'The town is safe again. You’ve earned this bounty.',
      tasks: [hunt(mini[0], 1, 'Defeat ' + mini[1] + ' in the wild')], payout: payout(9000 * tier, 6500 * tier, 2100 * tier) },
  ] }];
}));

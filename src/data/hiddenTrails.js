// The two visitors at a place are tied to conditions at discovery. Their
// tracks point to different landmarks. Finding the right one pays a second
// keepsake, and either way the player can decide how to help the visitor.
export const TRAILS = [
  {
    id: 'orchard', skill: 'woodcutting', find: 'Golden tree', place: 'Sunrise Orchard',
    item: 'sunwood', itemName: 'Sunwood', icon: '🪵', colour: '#ffca52',
    intro: 'A yellow leaf drifts uphill against the wind. Beyond the last row of trees, the whole ridge shines.',
    pins: [[19, 37], [59, 47]], paths: ['Fruit bough', 'Pavilion'], cycle: 'night',
    guests: [
      { id: 'sunbird', name: 'Ribbon sunbird', when: 'Daylight',
        clue: 'A red ribbon flutters between two ripe fruits. There’s a tiny knot at one end.',
        story: 'A sunbird is decorating a nest for its first chick. One end of its ribbon has caught on a thorn.',
        actions: [['Untangle the ribbon', 'feather', 35], ['Line the nest', 'birds_nest', 1]] },
      { id: 'squirrel', name: 'Night courier', when: 'Night',
        clue: 'Small tooth marks ring a square hole in a pavilion post. An envelope pokes out.',
        story: 'A squirrel has mixed up two deliveries. One parcel smells of apples. The other is impossibly heavy.',
        actions: [['Carry the heavy parcel', 'gold_ore', 2], ['Sort the letters', 'nature_rune', 5]] },
    ],
  },
  {
    id: 'hollow', skill: 'woodcutting', find: 'Ancient hollow tree', place: 'The Heartwood Library',
    item: 'amber_seed', itemName: 'Amber seed', icon: '🌰', colour: '#ff9959',
    intro: 'The bark opens like a book. Lanterns burn between shelves carved into the living trunk.',
    pins: [[31, 66], [77, 31]], paths: ['Reading table', 'Upper shelves'], cycle: 'rain',
    guests: [
      { id: 'pangolin', name: 'Vault keeper', when: 'Dry weather',
        clue: 'A brass key holds an open book flat. The candle is still warm.',
        story: 'The pangolin has been guarding an old map chest for a century. Today it finally has a visitor.',
        actions: [['Trace the old map', 'clue_scroll_easy', 1], ['Polish the lock', 'silver_ore', 4]] },
      { id: 'owl', name: 'Archivist owl', when: 'Rain',
        clue: 'A trail of wet ink climbs the staircase. A page turns somewhere overhead.',
        story: 'Rain is dripping onto the owl’s last dry shelf. The keeper needs a quick pair of hands.',
        actions: [['Dry the pages', 'fire_rune', 60], ['Mend the binding', 'magic_logs', 2]] },
    ],
  },
  {
    id: 'mangrove', skill: 'woodcutting', find: 'Spirit tree', place: 'Whispering Boardwalk',
    item: 'wisp_bloom', itemName: 'Wisp bloom', icon: '🪷', colour: '#53eed6',
    intro: 'A light slips between two roots. Planks appear across the black water, one footstep at a time.',
    pins: [[39, 64], [62, 35]], paths: ['Lantern jetty', 'Lotus shrine'], cycle: 'tide',
    guests: [
      { id: 'otter', name: 'Lantern otter', when: 'High tide',
        clue: 'Wet paw prints follow the boards to a mooring post. An unlit lamp bobs at the end of its rope.',
        story: 'The otter is guiding its family home through the high water. Its lamp needs a new light.',
        actions: [['Relight the lantern', 'moonstone', 2], ['Guide the pups', 'water_rune', 80]] },
      { id: 'firefly', name: 'Firefly queen', when: 'Low tide',
        clue: 'The petals blink in time with the bell. A tiny crown shines between the stalks.',
        story: 'The firefly queen has lost half her lantern procession in the mud. She bows as you approach.',
        actions: [['Ring the shrine bell', 'sapphire', 1], ['Gather the lost lights', 'nature_rune', 6]] },
    ],
  },
  {
    id: 'prism', skill: 'mining', find: 'Rainbow crystal deposit', place: 'Prism Grotto',
    item: 'prism_heart', itemName: 'Prism heart', icon: '💎', colour: '#ec91ff',
    intro: 'A crack splits the geode. A hundred reflections make the pool inside look bottomless.',
    pins: [[19, 48], [52, 79]], paths: ['Glass wall', 'Mirror pool'], cycle: 'night',
    guests: [
      { id: 'gecko', name: 'Crystal gecko', when: 'Daylight',
        clue: 'Five little toe marks cling to a mirror-smooth vertical face. The tracks go straight up.',
        story: 'A gecko has shed a perfect crystal skin. The tail is still clinging to the wall.',
        actions: [['Free the tail', 'rough_calcite', 8], ['Collect loose scales', 'sapphire', 2]] },
      { id: 'moth', name: 'Prism moth', when: 'Night',
        clue: 'Bright dust settles on the water. Two circles spread where wings brush the surface.',
        story: 'The moth keeps chasing its own reflection. Each time it lands, the water turns purple.',
        actions: [['Guide it to a light', 'arcane_shard', 1], ['Skim the coloured dust', 'rough_amethyst', 2]] },
    ],
  },
  {
    id: 'platform', skill: 'mining', find: 'Pristine mineral seam', place: 'Platform Zero',
    item: 'silver_token', itemName: 'Silver train token', icon: '🪙', colour: '#b9deff',
    intro: 'A flake of silver falls from the seam. Under the rock, an arrival bell rings for a train removed from every map.',
    pins: [[16, 47], [77, 31]], paths: ['Train cab', 'Station clock'], cycle: 'rain',
    guests: [
      { id: 'mouse', name: 'Ticket mouse', when: 'Dry weather',
        clue: 'Tiny round holes have been punched in a paper ticket. A whisker twitches behind the windscreen.',
        story: 'The last passenger is missing a ticket. The little collector offers you a punch and a book of stubs.',
        actions: [['Punch a replacement', 'silver_ore', 5], ['Check the ledger', 'clue_scroll_easy', 1]] },
      { id: 'cat', name: 'Stationmaster cat', when: 'Rain',
        clue: 'Two golden eyes watch from behind the minute hand. The hands have stopped at five past ten.',
        story: 'The stationmaster refuses to depart a minute late. A raindrop has jammed the clockwork.',
        actions: [['Reset the hands', 'upgrade_stone', 1], ['Dry the gears', 'gold_ore', 3]] },
    ],
  },
  {
    id: 'tide', skill: 'mining', find: 'Underground cavern', place: 'Sampan Hollow',
    item: 'tide_pearl', itemName: 'Tide pearl', icon: '🐚', colour: '#60d5ff',
    intro: 'You hear surf on the other side of the stone. A broken sampan lies under a vast arch of sea-worn granite.',
    pins: [[20, 72], [64, 59]], paths: ['Coral arch', 'Stranded sampan'], cycle: 'tide',
    guests: [
      { id: 'turtle', name: 'Reef gardener', when: 'High tide',
        clue: 'A trail of bubbles winds through the coral. A flipper brushes the underside of the arch.',
        story: 'A turtle carries a garden on its back. One branch has grown too tall to pass under the arch.',
        actions: [['Transplant the coral', 'pearl', 1], ['Show a deeper channel', 'water_rune', 90]] },
      { id: 'crab', name: 'Captain Claw', when: 'Low tide',
        clue: 'Sideways tracks cross the exposed sand. A tiny anchor drops over the wooden bow.',
        story: 'A crab has claimed the wreck as his ship. He is looking for a first mate to unearth the cargo.',
        actions: [['Open the cargo chest', 'rough_malachite', 5], ['Patch the hull', 'teak_logs', 4]] },
    ],
  },
];

export const TRAIL_BY_ID = new Map(TRAILS.map(t => [t.id, t]));
export const TRAIL_BY_ITEM = new Map(TRAILS.map(t => [t.item, t]));
export const TRAIL_SETS = {
  woodcutting: TRAILS.filter(t => t.skill === 'woodcutting'),
  mining: TRAILS.filter(t => t.skill === 'mining'),
};

export const trailArt = (kind, id) => `assets/trails/${kind}-${id}.webp`;

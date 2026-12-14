// All five ways to care are available from the start. The order is the
// baby's daily routine, shared by the care panel and Auto-care.
export const CARE_TICKS = 10;
export const CARE_MATCH_BONUS = 0.25;
export const CARE_ACTIONS = [
  { id: 'bottle', name: 'Bottle', icon: '🍼', detail: 'Offer a warm bottle and pause for a burp.',
    response: 'Two tiny hands hold the bottle. A little hiccup follows.' },
  { id: 'cuddle', name: 'Cuddle', icon: '💕', detail: 'Hold your little one close and sway gently.',
    response: 'Baby snuggles into your shoulder with a happy sigh.' },
  { id: 'play', name: 'Play', icon: '🧸', detail: 'Play peekaboo with a soft toy.',
    response: 'A burst of giggles gives away the hiding spot.' },
  { id: 'story', name: 'Story', icon: '📖', detail: 'Read a picture book about an otter family.',
    response: 'A tiny finger points out every otter on the page.' },
  { id: 'nap', name: 'Nap', icon: '🌙', detail: 'Hum a lullaby and settle baby for a nap.',
    response: 'One big yawn, then a little snooze.' },
];

// XP is the base value of any one care action at this milestone. The same
// Skills rates as other life skills apply after the matching-request bonus.
export const PARENTING_MILESTONES = [
  { level: 1, name: 'First cuddle', xp: 48, detail: 'Your baby A-Worthling curls up in your arms.' },
  { level: 20, name: 'Familiar face', xp: 120, detail: 'Baby looks for you in a crowd.' },
  { level: 40, name: 'First smile', xp: 240, detail: 'Your smile gets a gummy grin in return.' },
  { level: 60, name: 'Happy giggles', xp: 440, detail: 'Peekaboo has become a favourite game.' },
  { level: 100, name: 'Little helper', xp: 760, detail: 'Baby reaches up to help hold the bottle.' },
  { level: 225, name: 'Sing along', xp: 1300, detail: 'A little coo joins the end of your lullaby.' },
  { level: 650, name: 'Page turner', xp: 2400, detail: 'Baby helps you turn the pages of the otter book.' },
  { level: 1400, name: 'High five', xp: 4000, detail: 'A tiny hand meets yours after a game.' },
  { level: 3000, name: 'Hugs back', xp: 6800, detail: 'Baby wraps both arms around you.' },
  { level: 6400, name: 'First word', xp: 12000, detail: 'You turn the last page and hear “Again!”' },
  { level: 9000, name: 'Toy parade', xp: 16800, detail: 'Baby lines up the toys to listen to the story.' },
  { level: 12500, name: 'Sleepy song', xp: 22600, detail: 'Baby hums the lullaby to a sleepy bear.' },
  { level: 16000, name: 'Story partners', xp: 29200, detail: 'You take turns making the otter sounds.' },
  { level: 23500, name: 'Little storyteller', xp: 43000, detail: 'Baby tells you a brand new ending in happy babble.' },
  { level: 30000, name: 'A-Worthy bond', xp: 58000, detail: 'You share a secret little wave that means “I love you”.' },
];

export function parentingMilestone(level) {
  for (let i = PARENTING_MILESTONES.length - 1; i > 0; i--) {
    if (level >= PARENTING_MILESTONES[i].level) return PARENTING_MILESTONES[i];
  }
  return PARENTING_MILESTONES[0];
}

// The chapter and option IDs are saved. Each outing leaves one memory.
// Rotate the affordable choice so saving coins means different trade-offs.
export const FAMILY_CHAPTERS = [
  {
    id: 'garden_morning', level: 40, title: 'A break in the rain',
    story: 'The sun peeks out at the Botanic Gardens. You have time for one stop before Baby’s nap.',
    options: [
      { id: 'garden_hill', name: 'Climb the hill', cost: 100, focus: 'combat', care: 'cuddle',
        memory: 'You carry Baby up the slope. At the top, a little grin peeks over your shoulder.' },
      { id: 'garden_swans', name: 'Watch the swans', cost: 180, focus: 'gathering', care: 'bottle',
        memory: 'Halfway through the bottle, Baby spots two long necks gliding across Swan Lake.' },
      { id: 'garden_print', name: 'Print a leaf card', cost: 300, focus: 'making', care: 'play',
        memory: 'A tiny palm presses the leaf down. You keep the card, smudges and all.' },
    ],
  },
  {
    id: 'tekka_basket', level: 100, title: 'One last purchase',
    story: 'Your basket is nearly full at Tekka Centre. Which little treat will you take home for your evenings together?',
    options: [
      { id: 'tekka_mint', name: 'A pot of mint', cost: 300, focus: 'gathering', care: 'bottle',
        memory: 'Baby helps hold the bottle while you water the mint on the windowsill.' },
      { id: 'tekka_cloth', name: 'A batik offcut', cost: 550, focus: 'making', care: 'cuddle',
        memory: 'You sew a little batik bear. Baby pulls it into your evening cuddle.' },
      { id: 'tekka_mat', name: 'A padded play mat', cost: 850, focus: 'combat', care: 'play',
        memory: 'Baby stretches for the little otter on the mat and rolls right onto it.' },
    ],
  },
  {
    id: 'neighbour_song', level: 225, title: 'A song from downstairs',
    story: 'A neighbour sings an old tune under your block. Baby joins in. How will you bring the song upstairs?',
    options: [
      { id: 'song_puppet', name: 'Sew a song puppet', cost: 900, focus: 'making', care: 'story',
        memory: 'The puppet sings the first line. Baby insists on singing the second.' },
      { id: 'song_drum', name: 'Pick a hand drum', cost: 1600, focus: 'combat', care: 'play',
        memory: 'You tap a steady beat. Two little hands drum along on your knees.' },
      { id: 'song_recorder', name: 'Record a sound walk', cost: 2400, focus: 'gathering', care: 'nap',
        memory: 'You hum along to the rain and the mynas from your walk. Baby drifts off.' },
    ],
  },
  {
    id: 'tampines_books', level: 650, title: 'The library bag',
    story: 'Baby loves three picture books at Tampines Regional Library. Which one will you buy at the bookshop to keep?',
    options: [
      { id: 'book_lion', name: 'The little lion dancer', cost: 2500, focus: 'combat', care: 'story',
        memory: 'Every time the lion leaps, Baby lifts both arms high above the page.' },
      { id: 'book_boat', name: 'The paper bumboat', cost: 4200, focus: 'making', care: 'play',
        memory: 'Your paper boat sails across the blanket and docks between two tiny feet.' },
      { id: 'book_shore', name: 'Who lives at low tide?', cost: 6800, focus: 'gathering', care: 'story',
        memory: 'Baby finds the mudskipper hiding under the flap before you even ask.' },
    ],
  },
  {
    id: 'family_games', level: 1400, title: 'Void deck games',
    story: 'The family games start in five minutes. Your entry fee covers one event together. Which one will you try?',
    options: [
      { id: 'games_colours', name: 'Colour treasure hunt', cost: 6500, focus: 'gathering', care: 'play',
        memory: 'Baby points at a yellow letterbox. It matches the last square on your card.' },
      { id: 'games_relay', name: 'High-five relay', cost: 11000, focus: 'combat', care: 'play',
        memory: 'You cross the line to the softest high five and the loudest cheer.' },
      { id: 'games_bus', name: 'Cardboard bus race', cost: 17000, focus: 'making', care: 'cuddle',
        memory: 'You hug Baby inside the bus you built. The neighbours call out the next stop.' },
    ],
  },
  {
    id: 'grandma_gift', level: 3000, title: 'A thank-you for Ah Ma',
    story: 'Ah Ma has been helping with bedtime. Her birthday is coming up. What will the two of you give her?',
    options: [
      { id: 'gift_print', name: 'Frame a handprint', cost: 17000, focus: 'making', care: 'cuddle',
        memory: 'Ah Ma lays her palm over the tiny print. Baby leans in for a hug.' },
      { id: 'gift_herbs', name: 'Plant a herb basket', cost: 29000, focus: 'gathering', care: 'bottle',
        memory: 'At bottle time, Ah Ma teaches Baby the names of all the herbs in the basket.' },
      { id: 'gift_dance', name: 'Book a family dance', cost: 45000, focus: 'combat', care: 'play',
        memory: 'Ah Ma leads the first steps. Baby bounces in your arms, right on the beat.' },
    ],
  },
  {
    id: 'ubin_again', level: 6400, title: 'Again!',
    story: 'Baby says “Again!” at Pulau Ubin. You can stay for one more adventure before the bumboat ride home.',
    options: [
      { id: 'ubin_walk', name: 'Join a village tour', cost: 45000, focus: 'combat', care: 'nap',
        memory: 'Your steady footsteps lull Baby to sleep just as the jetty comes into view.' },
      { id: 'ubin_birds', name: 'Spot hornbills', cost: 72000, focus: 'gathering', care: 'story',
        memory: 'You tell a story about a bird with a giant beak. A real hornbill flies overhead.' },
      { id: 'ubin_paint', name: 'Paint the jetty', cost: 110000, focus: 'making', care: 'play',
        memory: 'Baby adds a blue streak to your jetty painting. It looks just like a passing wave.' },
    ],
  },
  {
    id: 'night_parade', level: 12500, title: 'A quieter National Day',
    story: 'Baby is rubbing sleepy eyes before the fireworks at Marina Bay. How will you celebrate away from the crowds?',
    options: [
      { id: 'parade_garden', name: 'Visit Cloud Forest', cost: 110000, focus: 'gathering', care: 'nap',
        memory: 'You find a quiet patch of ferns. Baby hums a sleepy tune to the teddy bear.' },
      { id: 'parade_shadow', name: 'Make a shadow show', cost: 175000, focus: 'making', care: 'story',
        memory: 'At home, a paper Merlion nods along to Baby’s soft rendition of the parade song.' },
      { id: 'parade_walk', name: 'Buy matching jerseys', cost: 250000, focus: 'combat', care: 'cuddle',
        memory: 'In matching red and white, you march home with Baby to a beat only the two of you can hear.' },
    ],
  },
  {
    id: 'katong_tale', level: 23500, title: 'Baby writes the ending',
    story: 'A Katong illustrator will draw one page of Baby’s new story. Who opens the door of the blue shophouse?',
    options: [
      { id: 'tale_baker', name: 'The kueh maker', cost: 250000, focus: 'making', care: 'story',
        memory: 'Baby insists the rainbow kueh needs another layer. The illustrator adds two.' },
      { id: 'tale_runner', name: 'The champion runner', cost: 390000, focus: 'combat', care: 'play',
        memory: 'Baby acts out the finish. The runner turns back to help a friend across the line.' },
      { id: 'tale_otter', name: 'The curious otter', cost: 580000, focus: 'gathering', care: 'story',
        memory: 'The otter brings a shell from East Coast Park. Baby supplies the sound of the sea.' },
    ],
  },
  {
    id: 'family_keepsake', level: 30000, title: 'An A-Worthy keepsake',
    story: 'There’s space for one last treasure in the family time capsule. What part of your journey will you save?',
    options: [
      { id: 'keepsake_medal', name: 'A shared race medal', cost: 500000, focus: 'combat', care: 'play',
        memory: 'Two names fit on the medal. You celebrate with the same little high five.' },
      { id: 'keepsake_quilt', name: 'A quilt of old bibs', cost: 750000, focus: 'making', care: 'cuddle',
        memory: 'You trace a patch from Baby’s first bib and share a long cuddle before folding the quilt.' },
      { id: 'keepsake_album', name: 'A nature album', cost: 1000000, focus: 'gathering', care: 'story',
        memory: 'You turn from leaf prints to hornbill sketches. On the last page, Baby draws your secret wave.' },
    ],
  },
];

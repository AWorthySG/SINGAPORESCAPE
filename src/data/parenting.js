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

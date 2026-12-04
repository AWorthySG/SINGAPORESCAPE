// Keep the class identities and weapon families together. The item and boss
// registries can both read these definitions without importing classes.js.
export const PROFESSIONS = [
  { id: 'hawker', name: 'Hawker', weapon: 'wok', style: 'melee', armour: 'leather', secondary: 'parang',
    weaponName: 'woks', icon: '🍳', desc: 'Build Heat with spatula taps, then spend it on a wok sweep that catches the crowd.' },
  { id: 'fisher', name: 'Fisher', weapon: 'casting_rod', style: 'ranged', armour: 'hide', secondary: 'crossbow',
    weaponName: 'casting rods', icon: '🎣', desc: 'Keep casting at one foe to build Tension, then reel it in for a heavy hit.' },
  { id: 'tailor', name: 'Tailor', weapon: 'thread_spool', style: 'magic', armour: 'robes', secondary: 'wand',
    weaponName: 'thread spools', icon: '🧵', desc: 'Lay Stitches on a foe, then pull the thread to open a seam in its armour.' },
  { id: 'delivery_rider', name: 'Delivery Rider', weapon: 'delivery_bag', style: 'dance', armour: 'dancewear', secondary: 'fan',
    weaponName: 'delivery bags', icon: '📦', desc: 'Build Momentum with steps and swings, then drive it into a delivery bag strike.' },
  { id: 'tuition_teacher', name: 'Tuition Teacher', weapon: 'workbook', style: 'magic', armour: 'robes', secondary: 'orb',
    weaponName: 'workbooks', icon: '📗', desc: 'Build up Revision with worked examples, then mark the test in a burst that reaches nearby foes.' },
  { id: 'civil_servant', name: 'Civil Servant', weapon: 'clipboard', style: 'melee', armour: 'plate', secondary: 'toya',
    weaponName: 'clipboards', icon: '📋', desc: 'Build Resolve by holding your ground under pressure, then close the case with a heavy clipboard strike.' },
];

// One order for the entire company, including new hires and mirror images.
export const DEFAULT_COMPANION_COMMAND = 'focus';
export const COMPANION_COMMANDS = [
  { id: 'focus', name: 'Focus Fire', detail: 'Follow your Auto Battle or manual target. Coins splash nearby foes.' },
  { id: 'defend', name: 'Defend', detail: 'Only enemies attacking you, even for splash.' },
  { id: 'aggressive', name: 'Aggressive', detail: 'Pick nearby foes, including villagers in raids.' },
  { id: 'hold', name: 'Hold Fire', detail: 'Follow without attacking. Pause auto-hiring.' },
];

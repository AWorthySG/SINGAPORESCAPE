// Small painted-outline marks at actor scale, with a separate silhouette for
// each kind of move. Paths are traced once and reused at that frame's pose.
const INK = '#21314d';
const TAU = Math.PI * 2;

// Each pair is the outer silhouette and its light-catching detail.
const MARKS = {
  // Filled brush strokes around the outline drawings below. Leave the
  // centre open for the mark, the struck sprite and the tip of the weapon.
  cutLight: ['M-14 -23 C9 -22 25 -13 23 7 L20 2 Q19 13 11 19 C20 3 13 -16 -14 -23 Z M-3 -25 Q13 -23 19 -15 Q11 -20 -3 -25 Z',
    'M-6 -21 Q17 -16 19 0 Q13 -14 -6 -21 Z M17 5 L19 2 Q18 9 14 13 Z'],
  thrustLight: ['M-26 -8 L-9 -8 L-14 -5 Z M9 -7 L24 -14 L19 -8 L28 -7 L12 -4 Z M12 3 L25 7 L20 8 L23 13 L9 6 Z M-21 9 L-12 5 L-9 8 Z',
    'M-23 -8 H-10 L-14 -7 Z M12 -6 L21 -11 L17 -7 Z M12 5 L22 8 L18 8 L20 10 Z'],
  heavyLight: ['M-6 11 Q-18 10 -24 -3 L-22 8 L-29 6 Q-22 16 -6 11 Z M7 11 Q17 9 23 -8 L21 5 L29 2 Q23 13 7 11 Z M-14 -4 L-19 -12 L-15 -11 Z M15 -6 L16 -16 L20 -14 Z',
    'M-8 12 Q-20 14 -26 8 L-21 10 L-22 5 Q-18 11 -8 12 Z M10 11 Q19 9 21 0 L20 7 L26 4 Q21 10 10 11 Z'],
  spiralLight: ['M-22 3 Q-21 -19 7 -21 L1 -18 L11 -17 Q-10 -16 -14 -3 L-15 -7 Z M22 -3 Q21 19 -7 21 L-1 18 L-11 17 Q10 16 14 3 L15 7 Z',
    'M-20 -1 Q-16 -15 1 -20 L-8 -15 Q-14 -10 -20 -1 Z M20 1 Q16 15 -1 20 L8 15 Q14 10 20 1 Z'],
  irisLight: ['M-21 -6 Q-19 -18 -5 -21 L-11 -16 L-10 -13 L-14 -14 Z M21 6 Q19 18 5 21 L11 16 L10 13 L14 14 Z M-23 0 L-15 -2 V2 Z M23 0 L15 2 V-2 Z',
    'M-19 -10 Q-17 -16 -9 -19 L-14 -15 Z M19 10 Q17 16 9 19 L14 15 Z M0 -23 L2 -16 L0 -14 L-2 -16 Z M0 23 L-2 16 L0 14 L2 16 Z'],
  plumeLight: ['M-7 16 Q-24 13 -23 -10 L-17 -1 L-18 -14 Q-10 -6 -14 1 Q-14 10 -7 16 Z M8 14 Q17 8 14 -3 L19 0 L22 -15 Q25 8 8 14 Z',
    'M-11 13 Q-20 8 -21 -4 L-17 3 L-16 -2 Q-16 8 -11 13 Z M11 12 Q18 7 17 0 L19 3 L22 -7 Q21 7 11 12 Z'],
  petalLight: ['M-13 -5 Q-23 -5 -23 -15 Q-14 -14 -13 -5 Z M-10 9 Q-22 12 -25 3 Q-16 0 -10 9 Z M14 -8 Q13 -18 22 -19 Q24 -12 14 -8 Z M13 5 Q18 -3 26 -1 Q25 6 13 5 Z',
    'M-14 -6 L-21 -11 L-20 -13 Z M-12 9 L-23 5 L-18 5 Z M15 -9 L19 -17 L20 -15 Z M16 4 L21 0 L24 0 Z'],
  glintLight: ['M0 -8 Q1 -1 6 0 Q1 1 0 8 Q-1 1 -6 0 Q-1 -1 0 -8 Z',
    'M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1 Z'],
  // Impact-only silhouettes for strikes attached to a buff or heal.
  needle: ['M-17 6 L18 -14 L22 -15 L19 -11 L-13 11 Q-22 14 -17 6 Z M-15 8 C-29 11 -19 21 -8 17 S7 7 12 16',
    'M-16 9 L-12 6 M-12 -1 L1 -9 M3 5 L15 -4'],
  umbrellaJab: ['M-20 9 Q-25 8 -23 3 Q-21 0 -17 3 L-14 5 L-9 3 L-12 -4 Q-8 0 -6 -6 Q-2 -2 0 -8 L19 -9 L24 -11 L20 -7 L-4 10 L-7 7 L-13 10 Z',
    'M-4 3 L16 -7 M-4 -2 L4 -5 M-15 -9 L-9 -12 M2 11 L10 6'],
  thorn: ['M-23 7 Q-15 7 -8 3 L-8 -7 L0 -1 L9 -6 L9 -16 L16 -10 L24 -12 Q14 2 4 5 L5 14 L-5 9 Q-16 14 -23 7 Z',
    'M-12 7 Q0 4 15 -6 M-21 -6 Q-17 -15 -11 -10 Q-15 -5 -21 -6 M11 12 Q17 5 22 10 Q18 15 11 12'],
  soundwave: ['M-21 1 H-16 L-11 -10 L-5 13 L1 -15 L6 4 L10 -2 L13 -2 M12 -11 Q21 -2 13 9 M17 -16 Q30 -3 19 14',
    'M-18 -8 L-22 -12 M-18 10 L-22 14 M-1 10 L1 4 M8 -12 L9 -9'],
  salvo: ['M-21 0 L8 0 L8 -4 L22 0 L8 4 L8 0 M-14 -7 L5 -10 L4 -14 L16 -12 L6 -6 M-14 7 L5 10 L4 14 L16 12 L6 6',
    'M-22 -6 L-18 -7 M-22 6 L-18 7 M12 0 H17 M8 -10 L12 -11 M8 10 L12 11'],
  hooks: ['M-15 -4 C-17 -21 11 -24 22 -10 Q6 -15 -7 -4 L-6 0 A5 5 0 1 1 -15 -4 Z M15 4 C17 21 -11 24 -22 10 Q-6 15 7 4 L6 0 A5 5 0 1 1 15 4 Z', 'M-11 -7 Q-7 -15 6 -15 M11 7 Q7 15 -6 15'],
  afterimage: ['M-23 10 Q-21 -9 -11 -10 M-15 14 Q-16 -6 -5 -13 Q1 -17 7 -11 M-6 14 Q-6 -7 8 -8 Q21 -8 21 14 L9 9 Z', 'M1 0 L6 2 M12 2 L17 0 M-24 -13 H-19 M-16 -18 H-7'],
  mace: ['M-20 15 L-14 20 L3 2 L12 2 L20 -6 L18 -16 L8 -19 L-1 -11 L-1 -3 Z M-12 5 L-5 12', 'M3 -9 H15 M9 -15 V-3 M-12 -9 H-7 M8 9 V14 M-8 -20 L-5 -17'],
  halberd: ['M-22 14 L11 -12 L21 -16 L15 -7 L10 -5 Q14 1 23 -1 Q19 10 7 12 L5 -1 L-19 18 Z M2 -6 L-2 -15 L9 -12', 'M9 0 L11 7 L17 3 M-13 11 L-7 6'],
  shieldWall: ['M-11 -11 L0 -16 L11 -11 V1 Q10 10 0 17 Q-10 10 -11 1 Z M-11 -8 L-22 -11 V0 Q-21 7 -13 11 M11 -8 L22 -11 V0 Q21 7 13 11', 'M0 -9 V9 M-6 -3 H6 M-17 -4 V2 M17 -4 V2'],
  palm: ['M-10 16 L-20 0 Q-21 -6 -16 -4 L-10 2 V-11 Q-9 -17 -4 -13 V-16 Q0 -22 3 -16 V-13 Q8 -17 10 -12 V-7 Q16 -11 16 -4 V6 L10 16 Z', 'M-4 -12 V-3 M3 -12 V-3 M10 -7 V-1 M-8 3 Q0 3 2 10 M-6 12 H7'],
  draw: ['M-7 -19 Q17 -13 12 0 Q17 13 -7 19 L-19 0 Z M-22 0 H23 L16 -6 M23 0 L16 6', 'M0 -11 Q7 -8 8 -4 M0 11 Q7 8 8 4 M-13 -4 L-9 0 L-13 4'],
  eagleEye: ['M-23 -6 L-15 -4 Q0 -18 15 -4 L23 -6 L18 2 Q0 21 -18 2 Z M-7 0 A7 7 0 1 1 7 0 A7 7 0 1 1 -7 0', 'M-3 0 L0 -3 M0 14 V20 M0 -14 V-20 M-20 8 L-15 11 M20 8 L15 11'],
  wings: ['M-3 12 Q-2 -5 -23 -15 Q-22 0 -15 0 Q-14 7 -8 6 Z M3 12 Q2 -5 23 -15 Q22 0 15 0 Q14 7 8 6 Z', 'M0 -16 V-5 M-5 -10 H5 M-17 -6 L-11 -2 M17 -6 L11 -2'],
  judgement: ['M-3 -23 L-6 1 L-13 6 L-5 7 L0 18 L5 7 L13 6 L6 1 L3 -23 M-18 -12 L-11 1 M18 -12 L11 1', 'M0 -14 V8 M-21 12 Q-19 17 -8 17 M21 12 Q19 17 8 17 M-13 -20 V-13 M13 -20 V-13'],
  fan: ['M0 17 L-23 -6 L-17 -13 L-8 -14 L0 -19 L8 -14 L17 -13 L23 -6 Z M-17 -1 Q0 -13 17 -1', 'M0 9 L-13 -8 M0 9 V-13 M0 9 L13 -8'],
  kettlebell: ['M-12 -5 Q-18 -20 0 -20 Q18 -20 12 -5 Q25 7 11 17 H-11 Q-25 7 -12 -5 Z M-6 -7 Q-9 -14 0 -14 Q9 -14 6 -7 Z', 'M-11 7 Q-13 2 -7 0 M-5 12 H5 M3 0 L8 3'],
  slash: ['M-21 11 Q2 12 20 -16 Q16 6 -7 16 Z', 'M-15 12 Q4 8 14 -5'],
  sword: ['M-17 11 L14 -13 L21 -13 L19 -6 L-12 15 Z M-18 5 L-8 17', 'M-11 10 L16 -10'],
  daggers: ['M-17 12 L8 -10 L15 -14 L12 -6 L-13 16 Z M-12 -12 L-5 -9 L16 11 L12 15 L-9 -5 Z', 'M-16 7 L-7 16 M8 8 L15 2'],
  spear: ['M-22 8 L9 -4 L9 -9 L23 -9 L13 0 L10 -2 L-21 11 Z', 'M-23 3 L-13 -1 M8 -4 L19 -8'],
  staff: ['M-22 11 L16 -13 L20 -12 L21 -7 L-17 16 L-22 15 Z', 'M-15 7 L-11 12 M9 -9 L13 -4 M-8 8 L8 -2'],
  phalanx: ['M-22 0 H3 L10 -4 L16 0 L10 4 L3 1 H-22 M-15 -10 H10 L17 -14 L22 -10 L17 -6 L10 -9 H-15 M-15 11 H10 L17 7 L22 11 L17 15 L10 12 H-15', 'M-20 -5 V6 M-13 -16 V15'],
  axe: ['M-17 17 L-12 19 L7 -8 L17 -4 Q23 -10 18 -17 L11 -15 L5 -15 Z', 'M8 -13 Q17 -8 18 -16 M-13 13 L-7 4'],
  hammer: ['M-19 14 L-15 19 L5 -1 L9 4 L21 -7 L11 -18 L-1 -8 L2 -4 Z', 'M3 -8 L12 -15 M14 4 L19 8 M9 8 L11 13'],
  claws: ['M-21 8 Q-7 12 13 -16 Q5 5 -13 13 Z M-13 16 Q1 15 20 -10 Q12 9 -5 19 Z M-2 19 Q10 17 23 1', 'M-11 9 L-3 3 M1 12 L9 6'],
  fists: ['M-21 -4 L-16 -10 H-8 L-5 -5 L-2 -4 V3 L-7 8 H-16 L-21 3 Z M1 3 L6 -3 H17 L22 2 V9 L17 15 H8 L2 11 Z', 'M-14 -8 V-3 M-9 -8 V-3 M12 0 V5 M17 0 V5'],
  iaijutsu: ['M-23 10 Q-3 9 21 -10 Q7 9 -14 14 Z M-13 15 L-5 8', 'M-17 10 L16 -7 M12 -10 L19 -15'],
  cuts: ['M-22 14 Q-1 7 21 -13 M-20 -5 Q4 -3 20 13 M-17 3 Q3 0 11 -17 M-5 17 Q7 12 23 5', 'M-12 9 L9 -4 M-7 -3 L9 6'],
  scabbard: ['M-22 10 L16 -13 L20 -11 L-18 14 Z M7 -9 L12 -3 M11 -11 L15 -8', 'M-16 10 L12 -7 M16 -14 L19 -18 M21 -10 L26 -11'],
  guard: ['M-18 -9 L0 -17 L18 -9 V1 Q15 15 0 20 Q-15 15 -18 1 Z', 'M-12 -6 L0 -11 L12 -6 M0 -7 V12'],
  ward: ['M-20 10 A20 19 0 0 1 20 10 M-16 10 Q0 19 16 10 M0 -7 L7 2 L0 11 L-7 2 Z', 'M-13 5 L-13 1 M13 5 L13 1 M0 -14 V-11'],
  orb: ['M-15 0 A15 15 0 1 1 15 0 A15 15 0 1 1 -15 0 M-23 2 Q-18 10 4 6 Q23 1 23 -4', 'M-9 -5 Q-7 -10 0 -10 M6 9 L10 3'],
  mend: ['M-20 1 Q-17 -14 -5 -11 L0 -6 L5 -11 Q17 -14 20 1 Q17 13 0 16 Q-17 13 -20 1 Z', 'M0 -3 V10 M-6 3 H6'],
  meditate: ['M-20 8 Q-17 -4 -8 -1 Q-8 -13 0 -17 Q8 -13 8 -1 Q17 -4 20 8 Q0 20 -20 8 Z', 'M-12 7 Q0 1 12 7 M0 -10 V3'],
  crown: ['M-19 -10 L-9 -2 L0 -14 L9 -2 L19 -10 L15 12 H-15 Z', 'M-11 7 H11 M-2 0 L0 -3 L2 0 L0 3 Z'],
  sun: ['M0 -10 A10 10 0 1 1 -.1 -10 Z M0 -21 V-15 M0 15 V21 M-22 0 H-15 M15 0 H22 M-16 -15 L-11 -10 M11 10 L16 15 M16 -15 L11 -10 M-11 10 L-16 15', 'M-5 0 H5 M0 -5 V5'],
  pillar: ['M-17 14 L-11 7 L-4 -19 L0 -13 L5 -22 L10 5 L17 14 Q0 18 -17 14 Z', 'M0 12 L3 -5 M-9 12 L-5 4 M10 12 L8 5'],
  bolt: ['M-24 8 L-11 -3 L-4 2 L6 -10 L7 -3 L22 -10 L12 7 L4 4 L-5 14 L-11 8 Z', 'M-16 6 L-11 2 M8 -1 L15 -5'],
  rune: ['M-19 -14 H19 V14 H-19 Z M0 -9 L10 0 L0 9 L-10 0 Z', 'M-16 -7 V-11 H-12 M12 -11 H16 V-7 M16 7 V11 H12 M-12 11 H-16 V7 M0 -3 V3'],
  meteor: ['M-21 -20 L-9 -15 L-14 -8 L-2 -5 Q6 -11 14 -6 Q23 0 18 9 Q11 21 1 17 Q-10 12 -4 5 L-12 2 L-17 -7 L-14 -5 Z', 'M-8 -2 L3 4 L9 2 L15 6 M3 10 L8 10 M-21 -11 L-16 -4'],
  hex: ['M-20 0 Q0 -24 20 0 Q0 24 -20 0 Z M0 -8 L6 0 L0 8 L-6 0 Z', 'M0 -15 V-20 M0 15 V20 M-3 0 H3'],
  drain: ['M-18 -8 C-18 8 10 6 8 -4 C6 -10 -4 -10 -6 -1 C-9 14 12 14 20 5 M0 13 Q7 10 13 14', 'M-17 -9 L-20 -3 M20 5 L15 4 M14 4 L18 9'],
  chaos: ['M-19 -3 Q-18 -17 -3 -12 Q7 -22 17 -10 Q25 -5 21 4 M-12 2 L-6 2 L-11 14 L3 6 L9 6 L5 19 L21 8', 'M-16 -4 Q-4 -8 9 -5 M-5 -12 Q3 -15 9 -11'],
  censer: ['M-20 -15 Q-9 -11 -3 -2 L3 5 M3 5 Q6 0 11 3 L17 8 L21 10 Q14 20 7 14 L3 10 Z', 'M7 9 L15 14 M-2 -12 Q5 -10 4 -4 M11 -4 Q16 -3 15 2'],
  flame: ['M-17 5 Q-20 -5 -9 -12 Q-10 -5 -6 -3 Q-5 -14 5 -19 Q3 -12 10 -7 Q13 -5 16 -8 Q25 11 7 17 Q-8 22 -17 5 Z', 'M-9 8 Q-6 -1 0 1 Q0 5 4 3 Q10 8 5 13'],
  drop: ['M0 -17 Q17 0 17 7 Q17 17 0 20 Q-17 17 -17 7 Q-17 0 0 -17 Z', 'M-10 5 Q-10 12 -1 13 M6 8 L10 4'],
  wave: ['M-22 11 Q-12 9 -12 1 Q-9 -15 8 -14 Q17 -14 20 -4 Q12 -11 5 -4 Q-2 4 6 8 Q15 11 22 8', 'M-19 16 Q-9 14 -5 7 M7 13 Q14 16 21 13'],
  jet: ['M-23 9 Q-10 4 7 -4 L20 -10 M-16 12 Q-2 11 16 3 M-16 3 Q-3 -6 10 -11', 'M16 -12 L21 -15 M19 2 L23 1'],
  deluge: ['M-24 6 Q-12 -9 0 3 Q13 -17 25 -5 M-23 14 Q-11 7 1 13 Q12 17 24 10 M-17 -6 L-13 -13 M3 -8 L7 -16 M17 2 L22 -2', 'M-6 0 L-2 4 M8 5 L15 -3 M-16 16 L-11 14'],
  fissure: ['M-24 12 L-10 8 L-7 -1 L0 2 L6 -10 L12 -8 L23 -17 M-7 -1 L-15 -8 M0 2 L7 11 L16 13 M6 -10 V-17', 'M-22 5 L-16 2 M7 15 L12 17'],
  ripple: ['M-23 6 C-23 -4 23 -4 23 6 C23 16 -23 16 -23 6 Z M-13 4 Q0 1 13 4', 'M-12 13 Q0 17 12 13'],
  bobber: ['M-22 -8 Q-12 -15 4 -12 L3 -6 Q12 -2 10 6 Q5 16 -3 11 Q-12 7 -7 -1 Q-4 -6 3 -6 M-19 13 Q-5 18 18 12', 'M-7 2 Q2 6 10 2 M3 -9 V-13'],
  hook: ['M-22 -10 Q-10 -15 0 -9 L0 5 Q0 17 12 17 Q22 17 22 6 L22 0 L15 7 M0 -13 V-9', 'M2 8 Q3 14 9 14 M-4 -11 Q-14 -11 -19 -7'],
  fish: ['M-21 2 Q-10 -14 8 -9 L20 -16 L17 -3 L23 7 L8 4 Q-10 14 -21 2 Z M-18 14 Q-5 19 13 13', 'M-12 -1 H-11 M1 -7 Q7 -1 3 6 M-22 -7 L-27 -13'],
  net: ['M-20 -9 L-3 -14 L20 -9 L14 13 L-13 13 Z M-15 -7 L14 11 M-5 -11 L19 -3 M-19 -2 L2 13', 'M17 -6 L-8 12 M8 -10 L-17 3 M23 0 L26 0'],
  ribbon: ['M-23 9 C-9 14 -10 -13 6 -12 C20 -12 16 8 24 6 M-23 13 C-7 17 -6 -9 6 -8 C15 -8 13 12 24 10', 'M-13 0 L-11 -5 M9 -7 L13 -3'],
  whip: ['M-24 9 Q-18 15 -11 6 C-3 -5 -14 -13 -4 -15 Q4 -16 8 -5 Q12 4 23 -2', 'M16 -8 L21 -11 M19 2 L24 6'],
  petal: ['M-21 8 Q-18 -6 -3 -6 Q-6 6 -21 8 Z M-1 3 Q3 -14 16 -16 Q17 -4 -1 3 Z M2 8 Q13 0 22 7 Q16 16 2 8 Z', 'M-15 4 L-8 0 M5 -2 L12 -9'],
  flower: ['M-5 -6 Q-16 -10 -12 -17 Q-7 -22 0 -14 Q7 -23 13 -16 Q16 -10 6 -5 Q19 -2 16 5 Q13 11 5 5 Q2 15 -4 10 Q-9 11 -7 4 Q-17 8 -19 3 Q-20 -4 -5 -6 Z M0 7 V19', 'M-4 -3 A4 4 0 1 1 -4 -2.9 M0 16 Q-6 13 -12 15 M0 14 Q6 9 11 13'],
  ring: ['M-22 -1 C-22 -18 22 -18 22 -1 C22 17 -22 17 -22 -1 Z', 'M-16 -1 Q-15 -8 -7 -9 M4 8 Q12 7 16 4'],
  smoke: ['M-21 8 Q-27 0 -18 -4 Q-22 -13 -11 -13 Q-7 -21 2 -12 Q11 -18 17 -8 Q24 -9 23 2 Q28 10 15 12 H-15 Z', 'M-12 0 Q-5 -5 2 0 M4 7 Q9 4 15 5'],
  pulse: ['M-23 2 H-14 L-9 -6 L-4 12 L2 -14 L8 2 H23', 'M-15 -8 V-11 M16 10 V13 M-20 13 H-15'],
  arrows: ['M-23 3 L18 3 M8 -5 L19 3 L8 11 M-21 -7 L12 -10 M4 -14 L13 -10 L6 -4 M-20 12 L12 15 M4 8 L13 15 L4 18', 'M-19 0 L-15 3 L-19 6'],
  quarrel: ['M-19 -5 H-9 L-4 -1 H12 L12 -6 L23 0 L12 6 V1 H-4 L-9 5 H-19 L-15 0 Z', 'M-22 -10 L-7 -10 M-17 10 H-4 M13 0 H19'],
  quarrels: ['M-21 -8 H-4 V-12 L7 -7 L-4 -2 V-6 H-21 Z M-9 0 H9 V-4 L20 1 L9 6 V2 H-9 Z M-17 10 H0 V6 L11 11 L0 16 V12 H-17 Z', 'M-16 -7 H-9 M-4 1 H4 M-11 11 H-4'],
  arrowRain: ['M-16 -19 L-9 11 M-17 5 L-9 12 L-6 3 M1 -22 L7 9 M0 2 L7 10 L10 1 M16 -15 L21 9 M14 4 L21 10 L23 1', 'M-22 15 H-12 M0 15 H8 M16 15 H23'],
  sight: ['M-13 0 A13 13 0 1 1 13 0 A13 13 0 1 1 -13 0 M-22 0 H-8 M8 0 H22 M0 -20 V-8 M0 8 V20', 'M-3 0 H3 M0 -3 V3'],
  rail: ['M-23 -2 L21 -4 L25 0 L21 4 L-23 2 Z M-20 -9 L12 -6 M-20 8 L11 5', 'M-10 0 H23'],
  rounds: ['M-19 -12 L-4 -9 L2 -5 L-5 -2 L-20 -6 Z M-7 0 L10 0 L17 4 L10 7 L-7 6 Z M3 10 L17 12 L23 16 L16 18 L2 15 Z', 'M-16 -10 L-17 -5 M-3 1 V5 M8 11 L7 15'],
  shuriken: ['M0 -19 L5 -5 L20 -4 L8 4 L9 18 L-2 9 L-17 14 L-11 1 L-15 -13 L-2 -8 Z M0 -3 L3 0 L0 3 L-3 0 Z', 'M4 -10 L5 -6 M8 5 L14 3 M-5 8 L-10 10'],
  coins: ['M-22 1 A8 8 0 1 1 -6 1 A8 8 0 1 1 -22 1 M-6 -7 A10 10 0 1 1 14 -7 A10 10 0 1 1 -6 -7 M6 10 A8 8 0 1 1 22 10 A8 8 0 1 1 6 10', 'M-14 -2 V4 M4 -11 V-3 M14 7 V13'],
  cannon: ['M-21 7 L-18 -2 L12 -9 L17 -6 L15 1 L-12 10 Z M-15 11 A3 3 0 1 1 -9 11 M8 3 L12 9 H-4', 'M18 -8 L23 -12 M19 -2 H26 M18 4 L23 8'],
  spatula: ['M-18 15 L-14 18 L4 1 L9 2 L21 -9 L12 -18 L1 -7 L0 -2 Z', 'M8 -7 L14 -13 M11 -4 L17 -10'],
  wok: ['M-21 -3 Q0 5 19 -3 Q13 14 0 14 Q-13 14 -21 -3 Z M18 -3 L25 -8 M-20 -3 L-25 -7', 'M-9 -5 Q-14 -10 -8 -15 M2 -5 Q-3 -10 3 -17 M11 -5 Q7 -10 13 -13'],
  lid: ['M-22 5 Q-19 -7 -5 -8 V-12 H5 V-8 Q18 -7 22 5 Z M-19 8 H19', 'M-12 0 Q-3 -5 6 -3'],
  cup: ['M-17 -8 H12 L9 13 H-12 Z M12 -4 Q24 -6 21 2 Q19 7 11 8', 'M-10 0 H6 M-7 -11 Q-10 -15 -6 -19 M2 -11 Q-1 -15 3 -19'],
  pour: ['M-21 -14 L-7 -13 L-8 -4 L-15 -2 L-22 -6 Z M-12 -3 Q4 3 7 10 M2 8 H19 L17 18 H5 Z', 'M-10 1 Q-2 3 1 8 M14 5 Q12 2 16 0'],
  eggs: ['M-18 5 Q-18 -8 -11 -13 Q-4 -13 -4 5 Q-4 12 -11 13 Q-18 12 -18 5 Z M1 8 Q1 -5 8 -13 Q16 -11 18 5 Q19 12 12 14 Q3 16 1 8 Z', 'M-13 3 Q-12 -2 -10 -5 M7 6 Q7 1 10 -2'],
  bandage: ['M-21 7 L10 -16 Q14 -19 19 -12 Q23 -7 19 -3 L-12 19 Q-17 22 -21 16 Q-25 10 -21 7 Z M-9 1 L-2 11 M3 -8 L10 3', 'M-1 1 L2 0 M1 5 L4 4'],
  stitch: ['M-22 9 Q-6 13 5 2 Q13 -4 17 -10 L21 -14 M-16 7 L-14 13 M-7 5 L-4 11 M2 0 L6 6 M10 -7 L14 -2', 'M18 -14 Q22 -19 24 -16 Q25 -13 21 -12'],
  shears: ['M-12 3 L20 -14 L12 -1 L-4 7 M-11 -4 L22 8 L7 10 L-5 3 M-16 0 A5 5 0 1 1 -16 10 A5 5 0 1 1 -16 0 M-16 -12 A5 5 0 1 1 -16 -2 A5 5 0 1 1 -16 -12', 'M1 2 L13 -5 M1 4 L15 7'],
  parcel: ['M-18 -8 L0 -16 L18 -8 V10 L0 18 L-18 10 Z M-18 -8 L0 1 L18 -8 M0 1 V18', 'M-10 -12 L8 -3 V5 M-13 3 L-6 6'],
  route: ['M-22 9 L-4 -7 Q6 -16 15 -7 Q21 -2 16 4 L9 9 M5 3 L9 10 L17 10', 'M-20 2 L-14 -3 M-14 13 L-8 7'],
  umbrella: ['M-22 0 Q-17 -17 0 -18 Q17 -17 22 0 Q13 -5 8 0 Q0 -5 -8 0 Q-14 -5 -22 0 Z M0 0 V13 Q0 20 6 17', 'M0 -16 Q-7 -8 -8 -2 M0 -16 Q7 -8 8 -2'],
  book: ['M0 -10 Q-10 -17 -21 -12 V11 Q-9 7 0 14 Q9 7 21 11 V-12 Q10 -17 0 -10 Z M0 -10 V14', 'M-15 -6 L-5 -4 M-15 0 L-5 2 M5 -4 L15 -6 M5 2 L15 0'],
  quiz: ['M-16 -15 H15 V13 L7 18 H-16 Z M7 18 V12 H15 M-8 -7 H7 M-8 -2 H4', 'M-7 5 H-3 V9 H-7 Z M1 8 L5 11 L10 4'],
  grade: ['M-17 -15 H16 V14 H-17 Z M-10 5 L-3 12 L11 -7', 'M-9 -7 H4 M-8 -3 H-2 M9 8 H13'],
  paper: ['M-16 -16 H7 L16 -7 V16 H-16 Z M7 -16 V-7 H16', 'M-9 -5 H2 M-9 0 H10 M-9 6 H10 M-9 11 H2'],
  stamp: ['M-20 7 H20 V15 H-20 Z M-13 7 Q-12 1 -6 0 L-9 -9 Q0 -18 9 -9 L6 0 Q12 1 13 7', 'M-12 11 H12 M-3 -10 Q0 -12 4 -9'],
  baton: ['M-19 12 L-15 17 L21 -9 Q25 -13 19 -15 L-18 10 Z M-13 7 L-9 12', 'M-5 5 L17 -11'],
  links: ['M-20 -1 L-10 -10 Q-4 -15 1 -9 L5 -5 L0 0 L-4 -4 Q-7 -7 -10 -4 L-15 1 Q-17 4 -13 7 L-9 10 Q-7 12 -4 9 L0 5 L5 9 L0 14 Q-7 21 -13 15 L-20 9 Q-24 4 -20 -1 Z M20 -4 L10 -13 L0 -6 M20 -4 Q25 2 20 7 L10 16 L5 10', 'M-5 6 L7 -5 M2 10 L13 -1'],
  wrench: ['M-20 12 L-14 18 L6 -2 Q16 0 21 -10 L12 -7 L7 -12 L8 -20 Q-3 -15 0 -8 Z', 'M-14 11 L0 -2'],
  gear: ['M-5 -15 L5 -15 L7 -10 L11 -11 L16 -5 L13 -1 L17 3 L15 10 L9 9 L7 15 H-4 L-6 11 L-12 13 L-17 6 L-14 1 L-17 -4 L-13 -10 L-8 -9 Z M-5 0 A5 5 0 1 1 5 0 A5 5 0 1 1 -5 0', 'M-22 0 H-18 M18 0 H22 M0 -21 V-17 M0 17 V21'],
  wheel: ['M-16 0 A16 16 0 1 1 16 0 A16 16 0 1 1 -16 0 M0 0 L-13 -9 M0 0 L13 -9 M0 0 V15', 'M-4 0 A4 4 0 1 1 4 0 A4 4 0 1 1 -4 0'],
  pickupPin: ['M0 15 Q-12 3 -12 -6 A12 12 0 0 1 12 -6 Q12 3 0 15 Z', 'M-4 -6 A4 4 0 1 1 4 -6 A4 4 0 1 1 -4 -6 M-12 12 Q-17 19 0 19 Q17 19 12 12'],
  finishFlag: ['M-15 17 L-9 -16 Q-3 -19 5 -15 Q11 -12 19 -15 L15 3 Q9 7 1 3 Q-6 0 -12 3', 'M-1 -16 L-4 1 M9 -13 L6 4 M-10 -7 Q-4 -10 2 -6 Q10 -3 17 -6'],
  hatchback: ['M-19 11 V-1 L-14 -5 L-10 -14 H10 L14 -5 L19 -1 V11 Z M-14 -5 H14 M-16 11 V15 H-10 V11 M10 11 V15 H16 V11', 'M-14 1 H-9 M9 1 H14 M-6 5 H6'],
  booking: ['M-11 -17 H11 V17 H-11 Z M-5 12 H5', 'M0 6 L-3 0 L-7 -4 L-2 -5 L0 -11 L3 -5 L7 -4 L3 0 Z M15 -10 L20 -15 M16 -4 H22'],
  bus: ['M-22 9 V-8 Q-21 -13 -15 -13 H15 Q21 -13 22 -7 V9 Z M-14 9 V14 H-6 V9 M8 9 V14 H16 V9 M-20 -6 H18 V1 H-20', 'M-7 -6 V1 M5 -6 V1 M-17 5 H-14 M13 5 H16'],
  bell: ['M-17 8 Q-10 0 -10 -7 Q-10 -13 0 -15 Q10 -13 10 -7 Q10 0 17 8 Z M-5 13 Q0 18 5 13', 'M-16 -8 L-19 -12 M16 -8 L19 -12 M-19 -1 L-23 -3 M19 -1 L23 -3'],
  flash: ['M0 -18 L4 -7 L18 -10 L10 0 L22 5 L8 7 L8 18 L0 10 L-9 18 L-8 7 L-22 5 L-10 0 L-18 -10 L-4 -7 Z', 'M-7 0 H7 M0 -7 V7'],
  focus: ['M-21 -7 V-15 H-11 M11 -15 H21 V-7 M21 7 V15 H11 M-11 15 H-21 V7 M-9 0 A9 9 0 1 1 9 0 A9 9 0 1 1 -9 0', 'M-4 0 H4 M0 -4 V4'],
  aperture: ['M-16 0 A16 16 0 1 1 16 0 A16 16 0 1 1 -16 0 M-8 -3 L-1 -8 L7 -6 L10 2 L2 8 L-6 6 Z', 'M-13 -9 L-8 -3 M2 -15 L-1 -8 M12 -10 L7 -6 M15 5 L10 2 M3 15 L2 8 M-12 10 L-6 6'],
  battery: ['M-19 -9 H15 V9 H-19 Z M15 -4 H20 V4 H15', 'M-2 -6 L-7 1 H0 L-2 7 L6 -2 H0 Z'],
  camera: ['M-22 -9 H-9 L-6 -14 H6 L10 -9 H22 V11 H-22 Z M-9 1 A9 9 0 1 1 9 1 A9 9 0 1 1 -9 1', 'M13 -5 H19 M0 -4 V6 M-5 1 H5'],
  heart: ['M0 16 Q-18 6 -19 -2 Q-20 -16 -7 -14 Q-2 -14 0 -9 Q4 -16 13 -14 Q22 -11 19 -2 Q17 6 0 16 Z', 'M-13 -3 Q-14 -9 -8 -10 M12 -6 H17 M14 -8 V-4'],
  chart: ['M-20 -13 V14 H20 M-15 8 L-7 2 L1 4 L13 -8 L20 -13 M13 -13 H20 V-6', 'M-12 13 V8 M-5 13 V6 M4 13 V3 M12 13 V-3'],
  key: ['M-20 -2 A7 7 0 1 1 -6 -2 A7 7 0 1 1 -20 -2 M-6 0 L20 10 L18 15 L11 12 L10 8 L5 6 L3 9 L-8 5', 'M-16 -2 A3 3 0 1 1 -10 -2 A3 3 0 1 1 -16 -2'],
  house: ['M-22 0 L0 -16 L22 0 M-17 -2 V15 H17 V-2 M-5 15 V4 H5 V15', 'M-12 1 H-8 V6 H-12 Z M8 1 H12 V6 H8 Z'],
  envelope: ['M-20 -12 H20 V12 H-20 Z M-20 -10 L0 4 L20 -10', 'M-19 10 L-6 1 M19 10 L6 1'],
  fruit: ['M0 -7 Q-16 -16 -18 0 Q-19 13 -8 16 Q-4 17 0 14 Q7 19 13 13 Q23 1 14 -8 Q8 -13 0 -7 Z M0 -7 Q1 -15 10 -18 Q8 -11 1 -11', 'M-13 -2 Q-13 -8 -8 -8'],
  rocket: ['M-12 8 Q-10 -7 2 -13 Q12 -19 19 -20 Q18 -10 14 -4 Q8 8 -6 11 Z M-9 -2 L-18 2 L-20 10 L-12 7 M1 8 L-2 17 L-10 20 L-6 11', 'M6 -8 A4 4 0 1 1 14 -8 A4 4 0 1 1 6 -8 M-15 12 L-21 18'],
  barbell: ['M-21 -8 H-15 V9 H-21 Z M-15 -12 H-9 V13 H-15 Z M-9 -2 H9 V3 H-9 Z M9 -12 H15 V13 H9 Z M15 -8 H21 V9 H15 Z', 'M-21 0 H-16 M16 0 H21'],
  signal: ['M-12 -4 A10 10 0 1 1 8 -4 A10 10 0 1 1 -12 -4 M-2 6 V18', 'M-7 -4 L-3 1 L4 -7 M12 -6 L20 -9 M12 0 H20'],
  tracks: ['M-9 -18 L-17 17 M9 -18 L17 17 M-10 -12 H10 M-12 -4 H12 M-14 5 H14 M-16 14 H16', 'M-15 19 L-12 6 M15 19 L12 6'],
  train: ['M-15 10 V-8 Q-15 -15 -8 -17 H8 Q15 -15 15 -8 V10 Z M-15 10 L-20 16 M15 10 L20 16 M-11 -9 H11 V-2 H-11 Z', 'M-10 5 H-6 M6 5 H10 M-10 14 H10'],
  stanchion: ['M-16 -11 V14 M-4 -11 V14 M-20 14 H-11 M-8 14 H0 M-16 -7 Q-9 -1 -4 -7 M-4 -7 Q2 0 11 -5', 'M-18 -12 H-14 M-6 -12 H-2 M9 -5 L18 -6'],
  lane: ['M-22 -8 V12 M22 -8 V12 M-25 13 H-18 M18 13 H25 M-22 -6 Q0 6 22 -6 M-22 5 Q0 16 22 5', 'M-7 -11 H8 M2 -16 L9 -11 L2 -6'],
  barrier: ['M-22 -6 H22 V5 H-22 Z M-15 5 V15 M15 5 V15', 'M-16 -3 L-11 2 M-6 -3 L-1 2 M4 -3 L9 2 M14 -3 L19 2'],
  durian: ['M-22 -1 L-17 -6 L-18 -12 L-10 -12 L-6 -17 L0 -13 L7 -18 L12 -12 L19 -10 L18 -4 L23 1 L17 6 L17 12 L10 12 L5 16 L-1 13 L-8 17 L-12 12 L-20 10 L-17 4 Z', 'M-9 -4 L-5 -8 M2 -6 L6 -9 M8 2 L12 -1 M-3 7 L1 3'],
  microphone: ['M-4 0 L9 -14 Q14 -19 20 -13 Q25 -8 18 -3 L5 5 Z M-4 0 L-18 14 L-14 18 L5 5', 'M9 -10 L15 -4 M12 -13 L18 -7'],
  toast: ['M-20 -9 L-5 -12 L-4 -5 Q-4 2 -10 4 Q-16 5 -18 -1 Z M-10 4 L-8 14 M-14 15 L-2 13 M5 -12 L20 -9 L18 -1 Q16 5 10 4 Q4 2 4 -5 Z M10 4 L8 14 M2 13 L14 15', 'M-17 -4 L-7 -6 M7 -6 L17 -4 M0 -17 V-13'],
  ticket: ['M-20 -11 H20 V-5 Q13 -4 13 0 Q13 4 20 5 V11 H-20 V5 Q-13 4 -13 0 Q-13 -4 -20 -5 Z', 'M7 -7 V-4 M7 -1 V2 M7 5 V8 M-8 -3 H1 M-8 3 H1'],
  clock: ['M-16 0 A16 16 0 1 1 16 0 A16 16 0 1 1 -16 0 M0 -9 V0 L7 5', 'M0 -13 V-11 M0 11 V13 M-13 0 H-11 M11 0 H13'],
  clamp: ['M-19 -9 H-12 V4 L-5 10 H5 L12 4 V-9 H19 V7 L9 17 H-9 L-19 7 Z', 'M-19 -9 L-12 -4 M19 -9 L12 -4 M-5 13 H5'],
  sack: ['M-7 -9 L-10 -17 H10 L7 -9 Q20 0 19 9 Q17 16 0 17 Q-17 16 -19 9 Q-20 0 -7 -9 Z', 'M-8 -8 H8 M-11 7 Q-8 11 -2 12 M6 5 L10 8'],
  scale: ['M0 -15 V14 M-10 15 H10 M-18 -9 H18 M-14 -9 L-20 4 H-8 Z M14 -9 L8 4 H20 Z', 'M-18 7 H-10 M10 7 H18'],
  shake: ['M-19 -12 H15 L11 16 H-12 Z M-21 -12 H17 M3 -12 L11 -21 H19', 'M-11 -4 H8 M-7 8 H-5 M0 11 H2 M5 7 H7'],
  pearls: ['M-18 -1 A5 5 0 1 1 -8 -1 A5 5 0 1 1 -18 -1 M-4 -9 A6 6 0 1 1 8 -9 A6 6 0 1 1 -4 -9 M8 4 A6 6 0 1 1 20 4 A6 6 0 1 1 8 4 M-6 11 A5 5 0 1 1 4 11 A5 5 0 1 1 -6 11', 'M-14 -3 L-12 -5 M1 -11 L3 -13 M13 2 L15 0 M-2 10 L0 8'],
  ice: ['M-20 -4 L-10 -12 L0 -5 V6 L-10 14 L-20 7 Z M1 -7 L10 -15 L20 -9 V1 L10 9 L1 2 Z', 'M-19 -4 L-10 2 L0 -5 M-10 2 V14 M2 -7 L10 -1 L20 -9 M10 -1 V8'],
  notes: ['M-12 8 V-10 L15 -16 V3 M-12 -5 L15 -11 M-12 8 A5 3 0 1 1 -22 8 A5 3 0 1 1 -12 8 M15 3 A5 3 0 1 1 5 3 A5 3 0 1 1 15 3', 'M-15 -15 L-18 -18 M19 -7 L23 -9 M3 10 L4 15'],
  pitch: ['M-21 8 H-15 V2 H-10 V-2 H-4 V-7 H2 V-11 H8 M11 -14 Q18 -11 18 -5 Q18 0 22 1', 'M-21 14 H19 M22 -13 V-8'],
  mute: ['M-19 -5 H-11 L-1 -13 V13 L-11 5 H-19 Z M7 -6 L19 6 M19 -6 L7 6', 'M-14 -2 V2'],
};

// Angles undo the original diagonal of each drawing. In this local frame
// +X points at the target and +Y follows through towards the ground.
const SWEEP = {
  slash: .56, sword: .62, daggers: 0, hooks: 0, staff: .55, axe: .8, halberd: .65,
  claws: .53, iaijutsu: .42, cuts: 0, censer: -.64, whip: .24, fan: 1.57,
  spatula: .77, shears: .21, baton: .63, wrench: .72, key: .12, microphone: .65,
};
const DRIVE = {
  spear: .39, phalanx: 0, fists: -.28, bolt: .37, jet: .42, stitch: .43,
  needle: .56, umbrellaJab: .4, thorn: .47, soundwave: 0, salvo: 0,
  arrows: 0, quarrel: 0, quarrels: 0, rail: 0, rounds: -.12, cannon: .24, rocket: .68,
};
const MOTION = new Map();
function group(name, motifs) {
  for (const id of motifs) MOTION.set(id, name);
}
group('sweep', Object.keys(SWEEP));
group('drive', Object.keys(DRIVE));
group('slam', ['hammer', 'mace', 'kettlebell', 'barbell', 'sack', 'stamp', 'grade', 'parcel', 'clamp', 'fissure']);
group('fall', ['meteor', 'arrowRain', 'judgement', 'chaos', 'drop', 'deluge']);
group('spin', ['gear', 'wheel', 'shuriken', 'aperture', 'drain', 'orb', 'rune']);
group('toss', ['coins', 'fruit', 'eggs', 'bandage', 'paper', 'ticket', 'envelope', 'durian', 'pearls', 'ice', 'petal', 'fish', 'bobber', 'hook', 'wok']);
group('rise', ['smoke', 'afterimage', 'flame', 'pillar', 'flower', 'sun', 'wings', 'notes', 'pitch', 'pour', 'wave', 'ribbon', 'route', 'chart', 'train', 'bus']);
group('focus', ['sight', 'eagleEye', 'focus', 'hex', 'camera', 'flash', 'net', 'links', 'pulse', 'ring', 'ripple']);
group('rise', ['hatchback', 'finishFlag']);
group('focus', ['pickupPin', 'booking']);
group('guard', ['guard', 'shieldWall', 'palm', 'barrier', 'lane', 'ward', 'lid', 'umbrella', 'scabbard', 'stanchion', 'tracks', 'mute']);
const VECTORS = new Map();

function vector(id, detail) {
  if (typeof Path2D === 'undefined') return null;
  const key = id + (detail ? ':detail' : '');
  if (VECTORS.has(key)) return VECTORS.get(key);
  const definition = Object.hasOwn(MARKS, id) ? MARKS[id] : MARKS.pulse;
  const path = new Path2D(definition[detail ? 1 : 0]);
  VECTORS.set(key, path);
  return path;
}

function diamond(ctx, x, y, radius) {
  ctx.moveTo(x, y - radius * 1.5);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius * 1.5);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
}

function oval(ctx, x, y, w, h, start, end) {
  ctx.moveTo(x + Math.cos(start) * w, y + Math.sin(start) * h);
  ctx.ellipse(x, y, w, h, 0, start, end);
}

// Reserve a ground indicator for attacks with an actual area. The hand,
// held item and travelling effect already show where a cast starts.
function groundArc(ctx, p, size, color) {
  const r = (12 + p * 8) * size;
  ctx.beginPath();
  oval(ctx, 0, 17, r, r * .29, .14, Math.PI - .14);
  oval(ctx, 0, 17, r, r * .29, 3.48, 5.94);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}

// Give each family its own centre of rotation and weight. 'p' is an eased
// follow-through, 'lift' is a single arc that peaks just after contact.
function impactPose(ctx, motion, id, angle, side, p, lift, detail) {
  if (motion === 'sweep' || motion === 'drive') {
    ctx.rotate(angle);
    ctx.scale(1, side);
    if (motion === 'sweep') {
      // Turn about the near end of the stroke instead of spinning the entire
      // silhouette in place. A draw cut travels on the reverse arc.
      const turn = (p - .45) * (id === 'iaijutsu' ? -1.06 : 1.24);
      ctx.translate(-13, 0);
      ctx.rotate(turn);
      ctx.translate(16 + lift * 3, 0);
      ctx.rotate(SWEEP[id]);
    } else {
      ctx.translate(-3 + p * 13, 0);
      ctx.rotate(DRIVE[id]);
      ctx.scale(1 + .13 * lift, 1 - .09 * lift);
    }
  } else if (motion === 'slam' || motion === 'fall') {
    // Compress briefly as the mark lands, then settle. The direction of
    // incoming rain, debris and light stays vertical even behind the caster.
    const down = Math.min(1, p * 1.85);
    const settle = Math.max(0, p * 1.85 - 1);
    const contact = down * (1 - settle);
    const heavy = id === 'mace' || id === 'hammer' || id === 'kettlebell';
    ctx.translate(side * (id === 'meteor' ? (down - 1) * 10 : 3), -9 + down * 15 - settle * 3);
    ctx.scale(side * (1 + .09 * contact), 1 - .11 * contact);
    if (heavy) ctx.rotate(-.44 + down * .91 - settle * .28);
  } else if (motion === 'spin') {
    const inward = id === 'drain', fast = id === 'shuriken';
    if (inward || fast) {
      ctx.rotate(angle);
      ctx.translate((inward ? -1 : 1) * p * 10, 0);
    }
    ctx.rotate(side * p * (fast ? 4.7 : inward ? -2.25 : 1.23));
    if (inward) ctx.scale(1 - .27 * p, 1 - .27 * p);
  } else if (motion === 'toss') {
    ctx.translate(side * (p * 13 - 4), -lift * 8 + p * 3);
    ctx.rotate(side * (p - .42) * (id === 'coins' || id === 'durian' ? 1.74 : .58));
    if (id === 'fish') ctx.scale(-side, 1);
  } else if (motion === 'rise') {
    ctx.translate(side * 5 * p, 6 - 12 * p);
    ctx.scale(side, .8 + .31 * p);
    if (detail && (id === 'notes' || id === 'wave' || id === 'ribbon')) ctx.rotate(-.23 * lift);
  } else if (motion === 'focus') {
    const close = 1.16 - p * .25;
    ctx.scale(close, close);
  } else {
    ctx.translate(0, 4 - p * 6);
  }
}

// Put buffs around the shoulders, leaving both the character's face and
// the hit in front of them readable, even with utility and heal together.
function supportPose(ctx, motion, id, p, lift) {
  if (motion === 'guard') ctx.scale(.92 + .13 * lift, 1);
  else if (motion === 'spin') ctx.rotate(p * .87);
  else if (motion === 'focus') ctx.scale(1.19 - p * .26, 1.19 - p * .26);
  else if (id === 'mend' || id === 'heart') ctx.scale(1 + lift * .18, 1 + lift * .18);
}

// The small shoulder sign distinguishes skills that use the same prop.
function drawFlourish(ctx, kind, angle, side, p, lift, bright, ultimate) {
  ctx.save();
  ctx.beginPath();
  let light = ultimate ? '#ffe38e' : bright;
  const r = 21 + 7 * p;
  switch (kind) {
    case 'spark': {
      // Short, pointed sparks shoot away from the contact line.
      ctx.rotate(angle);
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(16 + 7 * p, 10);
        ctx.lineTo(r + 7, 17);
        ctx.lineTo(20 + 6 * p, 9);
        ctx.rotate(Math.PI / 2);
      }
      break;
    }
    case 'double':
    case 'fan':
    case 'barrage': {
      ctx.rotate(angle);
      const n = kind === 'barrage' ? 8 : kind === 'fan' ? 3 : 2;
      for (let i = 0; i < n; i++) {
        // A staggered pair, a spreading fan, or eight raking tracers.
        const j = i - (n - 1) / 2;
        const y = j * (n === 8 ? 6 : n === 3 ? 15 : 23);
        const lead = -23 + p * 17 - (i % 3) * 4;
        ctx.moveTo(lead - 12, y);
        ctx.lineTo(lead, n === 3 ? y * (1 + p * .5) : y);
        if (n === 2) diamond(ctx, lead + 4, y, 2);
      }
      break;
    }
    case 'stars':
    case 'blades': {
      // Orbit the shuriken without drawing more projectiles over the volley.
      ctx.rotate(side * p * (kind === 'stars' ? -2 : 3));
      const n = kind === 'stars' ? 2 : 7;
      for (let i = 0; i < n; i++) {
        ctx.moveTo(r - 3, -7); ctx.lineTo(r + 4, 0); ctx.lineTo(r, 7);
        ctx.lineTo(r, 1); ctx.closePath();
        ctx.rotate(TAU / n);
      }
      break;
    }
    case 'echo':
    case 'vortex':
    case 'flurry': {
      const turns = kind === 'echo' ? 2 : kind === 'vortex' ? 3 : 5;
      const radius = kind === 'vortex' ? 31 - p * 10 : r;
      ctx.rotate(angle + side * p * (kind === 'vortex' ? -3.8 : turns * .72));
      for (let i = 0; i < turns; i++) {
        oval(ctx, 0, 0, radius, radius, -.4, 4.4 / turns - .4);
        ctx.lineTo(radius - 4, 0);
        ctx.rotate(TAU / turns);
      }
      break;
    }
    case 'draw':
    case 'pincer': {
      // Focused Draw pulls out. The close-range utility snaps shut.
      ctx.rotate(angle);
      const d = kind === 'draw' ? r : 32 - 13 * p;
      for (let i = 0; i < 2; i++) {
        ctx.moveTo(d + 6, -11); ctx.lineTo(d - 2, 0); ctx.lineTo(d + 6, 11);
        ctx.rotate(Math.PI);
      }
      break;
    }
    case 'lock':
    case 'sigil': {
      const sigil = kind === 'sigil';
      light = sigil ? '#ffe2fa' : bright;
      const d = sigil ? r - 6 : 24 - p * 7;
      if (sigil) ctx.rotate(side * (p - .5) * 1.57 + Math.PI / 4);
      for (let i = 0; i < 4; i++) {
        ctx.moveTo(d, d - 10); ctx.lineTo(d, d); ctx.lineTo(d - 10, d);
        if (sigil) diamond(ctx, d + 2, 0, 2);
        ctx.rotate(Math.PI / 2);
      }
      break;
    }
    case 'bastion':
    case 'crest': {
      light = kind === 'crest' ? '#ffdf7e' : '#bbf6ff';
      const top = -6 - 16 * p;
      for (let i = -1; i <= 1; i += 2) {
        ctx.moveTo(i * 12, top + 6); ctx.lineTo(i * 23, top);
        ctx.lineTo(i * 23, 10); ctx.lineTo(i * 13, 20); ctx.lineTo(i * 4, 24);
        if (kind === 'crest') diamond(ctx, i * 12, top - 4, 3);
      }
      break;
    }
    case 'bloom':
    case 'renew': {
      light = '#afffe2';
      for (let i = -1; i <= 1; i += 2) {
        const y = i * 6 + 10 - 27 * p;
        const x = i * (22 + lift * 4);
        if (kind === 'renew') {
          ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y);
          ctx.moveTo(x, y - 4); ctx.lineTo(x, y + 4);
        } else {
          ctx.moveTo(i * 9, 16); ctx.lineTo(x, 7); ctx.lineTo(x, -8 - p * 9);
          ctx.lineTo(i * 17, 4); ctx.closePath();
        }
      }
      break;
    }
    case 'rain':
      for (let i = -2; i <= 2; i++) {
        const x = i * 11, y = -28 + 23 * p - (i % 2) * 6;
        ctx.moveTo(x - 4, y - 10); ctx.lineTo(x, y); ctx.lineTo(x + 1, y - 5);
      }
      break;
    case 'ripple':
      oval(ctx, 0, 0, r, r * .63, .2, Math.PI - .2);
      oval(ctx, 0, 0, r + 7, r * .8, Math.PI + .2, TAU - .2);
      break;
    case 'nova':
      ctx.rotate(side * (p - .5) * .52);
      for (let i = 0; i < 8; i++) {
        ctx.moveTo(r - 3, -2);
        ctx.lineTo(r + (i % 2 ? 3 : 9), 0);
        ctx.lineTo(r - 3, 2);
        ctx.rotate(Math.PI / 4);
      }
      break;
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.3;
  ctx.stroke();
  ctx.strokeStyle = light;
  ctx.lineWidth = 2.15;
  ctx.stroke();
  ctx.restore();
}

// Share the mark cache. Each brush stroke has an ink edge, a band of
// class colour and a narrower, off-centre highlight on the leading edge.
function paintLight(ctx, shape, color, bright) {
  const band = vector(shape, false);
  if (!band) return;
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke(band);
  ctx.fillStyle = color;
  ctx.fill(band);
  ctx.fillStyle = bright;
  ctx.fill(vector(shape, true));
}

// This starts on the existing contact frame. The stroke springs open in
// the first third of its life and clears before the silhouette fades.
function contactLight(ctx, motion, id, flourish, angle, side, age, color, bright) {
  if (age >= 1) return;
  const spread = 1 - (1 - age) ** 3;
  const scale = .64 + .36 * spread;
  ctx.save();
  ctx.globalAlpha *= Math.min(1, (1 - age) * 1.65);
  ctx.scale(scale, scale);
  let shape;
  if (motion === 'sweep') {
    // Follow the same edge as impactPose, including the reverse draw cut.
    ctx.rotate(angle);
    ctx.scale(1, id === 'iaijutsu' ? -side : side);
    ctx.rotate(-.55 + 1.4 * age);
    shape = 'cutLight';
    if (id === 'cuts' || id === 'daggers' || id === 'claws' || id === 'shears') {
      ctx.save();
      ctx.scale(-.87, -.87);
      ctx.rotate(-.65 * spread);
      paintLight(ctx, shape, color, bright);
      ctx.restore();
    }
  } else if (motion === 'drive') {
    // Fan out sparks at the point of contact. Keep the bullet itself small.
    ctx.rotate(angle);
    ctx.scale(1, side);
    ctx.translate(4 * spread - 2, 0);
    shape = 'thrustLight';
    if (flourish === 'double' || flourish === 'fan' || flourish === 'barrage') {
      const turn = flourish === 'double' ? .21 : flourish === 'fan' ? .52 : 1.06;
      ctx.rotate(-turn * spread);
      paintLight(ctx, shape, color, bright);
      ctx.rotate(2 * turn * spread);
    }
  } else if (motion === 'slam' || motion === 'fall') {
    // Shards jump out and settle under gravity, regardless of facing.
    ctx.translate(0, 5 + 8 * age * age - 14 * age * (1 - age));
    ctx.scale(side, motion === 'fall' ? 1.25 : .9);
    shape = 'heavyLight';
  } else if (motion === 'spin' || flourish === 'vortex') {
    const inward = id === 'drain' || flourish === 'vortex';
    ctx.rotate(side * (inward ? -2.5 : 2.5) * age);
    if (inward) ctx.scale(1.55 - .8 * spread, 1.55 - .8 * spread);
    shape = 'spiralLight';
  } else if (motion === 'rise' || motion === 'guard') {
    ctx.translate(0, 4 - 13 * age);
    ctx.scale(side, .8 + .35 * spread);
    shape = 'plumeLight';
  } else if (motion === 'toss') {
    ctx.translate(side * 5 * age, 14 * age * age - 18 * age);
    ctx.rotate(side * (age - .5) * .9);
    shape = 'petalLight';
  } else {
    // A reticle closes in on the mark. A technique turns like its seal.
    const close = 1.85 - .94 * spread;
    ctx.scale(close, close);
    ctx.rotate(flourish === 'sigil' ? side * (age - .5) * 1.57 : -.36 * side);
    shape = 'irisLight';
  }
  paintLight(ctx, shape, color, bright);
  ctx.restore();
}

// Two offset glints catch the edge of the caster's sign. A finisher
// scatters gold a little farther on impact, leaving the middle clear.
function skillGlints(ctx, shoulder, boosted, p, lift, side, color, bright) {
  const r = shoulder ? 13 + p * 4 : 15 + p * 14;
  const scale = (shoulder ? .56 : .9) * (.6 + .4 * lift) * (boosted ? 1.18 : 1);
  ctx.save();
  ctx.translate(side * r, 2 - p * 14);
  ctx.scale(scale, scale);
  paintLight(ctx, 'glintLight', color, bright);
  ctx.restore();
  ctx.save();
  ctx.translate(-side * r, 9 - p * 8);
  ctx.scale(scale * .68, scale * .68);
  paintLight(ctx, 'glintLight', color, bright);
  if (boosted) {
    ctx.translate(-side * 12, -14);
    ctx.scale(.62, .62);
    paintLight(ctx, 'glintLight', color, bright);
  }
  ctx.restore();
}

/** Draw a class effect of normalized age around an upright world anchor. */
export function drawClassAttack(ctx, effect, x, y, age, trim = false, calm = false) {
  if (age >= 1) return;
  const t = Math.max(0, age || 0);
  const cast = effect.stage === 'cast', support = effect.stage === 'support';
  const key = effect.key || (effect.ultimate ? 'B' : support ? 'C' : 'X');
  const ultimate = key === 'B' || effect.ultimate;
  const finisher = ultimate || effect.comboFinish;
  const boosted = effect.comboFinish === 'boosted';
  const id = effect.motif;
  const motion = MOTION.get(id) || 'emblem';
  const size = Math.min(1.6, Math.max(.55, effect.size || 1));
  const angle = Number.isFinite(effect.angle) ? effect.angle : 0;
  const side = Math.cos(angle) < 0 ? -1 : 1;
  const color = effect.color || '#9ecde8', bright = effect.bright || '#fff3dc';
  const flourish = effect.flourish;
  // Reduced motion holds a readable contact pose for the entire fade.
  const detail = !trim && !calm;
  // A quick jab snaps into place. Techniques turn through their seal,
  // while a finisher keeps expanding through the second half of its life.
  const p = calm ? .54 : flourish === 'sigil' ? t * t * (3 - 2 * t)
    : ultimate ? t * (1.45 - .45 * t) : 1 - (1 - t) * (1 - t);
  const lift = calm ? 0 : 4 * p * (1 - p);
  const shoulder = support || cast;
  const hold = shoulder ? .30 : .13;
  const fade = 1 - Math.max(0, (t - hold) / (1 - hold));
  ctx.save();
  ctx.globalAlpha *= fade * (shoulder ? .86 : .75);
  ctx.lineJoin = ctx.lineCap = 'round';
  ctx.translate(x, y + (support ? 0 : 6));
  if (cast) {
    ctx.translate(-side * 31, -19 - 3 * p);
  } else if (support) {
    const left = key === 'X' || key === 'V' || key === 'B';
    const row = key === 'X' || key === 'C' ? -17 : key === 'Z' || key === 'B' ? -41 : 8;
    ctx.translate(left ? -32 : 32, row - 3 * p);
  } else if (effect.area) {
    groundArc(ctx, p, size, ultimate ? bright : color);
  }

  if (detail && flourish) {
    ctx.save();
    // Bound even the broadest ultimate to the local exchange. No ground
    // rings here, so an enemy warning keeps its own readable silhouette.
    const reach = shoulder ? 1 : Math.min(1.16, .86 * size);
    ctx.scale(reach, reach);
    if (!shoulder) contactLight(ctx, motion, id, flourish, angle, side, t / (finisher ? .78 : .69), color, boosted ? '#fff2a3' : bright);
    if (shoulder || finisher) {
      skillGlints(ctx, shoulder, boosted, p, lift, side, finisher ? '#ffb832' : color, finisher ? '#fff8c5' : bright);
    }
    ctx.restore();
  }

  // Keep the action visible even when the caster and target are adjacent.
  // An ultimate can still be recognised by its size, colour and timing.
  const scale = Math.min(shoulder ? .42 : .50, (shoulder ? .34 : .38) * size) + lift * .025;
  ctx.scale(scale, scale);
  if (shoulder && flourish) drawFlourish(ctx, flourish, angle, side, p, lift, bright, ultimate);
  if (shoulder) supportPose(ctx, motion, id, p, lift);
  else impactPose(ctx, motion, id, angle, side, p, lift, detail);
  // Keep the cluster of rounds small inside the skill mark.
  if (effect.weaponType === 'pistol' && (id === 'rounds' || id === 'salvo')) ctx.scale(.58, .58);
  const mark = vector(id, false);
  if (!mark) {
    ctx.beginPath();
    diamond(ctx, 0, 0, 13);
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = shoulder ? 6.6 : ultimate ? 5.4 : 5;
  if (mark) ctx.stroke(mark); else ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = shoulder ? 3.8 : ultimate ? 3.1 : 2.8;
  if (mark) ctx.stroke(mark); else ctx.stroke();
  const highlights = (!trim || shoulder) && vector(id, true);
  if (highlights) {
    ctx.strokeStyle = bright;
    ctx.lineWidth = shoulder ? 2.4 : 1.9;
    ctx.stroke(highlights);
  }
  ctx.restore();
}

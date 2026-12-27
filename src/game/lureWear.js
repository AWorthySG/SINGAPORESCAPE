import { TACKLE } from '../data/fishingWaters.js';

// Copies stack. The lure on the line is used first, leaving every spare
// pristine. One remaining durability value per type also follows it to the bank.
const profiles = {
  grub: { max: 72, faults: ['Nicked tail', 'Tail bitten off'], loss: [8, 32],
    weakness: 'Small fish nip the tail. Jacks and snappers can bite it off.' },
  feather: { max: 18, faults: ['Frayed feathers', 'Stripped dressing'], loss: [9, 26],
    weakness: 'Repeated strikes pull the fibres loose. Mackerel can strip the fly.' },
  minnow: { max: 180, faults: ['Chipped lip', 'Split diving lip'], loss: [7, 24],
    weakness: 'A damaged lip makes the minnow wobble off course.' },
  popper: { max: 210, faults: ['Chipped cup', 'Cracked cup'], loss: [6, 21],
    weakness: 'Hard strikes crack the cupped face and weaken its splash.' },
  jig: { max: 320, faults: ['Scuffed finish', 'Bent hook'], loss: [4, 17],
    weakness: 'The metal body resists teeth, but a strong fish can bend the hook.' },
  deep: { max: 360, faults: ['Tooth marks', 'Bent line eye'], loss: [5, 19],
    weakness: 'Heavy fish strain the line eye. Sharks and wahoo can snap the fittings.' },
  egi: { max: 150, faults: ['Frayed cloth', 'Bent crown'], loss: [7, 22],
    weakness: 'Squid beaks tear the wrapping. A hard pull bends the hook crown.' },
};

const cutters = new Set(['raw_great_barracuda', 'raw_wahoo', 'raw_tenggiri', 'raw_shark', 'raw_pike', 'raw_giant_snakehead', 'raw_rift_eel']);
const biters = new Set(['raw_red_snapper', 'raw_mangrove_jack', 'raw_golden_snapper', 'raw_mackerel', 'raw_queenfish', 'raw_coral_trout']);
const heavy = new Set(['raw_giant_trevally', 'raw_bluefin_tuna', 'raw_sailfish', 'raw_swordfish', 'raw_arapaima',
  'raw_tuna', 'raw_grouper', 'raw_hybrid_grouper', 'raw_indo_pacific_tarpon', 'raw_barramundi', 'raw_cobia',
  'raw_dragon_arowana', 'raw_abyssal_stargazer', 'raw_empyrean_voidfin']);
const nippers = new Set(['raw_tiger_barb', 'raw_lemon_barb', 'raw_climbing_perch', 'raw_peacock_bass', 'raw_trout', 'raw_salmon', 'raw_spotted_scat']);

// A fish may damage one presentation more than another. Damage and failure
// use a single roll, once per landed cast, irrespective of the haul size.
function strike(key, fishId) {
  const soft = key === 'grub' || key === 'feather';
  if (cutters.has(fishId)) return key === 'jig'
    ? { wear: 2, damage: 0.035, snap: 0.003, risk: 'Can bend the hook' }
    : { wear: 3, damage: 0.1, snap: 0.016, risk: 'Sharp teeth · Can break the lure' };
  if (biters.has(fishId)) return soft
    ? { wear: 2, damage: 0.18, snap: 0.025, risk: key === 'grub' ? 'Can bite off the tail' : 'Can strip the fly' }
    : { wear: 2, damage: 0.03, snap: 0, risk: 'Extra wear from teeth' };
  if (heavy.has(fishId)) return { wear: 3, damage: 0.055, snap: 0.006, risk: 'Heavy pull · Can break the lure' };
  if (key === 'egi' || fishId === 'raw_longfin_squid') return { wear: 1, damage: 0.028, snap: 0, risk: 'Beak wear' };
  if (soft && nippers.has(fishId)) return { wear: 1, damage: 0.06, snap: 0, risk: 'Nips at the lure' };
  return null;
}

export const lureRisk = (key, fishId) => Object.hasOwn(profiles, key) ? strike(key, fishId)?.risk || '' : '';

// Only keep owned, partly used copies. A legacy save starts at full condition.
export function readLureWear(game, raw) {
  const wear = {};
  for (const [key, profile] of Object.entries(profiles)) {
    const left = raw?.[key], id = TACKLE[key].itemId;
    if (Number.isInteger(left) && left > 0 && left < profile.max &&
        (game.inventory.count(id) || game.bank?.count?.(id))) wear[key] = left;
  }
  return wear;
}

function stage(left, max) {
  return left <= max * 0.2 ? 2 : left <= max * 0.5 ? 1 : 0;
}

export function lureCondition(game, key = game.fishingTackle || 'grub') {
  if (!Object.hasOwn(profiles, key)) return null;
  const { max, faults, loss, weakness } = profiles[key];
  const stock = game.inventory?.count?.(TACKLE[key].itemId) || 0;
  const left = game.lureWear?.[key] ?? max;
  const grade = stage(left, max);
  const pct = left === max ? 100 : Math.min(99, Math.ceil(100 * left / max));
  return { left, max, pct, grade, stock, spares: Math.max(0, stock - 1),
    damage: faults[grade - 1] || '', penalty: loss[grade - 1] || 0, weakness };
}

function discard(game, key, message) {
  const item = TACKLE[key].itemId;
  if (!game.inventory.remove(item, 1)) return false;
  delete game.lureWear[key];
  const spare = game.inventory.count(item) > 0;
  const next = spare ? 'Fitted a fresh one.' : game.bank?.count?.(item) ? 'Withdraw a spare from the bank.' : 'Restock or choose different tackle.';
  game.msg(`${message} ${next}`, 'system');
  game.saveSoon = true;
  game.bus.emit('fishingtackle', key);
  return spare;
}

export function replaceLure(game, key) {
  const wear = lureCondition(game, key);
  if (key !== game.fishingTackle || !wear?.spares || wear.left === wear.max) return false;
  return discard(game, key, `Removed the worn ${TACKLE[key].name.toLowerCase()}.`);
}

/** The fish and its XP are already secured. False stops further casts on an
 * empty stack, including Quick cast and any school casts due this tick. */
export function wearLure(game, key, fishId, name, trophy = false, roll = Math.random) {
  if (!Object.hasOwn(profiles, key)) return true;
  const { max, faults, loss } = profiles[key];
  const wear = game.lureWear ||= {};
  const left = wear[key] ?? max, before = stage(left, max);
  const hit = strike(key, fishId);
  let next = left - (hit?.wear || 1) - (trophy ? 2 : 0);
  if (hit) {
    const r = roll(), snap = hit.snap * (1 + before);
    if (r < snap) next = 0;
    else if (r < snap + hit.damage) {
      // A sharp bite can tear the tail clean off an otherwise fresh grub.
      const tear = key === 'grub' && biters.has(fishId);
      next = Math.min(next, Math.floor(max * (before || tear ? 0.2 : 0.5)));
    }
  }
  const rig = TACKLE[key].name.toLowerCase();
  if (next <= 0) return discard(game, key, `Your ${rig} broke landing the ${name}.`);
  wear[key] = next;
  const after = stage(next, max);
  if (after !== before) {
    game.msg(`${faults[after - 1]} after landing the ${name}. Your ${rig} loses ${loss[after - 1]}% cast speed.`, 'system');
    game.saveSoon = true;
    game.bus.emit('fishingtackle', key);
  }
  return true;
}

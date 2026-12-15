import { PARADE_LIGHTS } from '../data/parade.js';

// The log holds the tree display. A trade spends only loose bulbs in
// the backpack, leaving both the display and any banked lights alone.
export function tradeParadeLight(game, id, slot) {
  const offer = PARADE_LIGHTS[id]?.parade;
  const bag = game.inventory;
  if (!offer || (slot !== undefined && bag.slotAt(slot)?.id !== id)) return false;
  const { cost, gifts, rewards } = offer;
  if (!bag.has(id, cost)) {
    game.msg(`Bring ${cost} × ${PARADE_LIGHTS[id].name} for ${rewards}. You have ${bag.count(id)}.`, 'game');
    return false;
  }
  const held = bag.hold();
  try {
    bag.remove(id, cost);
    for (const gift of gifts) bag.add(gift, 1);
  } finally {
    if (held) bag.release();
  }
  game.msg(`You receive ${rewards}. Tap a present in your backpack to unwrap it.`, 'level');
  game.saveSoon = true;
  return true;
}

import { CHRISTMAS_GIFTS, CHRISTMAS_PAGE } from '../data/christmas.js';
import { getItem } from '../data/items.js';

export const SANTA_SACK = 'christmas_santa_gift';

export function hasChristmasOrnament(game, gift) {
  const set = CHRISTMAS_GIFTS.get(gift);
  return !!set && !!game?.collection?.has(CHRISTMAS_PAGE, { id: set.ornament });
}

// Use the permanent Collection log entry as the receipt. Equipping or
// spending an ornament cannot reset the offer, including after a reload.
export function openWelcomeSack(game) {
  if (!game?.collection || hasChristmasOrnament(game, SANTA_SACK)) return false;
  return unpack(game, CHRISTMAS_GIFTS.get(SANTA_SACK));
}

export function unwrapChristmasGift(game, index, expected) {
  const gift = CHRISTMAS_GIFTS.get(expected);
  if (!gift || !Number.isInteger(index) || game.inventory.slotAt(index)?.id !== expected) return false;
  return unpack(game, gift, index);
}

function unpack(game, set, index) {
  const { gift, rewards, ornament, gear } = set;
  const first = gift === SANTA_SACK && !hasChristmasOrnament(game, gift);
  const items = first ? [[gear[0], 1], ...rewards] : rewards;
  const bag = game.inventory;
  const held = bag.hold();
  try {
    if (index !== undefined && !bag.removeAt(index, 1)) return false;
    for (const [id, qty] of items) {
      bag.add(id, qty);
      if (id === ornament) game.collection.record(CHRISTMAS_PAGE, ornament, qty);
    }
  } finally {
    if (held) bag.release();
  }
  const contents = items.map(([id, qty]) => (qty > 1 ? qty + ' × ' : '') + getItem(id).name);
  game.msg(`You unwrap ${getItem(gift).name} and find ${contents.join(', ')}.`, 'level');
  game.spawnSparkle(game.player, '#ffcf55', 12);
  return true;
}

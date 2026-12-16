import { SHARING_REQUESTS } from '../data/freeganism.js';
import { mulberry32 } from './pets.js';
import { addRep, repPoints, REP_CAP } from './reputation.js';

// Keep the sharing table independent of ordinary harvests and whole lots.
const random = mulberry32((Date.now() ^ 0xae61cc42) >>> 0);
export function rollSharingOffer(offers) {
  let roll = random();
  for (const { id, chance } of offers) {
    roll -= chance;
    if (roll < 0) return id;
  }
  return null;
}

export function sharingReward(game, { region, rep }) {
  return Math.min(rep, Math.round((REP_CAP - repPoints(game, region)) * 100) / 100);
}

// Recheck both items at handover. Gathering, eating or banking can change
// what is in the bag while a request is on screen.
export function shareRescue(game, index) {
  const request = Number.isInteger(index) && SHARING_REQUESTS[index];
  const bag = game.inventory;
  if (!request || !request.items.every(id => bag.has(id))) return 0;
  const reward = sharingReward(game, request);
  if (reward <= 0) return 0;
  const held = bag.hold();
  try {
    for (const id of request.items) bag.remove(id);
    addRep(game, request.region, reward, request.name);
  } finally { if (held) bag.release(); }
  game.saveSoon = true;
  game.msg(`${request.name} received your pair. +${reward} reputation in ${request.region}.`, 'game');
  return reward;
}

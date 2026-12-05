import { formatNumber } from '../core/utils.js';

const GROUP_MS = 4500;
const GROUP_LINES = 60;

/** Keep the ordered original messages for an expandable activity row. */
export function recordActivity(messages, text, cls, seq, at, activity, limit) {
  const tail = messages.at(-1);
  const kind = activity?.kind;
  if (!kind && tail && !tail.kind && tail.text === text && tail.cls === cls) { tail.count++; return; }
  let row = tail;
  if (!kind || row?.kind !== kind || row.cls !== cls || at - row.at >= GROUP_MS || row.entries.length >= GROUP_LINES) {
    row = { text, cls, seq, at, count: 0, kind };
    if (kind) Object.assign(row, { entries: [], items: new Map(), quantity: 0, dealt: 0, taken: 0, hits: 0 });
    messages.push(row);
    if (messages.length > limit) messages.shift();
  }
  row.count++;
  if (!kind) return;
  const last = row.entries.at(-1);
  if (last?.text === text) last.count++;
  else row.entries.push({ text, count: 1 });
  row.quantity += activity.quantity || 0;
  row.dealt += activity.dealt || 0;
  row.taken += activity.taken || 0;
  row.hits += activity.hits || 0;
  if (activity.name) row.items.set(activity.name, (row.items.get(activity.name) || 0) + activity.quantity);
}

export function activityCaption(row) {
  const parts = [];
  if (row.kind === 'damage') {
    if (row.dealt) parts.push(`${formatNumber(row.dealt)} dealt`);
    if (row.taken) parts.push(`${formatNumber(row.taken)} taken`);
    return `Damage · ${parts.join(' · ')} · ${formatNumber(row.hits)} hit${row.hits === 1 ? '' : 's'}`;
  }
  if (row.kind === 'loot') return `Loot · ${formatNumber(row.quantity)} item${row.quantity === 1 ? '' : 's'}`;
  for (const [name, amount] of row.items) parts.push(`${formatNumber(amount)} × ${name}`);
  return parts.length <= 2 ? parts.join(' · ') : `Gathered · ${formatNumber(row.quantity)} items`;
}

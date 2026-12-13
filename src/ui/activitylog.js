import { formatNumber } from '../core/utils.js';
import { ABILITIES } from '../data/abilities.js';

const GROUP_MS = 4500;
const GROUP_LINES = 60;
// A fight's skills and kills come a few seconds apart, so their rows stay open
// longer before a new one starts.
const KIND_MS = { skill: 15000, kill: 15000 };
// How far back a line looks for an open row of its kind: a kill or a loot line
// arriving between two skill lines no longer splits the skills in two.
const LOOK_BACK = 4;

let skillNames = null;
/** The names of the class skills, longest first ("Steady Aim" before "Steady"). */
function abilityNames() {
  skillNames ||= [...new Set(ABILITIES.map((a) => a.name).filter(Boolean))].sort((a, b) => b.length - a.length);
  return skillNames;
}

/**
 * Lines that carry no activity of their own but belong in one of the log's
 * grouped rows (the owner found the log cluttered: a fight sent a "readied"
 * line, an "Ability:" line and the skill's own line for every skill used, a
 * line for every kill, and a "Fine Longbow!" line for each copy the loot line
 * already lists; a gatherer's perks interrupted the gathering row). Returns
 * an activity for them, or null for lines that keep a line of their own
 * (rare drops, level-ups, quests, warnings...). `follow`: join a row of that
 * kind only if one is open; otherwise the line stands alone.
 */
export function lineActivity(text, cls) {
  if (typeof text !== 'string') return null;
  let m;
  if ((m = /^Ability: (.+)!$/.exec(text))) return { kind: 'skill', name: m[1] };
  if ((m = /^(.+) readied — your next hit unleashes it\.$/.exec(text))) return { kind: 'skill', name: m[1], quiet: true };
  if (text.startsWith('You brace for impact')) return { kind: 'skill', name: 'Brace' };
  if (text.startsWith('Faith Burst!')) return { kind: 'skill', name: 'Faith Burst' };
  if (cls === 'system' || cls === 'combat') {
    for (const name of abilityNames()) if (text.startsWith(`${name}!`)) return { kind: 'skill', name };
  }
  if (cls === 'combat' && (m = /^You have defeated the (.+)\.$/.exec(text))) return { kind: 'kill', name: m[1] };
  if ((m = /^Kill streak ([\d,]+)!/.exec(text))) return { kind: 'kill', streak: Number(m[1].replace(/,/g, '')), follow: true };
  if (/^qual-(fine|superior|epic)$/.test(cls || '')) return { kind: 'loot', follow: true };
  if (text.startsWith('Skill unlock: ') || /^The whole (tree comes down|seam breaks free)/.test(text)) return { kind: 'gather', follow: true };
  return null;
}

/** Keep the ordered original messages for an expandable activity row. Returns
 *  the row the line went into (an earlier one when it joined an open group). */
export function recordActivity(messages, text, cls, seq, at, activity, limit) {
  activity ||= lineActivity(text, cls);
  const tail = messages.at(-1);
  const kind = activity?.kind;
  if (!kind && tail && !tail.kind && tail.text === text && tail.cls === cls) { tail.count++; return tail; }
  let row = null;
  if (kind) {
    // The newest open row of this kind, a few rows back at most.
    const window = KIND_MS[kind] || GROUP_MS;
    for (let i = messages.length - 1; i >= Math.max(0, messages.length - LOOK_BACK); i--) {
      const r = messages[i];
      if (r.kind === kind && at - r.at < window && r.entries.length < GROUP_LINES) { row = r; break; }
    }
    // A line that only follows a group stands alone when none is open.
    if (!row && activity.follow) return recordActivity(messages, text, cls, seq, at, { kind: null }, limit);
  }
  if (!row) {
    row = { text, cls, seq, at, count: 0, kind };
    if (kind) Object.assign(row, { entries: [], items: new Map(), quantity: 0, dealt: 0, taken: 0, hits: 0, streak: 0 });
    messages.push(row);
    if (messages.length > limit) messages.shift();
  }
  row.count++;
  if (!kind) return row;
  row.at = at;   // an open group stays open while lines keep coming
  // A skill used once can send two lines at the same moment ("Battle Focus!
  // ..." and "Ability: Battle Focus!"): the second counts as the same use.
  const quiet = activity.quiet || (kind === 'skill' && activity.name && row.lastName === activity.name && at - row.lastAt < 250);
  if (activity.name && !activity.quiet) { row.lastName = activity.name; row.lastAt = at; }
  if (!quiet) {
    const last = row.entries.at(-1);
    if (last?.text === text) last.count++;
    else row.entries.push({ text, cls, count: 1 });
  }
  row.quantity += activity.quantity || 0;
  // A whole gem seam may award several different items in a single message.
  if (activity.gains) for (const [name, qty] of activity.gains) {
    row.items.set(name, (row.items.get(name) || 0) + qty);
    row.quantity += qty;
  }
  row.dealt += activity.dealt || 0;
  row.taken += activity.taken || 0;
  row.hits += activity.hits || 0;
  if (activity.streak) row.streak = Math.max(row.streak, activity.streak);
  if (activity.name && !quiet) row.items.set(activity.name, (row.items.get(activity.name) || 0) + (activity.quantity || 1));
  return row;
}

/** The most used names in a row, "Focused Draw ×5 · Deadeye", and how many more. */
function topNames(items, n = 2) {
  const list = [...items].sort((a, b) => b[1] - a[1]);
  const shown = list.slice(0, n).map(([name, k]) => (k > 1 ? `${name} ×${formatNumber(k)}` : name));
  if (list.length > n) shown.push(`+${list.length - n} more`);
  return shown.join(' · ');
}

export function activityCaption(row) {
  const parts = [];
  if (row.kind === 'damage') {
    if (row.dealt) parts.push(`${formatNumber(row.dealt)} dealt`);
    if (row.taken) parts.push(`${formatNumber(row.taken)} taken`);
    return `Damage · ${parts.join(' · ')} · ${formatNumber(row.hits)} hit${row.hits === 1 ? '' : 's'}`;
  }
  if (row.kind === 'skill') return `Skills · ${topNames(row.items) || 'used'}`;
  if (row.kind === 'kill') {
    let kills = 0;
    for (const k of row.items.values()) kills += k;
    return `Defeated · ${formatNumber(kills)} monster${kills === 1 ? '' : 's'}${row.streak ? ` · streak ${formatNumber(row.streak)}` : ''}`;
  }
  if (row.kind === 'loot') return `Loot · ${formatNumber(row.quantity)} item${row.quantity === 1 ? '' : 's'}`;
  for (const [name, amount] of row.items) parts.push(`${formatNumber(amount)} × ${name}`);
  if (!parts.length) return row.entries[0]?.text || row.text;
  return parts.length <= 2 ? parts.join(' · ') : `Gathered · ${formatNumber(row.quantity)} items`;
}

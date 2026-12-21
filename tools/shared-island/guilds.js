// The hub wraps each command and reward in a synchronous storage transaction.
// The guild uses a separate membership id so players on different islands can
// recognise their guildmates without linking their island or account ids.
const CAPACITY = 24;
const RANKS = [
  [0, 'Bronze'], [5, 'Jade'], [15, 'Dragon'], [35, 'Aurora'], [70, 'Celestial'], [120, 'Eternal'],
];
const row = id => 'guild:row:' + id;
const seat = account => 'guild:member:' + account;
const invitation = code => 'guild:invite:' + code;
const title = name => 'guild:name:' + name.toLowerCase();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function issueCode(db, key) {
  for (let i = 0; i < 8; i++) {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(10)), n => alphabet[n % 32]).join('');
    if (db.get(invitation(code))) continue;
    db.put(invitation(code), key);
    return code;
  }
  throw new Error('Could not create an invite. Please try again.');
}

export function guildKey(db, me) {
  return me?.account ? db.get(seat(me.account)) || null : null;
}

function membership(db, me) {
  const key = guildKey(db, me);
  const guild = key && db.get(row(key));
  const member = guild?.members.find(m => m.account === me.account);
  return member ? { key, guild, member } : null;
}

function rank(points) {
  const next = RANKS.findIndex(([start]) => start > points);
  const [start, name] = RANKS[next < 0 ? RANKS.length - 1 : next - 1];
  return { name, start, next: RANKS[next]?.[0] ?? null, nextName: RANKS[next]?.[1] ?? null };
}

export function guildView(db, me) {
  const current = membership(db, me);
  if (!current) return null;
  const { guild, member } = current;
  const { name, points, leader } = guild;
  const members = guild.members.map(({ id, name, cls, wins }) => ({
    id, name, cls, wins, leader: id === leader, self: id === member.id,
  })).sort((a, b) => Number(b.leader) - Number(a.leader) || b.wins - a.wins);
  return { name, points, rank: rank(points), capacity: CAPACITY, members,
    ...(member.id === leader ? { code: guild.code } : {}) };
}

function enrol(db, me, msg) {
  if (guildKey(db, me)) throw new Error('Leave your current guild first.');
  if (msg.consent !== true) throw new Error('Agree to share your guild nickname and class first.');
  const member = { id: crypto.randomUUID(), account: me.account, name: me.name, cls: me.cls, wins: 0 };
  const creating = msg.op === 'guild.create';
  let key, guild;
  if (creating) {
    const name = typeof msg.name === 'string' ? msg.name.trim().replace(/ +/g, ' ') : '';
    if (!/^[A-Za-z][A-Za-z0-9 ]{2,23}$/.test(name)) throw new Error('Use 3–24 letters, numbers or spaces. Start with a letter.');
    if (db.get(title(name))) throw new Error('That guild name is taken.');
    key = crypto.randomUUID();
    guild = { name, leader: member.id, members: [], points: 0, code: issueCode(db, key) };
    db.put(title(name), key);
  } else {
    const code = typeof msg.code === 'string' ? msg.code.trim().toUpperCase().replace(/[- ]/g, '') : '';
    key = /^[A-Z2-9]{10}$/.test(code) && db.get(invitation(code));
    guild = key && db.get(row(key));
    if (!guild || guild.code !== code) throw new Error('Ask the guild leader for a current invite code.');
    if (guild.members.length >= CAPACITY) throw new Error('This guild is full.');
    if (guild.members.some(m => m.name.toLowerCase() === member.name.toLowerCase())) {
      throw new Error('This guild already has that nickname. Rejoin the island with another name.');
    }
  }
  guild.members.push(member);
  db.put(row(key), guild);
  db.put(seat(me.account), key);
  return creating ? 'Founded ' + guild.name + '.' : 'Welcome to ' + guild.name + '!';
}

function rotate(db, key, guild) {
  const old = guild.code;
  guild.code = issueCode(db, key);
  db.delete(invitation(old));
}

export function guildCommand(db, me, msg) {
  if (!me?.account) throw new Error('Rejoin the island to use guilds.');
  if (msg.op === 'guild.create' || msg.op === 'guild.join') return enrol(db, me, msg);
  const current = membership(db, me);
  // Protect against an old confirmation reaching a different membership.
  if (!current || current.member.id !== msg.self) throw new Error('Reopen your guild to see the latest roster.');
  const { key, guild, member } = current;
  const lead = guild.leader === member.id;
  if (msg.op === 'guild.leave') {
    if (lead && guild.members.length > 1) throw new Error('Choose another leader before leaving.');
    db.delete(seat(me.account));
    if (lead) {
      db.delete(invitation(guild.code));
      db.delete(title(guild.name));
      db.delete(row(key));
      return 'Guild disbanded.';
    }
    guild.members = guild.members.filter(m => m.id !== member.id);
    db.put(row(key), guild);
    return 'Left ' + guild.name + '.';
  }
  if (!lead) throw new Error('Only the guild leader can do that.');
  let result;
  if (msg.op === 'guild.rotate') {
    result = 'The previous invite code has expired.';
  } else {
    const target = guild.members.find(m => m.id === msg.target && m.id !== member.id);
    if (!target) throw new Error('Select a current guild member.');
    if (msg.op === 'guild.transfer') {
      guild.leader = target.id;
      result = target.name + ' now leads the guild.';
    } else if (msg.op === 'guild.kick') {
      guild.members = guild.members.filter(m => m.id !== target.id);
      db.delete(seat(target.account));
      result = target.name + ' removed. The invite code has changed.';
    } else throw new Error('Unknown guild action.');
  }
  // Neither an outgoing leader nor a removed member keeps a usable invite.
  rotate(db, key, guild);
  db.put(row(key), guild);
  return result;
}

// Called only from the hub's victory settlement. Leaving never reduces the
// points already earned by the group. The roster tracks current membership.
export function guildWin(db, me) {
  const current = membership(db, me);
  if (!current) return null;
  const { key, guild, member } = current;
  member.wins++;
  guild.points++;
  db.put(row(key), guild);
  return key;
}

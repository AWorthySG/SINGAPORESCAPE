// Invitations and revisions are transient. Only a fully agreed exchange
// touches balances. Call synchronously inside the hall's transactionSync
// so the two inventory writes (including both receipts) commit together.
import { RELICS, LOOT, LOOT_KEYS, RELIC_COST, emptyOffer, hasOffer } from '../../src/arena/islandLoot.js';

const MAX = 999999999;
const LOOT_BY_BOSS = { merlion: 'orchid', night_safari_tiger: 'fang', mangrove_hydra: 'scale' };
const key = user => 'vault:' + user.account;
const check = (ok, reason) => { if (!ok) throw new Error(reason); };
const same = (p, me) => p.account === me.account && p.channel === me.channel && p.id === me.id;
const identity = ({ id, account, channel, name }) => ({ id, account, channel, name });
const ids = t => t.players.map(p => p.id);

function readOffer(raw, inventory) {
  check(raw && typeof raw === 'object' && !Array.isArray(raw) &&
    Object.keys(raw).every(k => LOOT_KEYS.includes(k)), 'Choose items from your raid vault.');
  const offer = emptyOffer();
  for (const item of LOOT_KEYS) {
    const qty = Object.hasOwn(raw, item) ? raw[item] : 0;
    check(Number.isSafeInteger(qty) && qty >= 0 && qty <= inventory.items[item], 'Check your quantities and try again.');
    offer[item] = qty;
  }
  return offer;
}

export class Trades {
  constructor(db) {
    this.db = db;
    this.active = new Map();
  }

  inventory(me) {
    let vault = this.db.get(key(me));
    if (!vault) {
      // Exactly one welcome relic per account, shared across all islands.
      const perk = RELICS[crypto.getRandomValues(new Uint8Array(1))[0] % RELICS.length];
      vault = { items: emptyOffer(), perk, history: [], rev: 0 };
      vault.items[perk] = 1;
      this.db.put(key(me), vault);
    }
    return vault;
  }

  save(me, vault) {
    for (const item of LOOT_KEYS) {
      check(Number.isSafeInteger(vault.items[item]) && vault.items[item] >= 0 && vault.items[item] <= MAX, 'Vault limit reached.');
    }
    if (!vault.items[vault.perk]) vault.perk = '';
    vault.rev++;
    this.db.put(key(me), vault);
  }

  perk(me) { return this.inventory(me).perk; }

  reward(me, bossId) {
    check(Object.hasOwn(LOOT_BY_BOSS, bossId), 'Unknown boss.');
    const item = LOOT_BY_BOSS[bossId];
    const vault = this.inventory(me);
    vault.items[item]++;
    vault.items.token += 2;
    this.save(me, vault);
    return LOOT[item].name + ' + 2 raid tokens';
  }

  busy(me) { return this.active.has(me.account); }

  view(me) {
    const t = this.active.get(me.account);
    const inventory = this.inventory(me);
    const i = t ? t.players.findIndex(p => same(p, me)) : -1;
    if (i < 0) return { trade: null, inventory };
    const { id, rev, status, expires } = t;
    const peer = t.players[1 - i];
    const trade = { id, rev, status, expires, incoming: i === 1,
      peer: { id: peer.id, name: peer.name }, offer: t.offers[i], theirOffer: t.offers[1 - i],
      confirmed: t.confirmed[i], theyConfirmed: t.confirmed[1 - i] };
    return { trade, inventory };
  }

  close(t) {
    for (const player of t.players) this.active.delete(player.account);
    return ids(t);
  }

  drop(me) {
    const t = this.active.get(me.account);
    return t?.players.some(p => same(p, me)) ? this.close(t) : [];
  }

  expire(now) {
    const refresh = [];
    for (const t of this.active.values()) if (t.expires <= now) refresh.push(...this.close(t));
    return refresh;
  }

  command(me, msg, target, now) {
    const { op } = msg;
    if (op === 'trade.equip' || op === 'trade.buy') {
      check(!this.busy(me), 'Finish your trade first.');
      const vault = this.inventory(me);
      check(msg.rev === vault.rev, 'Your vault changed. Try again.');
      const item = msg.item;
      if (op === 'trade.buy') {
        check(RELICS.includes(item) && vault.items.token >= RELIC_COST, 'You need ' + RELIC_COST + ' raid tokens.');
        vault.items.token -= RELIC_COST;
        vault.items[item]++;
      } else {
        check(item === '' || (RELICS.includes(item) && vault.items[item]), 'Choose a relic you own.');
        vault.perk = item;
      }
      this.save(me, vault);
      return [me.id];
    }

    if (op === 'trade.invite') {
      check(target && target.account && me.account && target.id !== me.id && target.account !== me.account &&
        target.channel === me.channel, 'Select another player on this island.');
      check(!this.busy(me) && !this.busy(target), 'One of you is already trading.');
      const t = { id: crypto.randomUUID(), rev: 0, status: 'pending', expires: now + 30000,
        players: [identity(me), identity(target)], offers: [emptyOffer(), emptyOffer()], confirmed: [false, false] };
      for (const player of t.players) this.active.set(player.account, t);
      return ids(t);
    }

    const t = this.active.get(me.account);
    check(t && t.id === msg.id && now < t.expires, 'This trade has ended.');
    const i = t.players.findIndex(p => same(p, me));
    check(i !== -1 && msg.rev === t.rev, 'The offer changed. Review both sides again.');
    if (op === 'trade.cancel') return this.close(t);
    if (t.status === 'pending') {
      check(op === 'trade.accept' && i === 1, 'Wait for the other player to accept.');
      t.status = 'open';
    } else if (op === 'trade.offer') {
      t.offers[i] = readOffer(msg.items, this.inventory(me));
    } else if (op === 'trade.confirm') {
      check(t.offers.some(hasOffer), 'Add a relic or tokens first.');
      check(!t.confirmed[i], 'Waiting for the other player.');
      if (t.confirmed[1 - i]) {
        this.commit(t, now);
        return this.close(t);
      }
      t.confirmed[i] = true;
      return ids(t);
    } else throw new Error('Unknown trade action.');
    // Any new offer invalidates both signatures, even if one side reverts.
    t.confirmed = [false, false];
    t.rev++;
    t.expires = now + 90000;
    return ids(t);
  }

  commit(t, now) {
    const vaults = t.players.map(p => this.inventory(p));
    const offers = t.offers.map((offer, i) => readOffer(offer, vaults[i]));
    for (let i = 0; i < 2; ++i) {
      const vault = vaults[i];
      const sent = offers[i], received = offers[1 - i];
      for (const item of LOOT_KEYS) {
        vault.items[item] += received[item] - sent[item];
        check(vault.items[item] <= MAX, 'Vault limit reached.');
      }
      vault.history.unshift({ at: now, name: t.players[1 - i].name, sent, received });
      vault.history.length = Math.min(5, vault.history.length);
    }
    for (let i = 0; i < 2; ++i) this.save(t.players[i], vaults[i]);
  }
}

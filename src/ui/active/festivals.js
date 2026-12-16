import { SKILL_BY_ID } from '../../data/skills.js';

// Saved and shared by event key and leg index. Keep both stable when adding events.
const events = [
  { id: 'BDK', icon: '🎣', name: 'Bedok Reservoir Fishing Tournament',
    legs: ['fishing', 'sailing', 'photography'], title: 'Bedok Angler', prize: 'Silver Perch',
    field: 'Cast from the floating platform, race the boats and capture the finish.',
    rivals: [['Uncle Seng', 154], ['Nurul', 228]] },
  { id: 'HAW', icon: '🍜', name: 'Singapore Hawker Festival',
    legs: ['cooking', 'hawkering', 'kopi_brewing', 'kueh_making'], title: 'Hawker Hero', prize: 'Golden Ladle',
    field: 'Run a lunch stall and finish the meal with kopi and colourful kueh.',
    rivals: [['Auntie Bee', 231], ['Muthu', 326]] },
  { id: 'SGF', icon: '🌸', name: 'Singapore Garden Festival',
    legs: ['orchids', 'farming', 'beekeeping'], title: 'Garden Curator', prize: 'Crystal Orchid',
    field: 'Build a show garden with orchids, edible plants and room for pollinators.',
    rivals: [['Roslan', 164], ['Mei Lin', 233]] },
  { id: 'KTE', icon: '🪁', name: 'Marina Barrage Kite Festival',
    legs: ['wau', 'textile_arts', 'music'], title: 'Barrage Flyer', prize: 'Silk Swallow',
    field: 'Prepare a wau, print its cloth and play the music for the rooftop parade.',
    rivals: [['Devi', 158], ['Farid', 222]] },
  { id: 'UBN', icon: '⛵', name: 'Pulau Ubin Expedition',
    legs: ['sailing', 'diving', 'archaeology'], title: 'Ubin Explorer', prize: 'Granite Compass',
    field: 'Cross the strait and explore the island’s reefs and heritage.',
    rivals: [['Aziz', 173], ['Jo', 246]] },
  { id: 'FIX', icon: '🧰', name: 'HDB Void Deck Repair Café',
    legs: ['freeganism', 'tinkering', 'construction'], title: 'Neighbourhood Fixer', prize: 'Brass Cog',
    field: 'Salvage spare parts and put tired household goods back to work.',
    rivals: [['Uncle Mani', 139], ['Siew Lan', 211]] },
  { id: 'MID', icon: '🏮', name: 'Mid-Autumn Festival',
    legs: ['cooking', 'tea_blending', 'crafting', 'parenting'], title: 'Lantern Keeper', prize: 'Jade Moon',
    field: 'Share a supper, brew tea and bring your little one to the lantern walk.',
    rivals: [['Ah Boon', 223], ['Auntie May', 314]] },
  { id: 'BRD', icon: '🐦', name: 'Bird Singing Championship',
    legs: ['songbirds', 'music'], title: 'Dawn Conductor', prize: 'Golden Shama',
    field: 'Prepare your songbird and answer the chorus at the bird corner.',
    rivals: [['Kumar', 114], ['Uncle Tan', 159]] },
  { id: 'HME', icon: '🏡', name: 'Kampong Home Competition',
    legs: ['construction', 'pottery', 'textile_arts'], title: 'Kampong Designer', prize: 'Porcelain House',
    field: 'Prepare your open house with handmade furniture, pots and textiles.',
    rivals: [['Nadia', 159], ['Wei Ming', 239]] },
  { id: 'KID', icon: '🎈', name: 'Children’s Day Carnival',
    legs: ['parenting', 'photography', 'music'], title: 'Carnival Star', prize: 'Rainbow Pinwheel',
    field: 'Enjoy a family day with your A-Worthling, a photo booth and live music.',
    rivals: [['Kavya', 134], ['Hana', 209]] },
];

const esc = value => String(value).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const isMark = n => Number.isInteger(n) && n >= 0 && n <= 100;
const mark = n => isMark(n) ? n : null;
const aliasOK = n => Number.isInteger(n) && n > 0 && n <= 0xffffff;
const plain = value => value && typeof value === 'object' && !Array.isArray(value);
const label = skill => SKILL_BY_ID[skill]?.name || skill;
const icon = skill => SKILL_BY_ID[skill]?.icon || '★';

function bookForWrite(lp) {
  if (!plain(lp.festivals)) lp.festivals = {};
  if (!plain(lp.festivals.solo)) lp.festivals.solo = {};
  if (!aliasOK(lp.relayId)) lp.relayId = Math.floor(Math.random() * 0xffffff) + 1;
  return lp.festivals;
}

// Shared skills count in every relevant event. Relay scores are isolated to
// the event they were sent for and can never improve a personal record.
function standing(book, event) {
  const mine = event.legs.map(skill => mark(book?.solo?.[skill]));
  const friends = event.legs.map(skill => mark(book?.[event.id]?.[skill]));
  const done = mine.filter(isMark).length;
  const points = mine.reduce((sum, n) => sum + (n ?? 0), 0);
  const count = event.legs.length;
  const title = done === count;
  const cup = title && points > event.rivals[1][1];

  // At most four legs. Try every *mixed* team so an improved personal
  // record never bumps a friend's last contribution off a completed relay.
  let relay = null;
  if (done && friends.some(isMark)) {
    for (let mask = 1; mask < (1 << count) - 1; mask++) {
      let total = 0;
      for (let i = 0; i < count; i++) {
        const score = (mask & (1 << i)) ? friends[i] : mine[i];
        if (score == null) { total = -1; break; }
        total += score;
      }
      if (total >= 0 && (!relay || total > relay.points)) relay = { points: total, mask };
    }
  }
  return { mine, friends, done, points, title, cup, relay };
}

// Awarded on a real completed challenge only. No work in the world update loop.
export function awardFestival(game, skill, score) {
  const matched = events.filter(event => event.legs.includes(skill));
  if (!matched.length || !game.lifePlay || !Number.isFinite(score) || score < 0 || score > 100) return '';
  const book = bookForWrite(game.lifePlay);
  const best = Math.round(score);
  if ((mark(book.solo[skill]) ?? -1) >= best) return '';
  const before = matched.map(event => standing(book, event));
  book.solo[skill] = best;
  const prizes = [];
  matched.forEach((event, i) => {
    const next = standing(book, event);
    if (next.title && !before[i].title) prizes.push(event.title);
    if (next.cup && !before[i].cup) prizes.push(event.prize + ' trophy');
    if (next.relay && !before[i].relay) prizes.push(event.prize + ' pennant');
  });
  return prizes.length ? 'Festival honours earned! ' + prizes.join(' · ')
    : `Festival best · ${label(skill)} ${best}/100 in ${matched.length === 1 ? matched[0].name : matched.length + ' events'}.`;
}

// Transcription check only, never authentication. This is a friendly, offline
// exchange for cosmetic pennants. Codes contain no names, accounts or saves.
function checkDigits(payload) {
  let value = 1;
  for (let i = 0; i < payload.length; i++) value = (value * 31 + payload.charCodeAt(i)) % 997;
  return String(value).padStart(3, '0');
}

function encode(event, i, score, alias) {
  const payload = `SG1-${event.id}-${i + 1}-${score}-${alias.toString(16).padStart(6, '0').toUpperCase()}`;
  return payload + '-' + checkDigits(payload);
}

function accept(lp, event, input) {
  if (typeof input !== 'string' || input.length > 40) return 'Paste just one relay code.';
  const code = input.trim().toUpperCase();
  const match = /^SG1-([A-Z]{3})-([1-4])-(100|[1-9]?\d)-([0-9A-F]{6})-(\d{3})$/.exec(code);
  if (!match || checkDigits(code.slice(0, -4)) !== match[5]) return 'Check the code and paste it again.';
  if (match[1] !== event.id) return 'This code belongs to another festival.';
  const skill = event.legs[Number(match[2]) - 1];
  const score = Number(match[3]), alias = parseInt(match[4], 16);
  if (!skill || !isMark(score) || !aliasOK(alias)) return 'This leg is invalid.';
  if (lp.relayId === alias) return 'That is your own result. Ask a friend for another leg.';
  if ((mark(lp.festivals?.[event.id]?.[skill]) ?? -1) >= score) return 'An equal or better friend score is already saved.';
  const book = bookForWrite(lp);
  if (!plain(book[event.id])) book[event.id] = {};
  book[event.id][skill] = score;
  return '';
}

// Render one scorecard at a time. Keep the choice through a round, but let
// the next visit to the game start with the current Singapore feature.
const selected = new WeakMap();
function featured() {
  return events[Math.floor((Date.now() + 8 * 3600000) / 86400000) % events.length];
}

function wallButton(lp, kind, prize) {
  const showing = lp.showcase === prize;
  return `<button type="button" class="lp-action" data-wall="${kind}" ${showing ? 'disabled' : ''}>${showing ? 'On wall' : 'Exhibit'} · ${esc(prize)}</button>`;
}

function relayPanel(lp, event, stats) {
  const share = event.legs.map((skill, i) => {
    if (stats.mine[i] == null || !aliasOK(lp.relayId)) return '';
    const code = encode(event, i, stats.mine[i], lp.relayId);
    return `<div class="lp-row">
      <label style="flex:1;min-width:0">${esc(label(skill))} · ${stats.mine[i]}
      <input type="text" readonly data-leg-code style="width:100%;box-sizing:border-box;font-size:16px" value="${code}"></label>
      <button class="lp-action" type="button" data-copy-leg aria-label="Copy ${esc(label(skill))} code">Copy</button>
    </div>`;
  }).join('');
  const friendMarks = event.legs.map((skill, i) => stats.friends[i] == null ? ''
    : `${esc(label(skill))} ${stats.friends[i]}`).filter(Boolean);
  const relay = stats.relay;
  return `<details data-relay>
    <summary style="cursor:pointer;padding:8px 0"><b>Friend relay</b> · ${relay ? 'Pennant won' : friendMarks.length + ' shared'} </summary>
    <div class="lp-muted">Swap codes for this event. Cover every leg with at least one of yours and one from a friend on different legs. Earn a ${esc(event.prize)} pennant. Relay scores only count here.</div>
    ${friendMarks.length ? '<p>Friend bests · ' + friendMarks.join(' · ') + '</p>' : ''}
    ${relay ? `<p><b>Team best · ${relay.points}/${event.legs.length * 100}</b><br>${event.legs.map((skill, i) =>
      (relay.mask & (1 << i) ? 'Friend' : 'You') + ' · ' + esc(label(skill))).join('<br>')}</p>` : ''}
    <div class="lp-row">
      <input type="text" placeholder="Paste a friend’s code" aria-label="Friend’s festival code" maxlength="40" spellcheck="false"
        autocomplete="off" data-friend-code style="min-width:0;flex:1;font-size:16px">
      <button class="lp-action" type="button" data-add-leg>Add leg</button>
    </div>
    <div data-code-message role="status"></div>
    <b>Your codes</b>
    <div class="lp-muted">Each code shares the event, leg, points and a random player number. No account details.</div>
    ${share || 'Play a leg first to earn a code.'}
  </details>`;
}

function eventCard(lp, event, stats) {
  const { done, points, title, cup, relay } = stats;
  const n = event.legs.length;
  const [leader, target] = event.rivals[1];
  const standings = event.rivals.map(([name, score]) => [esc(name) + ' (NPC)', score]);
  standings.push(['You', points]);
  standings.sort((a, b) => b[1] - a[1]);
  return `<section class="lp-card" data-selected-event="${event.id}">
    <b>${event.icon} ${esc(event.name)}</b>
    <div class="lp-muted">${esc(event.field)}</div>
    <div class="lp-row"><span class="lp-tag">${done}/${n} legs</span><b>${points}/${100 * n} points</b></div>
    <div class="lp-grid">${event.legs.map((skill, i) => {
      const played = stats.mine[i] != null;
      return `<button type="button" class="lp-action" data-fest-play="${skill}">${esc(icon(skill))} ${esc(label(skill))}
        <br><small>${played ? 'Replay · Best ' + stats.mine[i] + '/100' : 'Play leg'}</small></button>`;
    }).join('')}</div>
    <div>${standings.map(([name, score]) =>
      `<div class="lp-row"><span style="flex:1">${name}</span><b>${score}</b></div>`).join('')}</div>
    <div class="lp-muted">${title ? 'Title earned' : 'Finish all legs yourself for the title'} · ${esc(event.title)}.
    ${cup ? esc(event.prize) + ' trophy won!' : `Earn the title and beat ${esc(leader)} with ${target + 1}+ points for the ${esc(event.prize)} trophy.`}</div>
    ${title ? wallButton(lp, 'title', event.title) : ''}
    ${cup ? wallButton(lp, 'cup', event.prize + ' trophy') : ''}
    ${relay ? wallButton(lp, 'relay', event.prize + ' pennant') : ''}
    ${relayPanel(lp, event, stats)}
  </section>`;
}

export function festivalHTML(game) {
  const lp = game.lifePlay || {};
  const today = featured(), current = selected.get(game) || today;
  const schedule = [today, ...events.filter(event => event !== today)];
  const cards = schedule.map(event => standing(lp.festivals, event));
  const count = key => cards.filter(card => card[key]).length;
  return `<div data-festivals>
    <div class="lp-card">
      <b>Singapore festivals</b>
      <div class="lp-muted">Take a quiz for each skill in any order. Mixed, H2 Economics and GP Paper 2 rounds all count. Each personal best counts for every event with that skill. Only the daily feature changes.</div>
      <div class="lp-row"><span class="lp-tag">${count('title')} titles</span><span class="lp-tag">${count('cup')} trophies</span>
        <span class="lp-tag">${count('relay')} pennants</span></div>
      <label>Choose an event · ★ Featured today
        <select data-fest-select style="display:block;width:100%;max-width:100%;min-height:40px;font-size:16px">
          ${schedule.map((event, i) => `<option value="${event.id}"${current === event ? ' selected' : ''}>${i === 0 ? '★ ' : ''}${cards[i].cup ? '🏆 ' : ''}${cards[i].done}/${event.legs.length} · ${esc(event.name)}</option>`).join('')}
        </select>
      </label>
    </div>
    <div data-fest-card>${eventCard(lp, current, cards[schedule.indexOf(current)])}</div>
  </div>`;
}

export function bindFestivals(root, game, { play, refresh }) {
  const panel = root.querySelector('[data-festivals]');
  if (!panel) return;
  const select = panel.querySelector('[data-fest-select]');
  select.addEventListener('change', () => {
    const event = events.find(e => e.id === select.value);
    if (!event) return;
    selected.set(game, event);
    const lp = game.lifePlay;
    panel.querySelector('[data-fest-card]').innerHTML = eventCard(lp, event, standing(lp.festivals, event));
  });
  panel.addEventListener('click', async e => {
    const button = e.target.closest('button');
    if (!button || button.disabled) return;
    const event = events.find(item => item.id === panel.querySelector('[data-selected-event]')?.dataset.selectedEvent);
    if (!event) return;
    const lp = game.lifePlay;
    const data = button.dataset;
    if (event.legs.includes(data.festPlay)) {
      selected.set(game, event);
      play(data.festPlay);
      return;
    }
    if (data.wall) {
      const { title, cup, relay } = standing(lp.festivals, event);
      let prize = '';
      if (data.wall === 'title' && title) prize = event.title;
      if (data.wall === 'cup' && cup) prize = event.prize + ' trophy';
      if (data.wall === 'relay' && relay) prize = event.prize + ' pennant';
      if (!prize) return;
      lp.showcase = prize;
      selected.set(game, event);
      refresh();
      return;
    }
    const status = panel.querySelector('[data-code-message]');
    if (button.hasAttribute('data-copy-leg')) {
      const line = button.parentElement.querySelector('[data-leg-code]');
      try {
        await navigator.clipboard.writeText(line.value);
        status.textContent = 'Code copied. Send it to a friend playing this festival.';
      } catch {
        line.focus();
        line.select();
        status.textContent = 'Code selected. Use Copy to share it.';
      }
    } else if (button.hasAttribute('data-add-leg')) {
      const error = accept(lp, event, panel.querySelector('[data-friend-code]').value);
      if (error) { status.textContent = error; return; }
      selected.set(game, event);
      refresh();
      const relay = root.querySelector('[data-festivals] [data-relay]');
      if (relay) {
        relay.open = true;
        relay.querySelector('[data-code-message]').textContent = standing(lp.festivals, event).relay
          ? 'Leg saved. You can exhibit your pennant at home.' : 'Leg saved. Finish the remaining relay legs.';
      }
    }
  });
}

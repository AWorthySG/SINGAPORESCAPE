import { MRT_FARE } from '../data/transport.js';
import { readNeighbourhoods } from '../data/townProjects.js';
import { playIconHTML } from '../render/icons.js';

const stories = [
  {
    title: 'One more chorus', art: 'skill-music', tone: 'mango',
    scene: 'A busker outside the gantry taps a syncopated beat on an old biscuit tin. “You know this tune, right? Help me finish it!”',
    choices: [
      ['Clap along with the chorus', 'His daughter grins and gives you the extra breakfast she packed. You receive kaya toast.', 'kaya_toast', 1],
      ['Keep time on the tin', 'A little crowd joins in. The busker splits his tips with you. You receive 8 coins.', 'coins', 8],
    ],
  },
  {
    title: 'Auntie’s Sunday visit', art: 'ui-compass', tone: 'leaf',
    scene: 'Auntie Siew has a bag of oranges and a creased map. Her grandson is waiting at the exit by the lift.',
    choices: [
      ['Walk her to the lift', 'Her grandson is waving at the top. Auntie gives you two portions of tea leaves for the ride home.', 'tea_leaves', 2],
      ['Mark the step-free route', 'She traces your line with a finger. “Now I can come every Sunday.” She gives you 10 coins.', 'coins', 10],
    ],
  },
  {
    title: 'A bag on the last seat', art: 'item-jade_delivery_bag', tone: 'blue',
    scene: 'Everyone has alighted. A green sling bag is still on the seat and a phone is ringing inside it.',
    choices: [
      ['Alert the station staff', 'The owner comes running back with a fishing rod in hand. He offers two live prawn baits as thanks.', 'prawn_bait', 2],
      ['Use the passenger intercom', 'The captain gets the bag back to its owner on the next platform. You receive 12 coins.', 'coins', 12],
    ],
  },
  {
    title: 'The last connection', art: 'ui-mrt', tone: 'mango',
    scene: 'A signal fault has stopped the onward train. The staff wave you towards a rail replacement bus outside the station.',
    choices: [
      ['Take the replacement bus', 'The driver opens the doors. Your first fare covers the connecting ride.', 'bus'],
      ['Stay and help direct the queue', 'The final passenger boards safely. Station staff share a packet of nasi lemak with you.', 'nasi_lemak', 1],
    ],
  },
  {
    title: 'The travelling jeweller', art: 'item-sapphire_ring', tone: 'blue',
    scene: 'An old jeweller has returned from a craft fair with one piece left. Beneath the platform lights, a blue stone catches your eye.',
    choices: [
      ['Buy a Fine sapphire ring · 1,050 coins', 'She wraps the Fine sapphire ring in velvet and places it in your Bag.', 'sapphire_ring', 1, 1050],
      ['Help pack her display', 'She tells you which stones to look for in the hills and gives you 12 coins.', 'coins', 12],
    ],
  },
  {
    title: 'Platform zero', art: 'item-ghost_ash', tone: 'night',
    scene: 'The clock stops. In the dark carriage window a girl holds a ticket for a station that vanished years ago. Her reflection turns before you do.',
    choices: [
      ['Read the old station name aloud', 'For a moment the old platform lights up. The girl waves goodbye and leaves a trace of ghost ash.', 'ghost_ash', 1],
      ['Ring the station bell', 'At the third chime the reflection fades. You find 20 old coins by your shoes.', 'coins', 20],
    ],
  },
];

// Use the saved ride number and the island clock. No polling, background
// interactions or extra random rolls in the game simulation.
export function journeyStory(ride, hour) {
  if (!Number.isSafeInteger(ride) || ride < 1 || ride % 3 !== 1) return null;
  const index = (ride - 1) / 3;
  if ((hour >= 22 || hour < 2) && index % 2 === 0) return stories[5];
  return stories[index % 5];
}

function nextStop(g, station) {
  let closest, distance = Infinity;
  for (const stop of g.world.stations) {
    if (stop.access || stop.localLink || stop.id === station.id || g.world.zoneAt(stop.x, stop.y)?.wilderness) continue;
    const d = Math.hypot(stop.x - station.x, stop.y - station.y);
    if (d > 1 && d < distance) { closest = stop; distance = d; }
  }
  return closest;
}

const prefs = g => g.neighbourhoods ||= readNeighbourhoods(null);

function renderButton(parent, text, onClick, cls = '') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = cls;
  button.textContent = text;
  button.onclick = onClick;
  parent.appendChild(button);
  return button;
}

function scene(body, art, title, line, text, tone) {
  const box = document.createElement('div');
  box.className = 'mrt-story';
  box.dataset.tone = tone;
  box.innerHTML = '<header><span>' + playIconHTML(art, 84) +
    '</span><div><small></small><h3></h3></div></header><p></p><div class="ms-actions"></div>';
  box.querySelector('small').textContent = line;
  box.querySelector('h3').textContent = title;
  const narration = box.querySelector('p');
  narration.textContent = text;
  narration.setAttribute('role', 'status');
  body.appendChild(box);
  return { actions: box.querySelector('.ms-actions'), narration };
}

export function openMrtStories(ui) {
  const g = ui.game, s = prefs(g);
  ui.openModal('MyTransport', body => {
    const { actions } = scene(body, 'ui-mrt', 'Island rail', s.rides + ' personal rides',
      'A little story can appear on your first ride and every third ride after that. Choose a response or skip it. Watch for an extra platform between 10pm and 2am on the island clock.', 'leaf');
    renderButton(actions, 'Find a station · ' + MRT_FARE + ' coins per ride', () =>
      ui.openTransport(null, () => openMrtStories(ui)), 'ms-main');
    if (ui.openPassport) renderButton(actions, 'Island Passport · Stamps and mysteries', () => ui.openPassport());
    const change = renderButton(actions, '', () => {
      s.silent = !s.silent;
      g.saveSoon = true;
      refresh();
    });
    function refresh() {
      change.textContent = s.silent ? 'Journey stories off · Turn on' : 'Journey stories on · Silence';
      change.setAttribute('aria-pressed', String(!s.silent));
    }
    refresh();
    const stamps = document.createElement('div');
    stamps.className = 'ms-stamps';
    for (const story of stories) {
      const item = document.createElement('div');
      item.innerHTML = playIconHTML(story.art, 38);
      item.append(story.title);
      stamps.append(item);
    }
    actions.after(stamps);
  }, { back: () => ui.openPhone(), backLabel: 'Phone' });
}

export function installMrtStories(ui) {
  const g = ui.game;
  let transferring = false;
  g.bus.on('passenger-arrived', station => {
    if (transferring || g.backgroundProgress || g.pvpScene || g.arenaDuel || !g.player.alive) return;
    const s = prefs(g);
    s.rides++;
    g.saveSoon = true;
    const story = journeyStory(s.rides, g.gameHour());
    if (!story || s.silent || ui.modal || g.story?.scene || g.hasNpcAttacker() || g.autoBattle || g.autoGather || g.autoQuest) return;
    const stop = story.choices[0][2] === 'bus' && nextStop(g, station);
    let resolved = false;
    ui.openModal('Along the MRT', body => {
      const { actions, narration } = scene(body, story.art, story.title, station.name + ' · Ride ' + s.rides, story.scene, story.tone);
      for (const [label, outcome, item, qty, cost] of story.choices) {
        if (item === 'bus' && !stop) continue;
        const choice = item === 'bus' ? label + ' to ' + stop.name + ' · Free' : label;
        renderButton(actions, choice, () => {
          if (resolved || !actions.isConnected || !g.player.alive || g.pvpScene || g.arenaDuel) return;
          if (cost && g.inventory.count('coins') < cost) {
            narration.textContent = 'You need ' + cost.toLocaleString('en-SG') + ' coins in your Bag. Try another option or skip this stop.';
            return;
          }
          resolved = true;
          if (item === 'bus') {
            if (g.hasNpcAttacker() || Math.hypot(g.player.x - station.x, g.player.y - station.y) > 6) {
              resolved = false;
              narration.textContent = 'Return to the station and leave combat before changing lines.';
              return;
            }
            // Use the same map arrival rules. A transfer covers only that
            // fare. The connecting hop cannot trigger another story.
            transferring = true;
            let arrived = false;
            try {
              g.inventory.add('coins', MRT_FARE);
              arrived = g.mrtFromMap(stop.id);
            } finally {
              if (!arrived) g.inventory.remove('coins', MRT_FARE);
              transferring = false;
            }
            if (!arrived) { resolved = false; return; }
            g.msg(outcome, 'system');
          } else {
            if (cost) g.inventory.remove('coins', cost);
            g.inventory.add(item, qty, cost ? 'fine' : null);
            g.msg(outcome, 'system');
            narration.textContent = outcome;
            actions.replaceChildren();
            renderButton(actions, 'Continue', () => ui.closeModal(), 'ms-main').focus();
          }
          g.saveSoon = true;
        }, 'ms-main');
      }
      renderButton(actions, 'Skip this story', () => ui.closeModal());
      renderButton(actions, 'Silence future stories', () => {
        s.silent = true;
        g.saveSoon = true;
        g.msg('MRT stories off. Turn them on again in MyTransport.', 'system');
        ui.closeModal();
      }, 'ms-quiet');
    });
  });
}

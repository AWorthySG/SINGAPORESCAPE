import { enterPvpScene, leavePvpScene } from '../game/pvpScene.js';
import { createPartyView } from './islandParty.js';
import { createTradeView } from './islandTrades.js';
import { createGuildView } from './islandGuilds.js';
import { createRaidView } from './islandRaidView.js';
import { createCharacterTrade, renderCharacterReceipts } from './characterTrade.js';
import { tradeCheckpoint } from '../game/tradeCheckpoint.js';

const tabs = { party: createPartyView, trade: trading, guild: createGuildView };

function trading(parent, send, game) {
  let mode, current;
  return {
    update(data) {
      const next = data.trade?.kind === 'character' ? 'character' : data.trade ? 'raid' : 'idle';
      if (next !== mode) {
        current?.destroy();
        parent.replaceChildren();
        mode = next;
        if (mode === 'idle') {
          const help = document.createElement('section');
          help.className = 'ct-trade ct-intro';
          help.innerHTML = '<h3>Bag and bank</h3><p>Choose a nearby player in <b>People</b> and select <b>Trade items &amp; coins</b>. Offer up to 12 stacks and choose where to receive them.</p>';
          parent.append(help);
          renderCharacterReceipts(parent, game.tradeReceipts);
        }
        current = mode === 'character' ? createCharacterTrade(parent, send, game) : createTradeView(parent, send, game);
        parent.scrollTop = 0;
      }
      current.update(mode === 'character' ? data.trade : data);
    },
    destroy() { current?.destroy(); parent.replaceChildren(); },
  };
}

// Use the game's separate combat scene and a modal top layer. No world
// attack, gathering timer, key binding or local reward can run underneath.
function battleScene(ui, island, minimise) {
  const game = ui.game;
  const dialog = document.createElement('dialog');
  dialog.id = 'island-battle';
  dialog.setAttribute('aria-label', 'Shared boss battle');
  dialog.innerHTML = '<div class="is-battle-bar"><b>Party battle</b><span role="status"></span>' +
    '<button type="button" title="The battle will continue">Minimise</button></div><div class="is-board"></div>';
  document.body.append(dialog);
  const feedback = dialog.querySelector('span');
  let clear;
  const notice = text => {
    clearTimeout(clear);
    feedback.textContent = text;
    clear = setTimeout(() => { feedback.textContent = ''; }, 2200);
  };
  dialog.querySelector('button').onclick = minimise;
  if (ui.matchCameraButton) dialog.querySelector('button').before(ui.matchCameraButton());
  dialog.oncancel = event => { event.preventDefault(); minimise(); };
  dialog.showModal();
  const scene = enterPvpScene(game, { format: 'island-raid', map: island.social.raid.data.bossId });
  const view = createRaidView(dialog.querySelector('.is-board'), action => {
    const id = island.social.raid?.id;
    if (!id || !island.command({ op: 'raid.act', id, action })) notice('Reconnecting…');
  }, game);
  return {
    notice,
    update(frame) {
      ui.noteActivity?.();
      view.update(frame.data, island.id, frame.now);
    },
    destroy() {
      clearTimeout(clear);
      view.destroy();
      dialog.close();
      dialog.remove();
      if (game.pvpScene === scene) leavePvpScene(game);
      ui.onWorldReturn?.();
    },
  };
}

export function installIslandSocial(ui, island, { panel, toggle, open, close, notice }) {
  const game = ui.game;
  const people = panel.querySelector('.is-people');
  const other = panel.querySelector('.is-other');
  const buttons = [...panel.querySelectorAll('.is-tabs button')];
  let tab = 'people', view, battle, dismissed, incoming = '';
  const checkpoint = tradeCheckpoint(island, text => {
    if (!document.hidden && island.state === 'online') {
      suspend();
      open();
      show('trade');
    }
    alertPlayer(text);
  });
  function suspend() {
    view?.destroy();
    view = null;
  }
  function renderTab() {
    const packet = island.social[tab];
    if (panel.hidden || tab === 'people' || !packet) return;
    if (!view) {
      other.replaceChildren();
      view = tabs[tab](other, send, game);
    }
    view.update(packet.data, island.id);
  }
  function show(next) {
    if (island.state !== 'online') next = 'people';
    if (next !== tab) {
      suspend();
      tab = next;
      notice('');
      other.scrollTop = 0;
      people.scrollTop = 0;
    }
    people.hidden = tab !== 'people';
    other.hidden = !people.hidden;
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.tab === tab));
    if (!view && !other.hidden) other.textContent = 'Loading…';
    renderTab();
    badge();
  }
  function badge() {
    const offer = island.social.trade?.data.trade;
    const invite = island.social.party?.data.invite;
    const active = island.social.party?.data.party?.active;
    const requests = { party: !!invite || !!active, trade: offer?.status === 'pending' && offer.incoming };
    for (const button of buttons) button.classList.toggle('is-attention', !!requests[button.dataset.tab]);
    toggle.classList.toggle('is-attention', requests.party || !!requests.trade);
    incoming = requests.trade ? 'trade' : requests.party ? 'party' : '';
  }
  function alertPlayer(text) {
    game.msg(text, 'system');
    if (!panel.hidden) notice(text);
  }
  function endBattle() {
    const old = battle;
    battle = null;
    old?.destroy();
  }
  function minimise() {
    dismissed = island.social.raid?.id;
    endBattle();
    open();
    show('party');
    notice('The battle is still live. Return to keep fighting.');
  }
  function fight(frame) {
    if (frame.id === dismissed) return;
    if (!battle) {
      if (game.pvpScene || game.photoMode || ui.modal || document.hidden || document.querySelector('dialog[open]')) return;
      if (!panel.hidden) close(false);
      battle = battleScene(ui, island, minimise);
    }
    battle.update(frame);
  }
  function send(msg) {
    if (msg.op === 'party.resume') {
      dismissed = null;
      if (island.social.raid) fight(island.social.raid);
      return true;
    }
    const sent = island.command(msg);
    if (sent) checkpoint.sent(msg);
    if (!sent) notice('Waiting for the island connection.');
    return sent;
  }
  for (const button of buttons) button.onclick = () => show(button.dataset.tab);

  island.onPacket = (packet, old) => {
    const { type, data } = packet;
    checkpoint.receive(packet);
    if (type === 'exchange') return;
    if (type === 'reset') {
      endBattle();
      dismissed = null;
      show('people');
      return;
    }
    if (type === 'notice') {
      if (battle) battle.notice(packet.message);
      else alertPlayer(packet.message);
      return;
    }
    if (type === 'raid') return fight(packet);
    if (type === 'party') {
      if (data.invite && data.invite.id !== old?.data.invite?.id) {
        alertPlayer(data.invite.name + ' invited you to a party. Open Shared island → Party.');
      }
      if (!data.party?.active) {
        const returning = !!battle || !!dismissed;
        endBattle();
        dismissed = null;
        if (data.result && (returning || !old?.data.result)) {
          const text = (data.result.won ? 'Victory! ' : 'Battle over. ') + data.result.summary;
          if (returning && !document.hidden) { open(); show('party'); }
          alertPlayer(text);
        }
      }
    }
    if (type === 'trade') {
      const offer = data.trade;
      if (offer?.status === 'pending' && offer.incoming && old?.data.trade?.id !== offer.id) {
        alertPlayer(offer.peer.name + (offer.kind === 'character' ? ' offered a Bag and bank trade.' : ' offered a raid trade.') + ' Open Shared island → Trade.');
      }
      if (!offer && old?.data.trade?.kind === 'character') {
        if (old.data.trade.status !== 'settling') alertPlayer('Trade ended. Both players keep their items.');
      } else if (!offer && old?.data.trade) {
        const receipt = data.inventory.history[0];
        alertPlayer(receipt && receipt.at !== old.data.inventory.history[0]?.at ?
          'Trade complete. View your receipt in Trade.' : 'Trade ended. Both players keep their items.');
      }
    }
    if (tab === type) renderTab();
    badge();
  };
  return {
    show, suspend,
    reopen() { show(incoming || tab); },
    invite(kind, target, tradeKind) {
      if (send({ op: kind + '.invite', target, kind: tradeKind })) show(kind);
    },
  };
}

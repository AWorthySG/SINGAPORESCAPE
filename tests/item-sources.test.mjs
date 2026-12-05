import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../src/game/game.js';
import { xpForLevel } from '../src/data/xp.js';
import { handleItemSourceAction, itemPageHTML } from '../src/ui/skillguideui.js';

test('Kaolin source locates its real seam and starts a trip with the required mining gear', () => {
  const game = new Game({ layout: 'singapore' });
  game.skills.xp.mining = xpForLevel(50);
  game.inventory.add('coins', 1000);
  const status = [], maps = [];
  const modal = {};
  const ui = {
    game, modal, closeModal() { this.modal = null; },
    openWorldMap(target) { maps.push(target); },
  };
  const row = itemPageHTML(game, 'kaolin', {}, { sourcesOnly: true });
  assert.match(row, /data-go="kaolin_seam" data-gather-tool="pickaxe"/);
  assert.match(row, /data-map="kaolin_seam"/);

  const click = { go: 'kaolin_seam', gatherTool: 'pickaxe' };
  assert.ok(handleItemSourceAction(ui, click, { showStatus: (text) => status.push(text) }));
  assert.match(status[0], /pickaxe/);
  assert.equal(ui.modal, modal);
  assert.equal(game.player.action, null);
  handleItemSourceAction(ui, { map: 'kaolin_seam', label: 'Kaolin seam' });
  assert.equal(game.world.objectAt(maps[0].x, maps[0].y)?.objId, 'kaolin_seam');

  game.inventory.add('bronze_pickaxe', 1);
  assert.ok(handleItemSourceAction(ui, click));
  assert.equal(ui.modal, null);
  assert.equal(game.routeInfo()?.label, 'Kaolin seam');
});

test('item source rows link recipe stations and leave a failed drop route open', () => {
  const game = new Game();
  const row = itemPageHTML(game, 'bronze_bar', {}, { sourcesOnly: true });
  assert.match(row, /data-go="furnace"/);
  assert.match(row, /data-map="furnace"/);

  let closed = 0, message = '';
  const ui = {
    game: {
      player: { x: 0, y: 0 }, npcs: [{ npcId: 'rat', x: 4, y: 4 }],
      travelToTile() { return false; },
    },
    modal: {}, closeModal() { closed++; },
  };
  assert.ok(handleItemSourceAction(ui, { npc: 'rat' }, { showStatus: (text) => { message = text; } }));
  assert.equal(closed, 0);
  assert.match(message, /no route/i);
});

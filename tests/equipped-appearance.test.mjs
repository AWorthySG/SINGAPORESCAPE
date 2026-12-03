import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readAppearance, visibleAppearance } from '../src/game/appearance.js';
import { Equipment } from '../src/game/equipment.js';

test('the visible look follows actual armour and accessories as gear is swapped and removed', () => {
  const equipment = new Equipment();
  const game = { equipment };
  assert.equal(visibleAppearance(game), null);

  const set = { head: 'bronze_helm', cape: 'batik_cape', body: 'bronze_platebody', legs: 'bronze_platelegs',
    hands: 'bronze_gauntlets', feet: 'bronze_boots', shield: 'bronze_kiteshield', amulet: 'gold_amulet', ring: 'gold_ring' };
  for (const [slot, id] of Object.entries(set)) equipment.set(slot, id);
  for (const [slot, id] of Object.entries(set)) assert.equal(visibleAppearance(game)[slot], id);

  equipment.set('body', 'aworthy_platebody');
  equipment.set('feet', 'aworthy_boots');
  equipment.clearSlot('head');
  const look = visibleAppearance(game);
  assert.equal(look.body, 'aworthy_platebody');
  assert.equal(look.feet, 'aworthy_boots');
  assert.equal(look.crest, true);
  assert.equal(look.head, null);

  equipment.clearSlot('body');
  assert.equal(visibleAppearance(game).crest, undefined);
  for (const slot of Object.keys(set)) equipment.clearSlot(slot);
  assert.equal(visibleAppearance(game), null);
});

test('shields and tomes are held, quivers are worn, and second weapons use their own renderer', () => {
  const equipment = new Equipment();
  const game = { equipment };
  equipment.set('shield', 'aworthy_tome');
  assert.equal(visibleAppearance(game).shield, 'aworthy_tome');
  assert.equal(visibleAppearance(game).quiver, null);
  equipment.set('shield', 'aworthy_quiver');
  assert.equal(visibleAppearance(game).quiver, 'aworthy_quiver');
  assert.equal(visibleAppearance(game).shield, null);
  equipment.set('shield', 'bronze_dagger');
  equipment.set('weapon', 'bronze_dagger');
  assert.equal(visibleAppearance(game), null);
});

test('wardrobe selections and saved dyes override the equipped look only where selected', () => {
  const equipment = new Equipment();
  equipment.set('head', 'aworthy_full_helm');
  equipment.set('cape', 'aworthy_cape');
  equipment.set('body', 'aworthy_platebody');
  const game = { equipment, appearance: readAppearance({ head: 'bronze_helm', cape: 'equipped', weapon: 'bronze_dagger', dye: 'pandan' }) };
  const look = visibleAppearance(game);
  assert.equal(look.head, 'bronze_helm');
  assert.equal(look.cape, 'aworthy_cape');
  assert.equal(look.body, 'aworthy_platebody');
  assert.equal(look.dye.id, 'pandan');
  assert.equal(look.weapon, undefined);

  game.appearance = readAppearance({ head: 'class', cape: 'class', weapon: 'class' });
  assert.deepEqual(game.appearance, { head: 'class', cape: 'class' });
  assert.equal(visibleAppearance(game).head, null);
  assert.equal(visibleAppearance(game).cape, null);
  assert.equal(visibleAppearance(game).crest, true);
});

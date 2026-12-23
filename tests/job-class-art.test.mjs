// The job classes' painted art (December 2026): every file sits
// at the stand-in's old path with the stand-in's size, so nothing else needed
// rewiring. Heroes at 256 high, front and back bodies on one 236-high canvas,
// the fallback rig on the portrait's canvas, weapons and gear at 160, ability
// and spell icons at 128, and thirteen metals of each weapon that really differ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';

const ROOT = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, ROOT));
// Canvas size from a .webp header (VP8X, lossy VP8 or lossless VP8L), as in render.test.mjs.
function webpSize(buf) {
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  const b = buf.readUInt32LE(21);
  return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)];
}
const size = (path) => webpSize(read(path));

const CLASSES = {
  social_influencer: { weapon: 'selfie_stick', abilities: ['ring_light_flash', 'going_viral', 'sponsored_content', 'like_comment_subscribe'] },
  financial_advisor: { weapon: 'calculator', abilities: ['dollar_cost_averaging', 'compound_interest', 'diversify', 'past_performance'],
    spells: ['coldcall', 'chart', 'fineprint', 'dividend'] },
  property_agent: { weapon: 'open_house_sign', abilities: ['rare_unit', 'many_interested_parties', 'viewing_by_appointment', 'close_the_deal'] },
  middle_manager: { weapon: 'laser_pointer', abilities: ['low_hanging_fruit', 'synergy', 'out_of_office', 'reply_all'],
    spells: ['quicksync', 'lastemail', 'circleback', 'offline'] },
  startup_founder: { weapon: 'laptop', abilities: ['disrupt', 'hockey_stick_growth', 'pivot', 'series_a'] },
  personal_trainer: { weapon: 'kettlebell', abilities: ['one_more_rep', 'feel_the_burn', 'protein_shake', 'never_skip_leg_day'] },
  grab_driver: { weapon: 'phv_key', abilities: ['phv_pickup', 'phv_dropoff', 'phv_slip_road', 'phv_on_duty'] },
};
const METALS = ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal'];
const ICONS = readdirSync(new URL('assets/icons/', ROOT));

test('each job class hero: a 256-high portrait, its rig on the same canvas, and matching front and back bodies', () => {
  for (const id of Object.keys(CLASSES)) {
    const portrait = size(`assets/creatures/hero/${id}.webp`);
    assert.equal(portrait[1], 256, id);
    for (const part of ['body', 'head', 'near', 'far', 'left', 'right']) {
      assert.deepEqual(size(`assets/creatures/hero/rig/${id}-${part}.webp`), portrait, `${id} ${part}`);
    }
    const front = size(`assets/creatures/hero/mascot/${id}.webp`), back = size(`assets/creatures/hero/mascot/${id}-back.webp`);
    assert.equal(front[1], 236, id);
    assert.deepEqual(back, front, `${id}: the back turns on the front's outline`);
  }
});

test('each job class weapon comes in thirteen distinct metals, A-Worthy and seven signatures, all 160 px', () => {
  for (const [id, { weapon }] of Object.entries(CLASSES)) {
    const metals = METALS.map((m) => `item-${m}_${weapon}.webp`);
    const sigs = ICONS.filter((f) => f.startsWith('item-sig_') && f.endsWith(`_${id}.webp`));
    assert.equal(sigs.length, 7, id);
    for (const f of [...metals, `item-aworthy_${weapon}.webp`, ...sigs]) assert.deepEqual(size(`assets/icons/${f}`), [160, 160], f);
    const looks = new Set(metals.map((f) => createHash('sha1').update(read(`assets/icons/${f}`)).digest('hex')));
    assert.equal(looks.size, METALS.length, `${weapon}: every metal is its own recolour`);
  }
});

test('each job class has its gear at 160 px and its ability and spell icons at 128 px', () => {
  for (const [id, { abilities, spells = [] }] of Object.entries(CLASSES)) {
    assert.deepEqual(size(`assets/icons/item-class_gear_${id}.webp`), [160, 160], id);
    assert.deepEqual(size(`assets/icons/item-gilded_class_gear_${id}.webp`), [160, 160], id);
    for (const a of abilities) assert.deepEqual(size(`assets/icons/ability-${a}.webp`), [128, 128], a);
    for (const s of spells) assert.deepEqual(size(`assets/icons/spell-${s}_strike.webp`), [128, 128], s);
  }
});

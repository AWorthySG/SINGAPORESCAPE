// Drawing the pet that follows you (game/pets.js): a life-skill pet's own
// painted picture (assets/creatures/pets/<petId>.webp), or a boss pet's boss art
// at about 45% size, gliding after you and hopping gently as it goes. Until a
// picture loads (and headless) it falls back to its creature, like every monster
// does. Cheap: one image or sticker draw a frame.

import { COATS, stage } from '../game/personal.js';
import { TILE } from '../config.js';
import { getNpc } from '../data/npcs.js';
import { PET_BY_ID, LEGACY_GARDEN_PET } from '../game/pets.js';
import { drawCreature, drawShadow, tintedArt } from './sprites.js';
import { skillArtAlias, skillArtTint } from './icons.js';
import { motionOK } from './juice.js';
import { liftPx } from '../game/relief.js';
import { ISLAND_TRADES } from '../data/islandTrades.js';

export const PET_SCALE = 0.45;
const PET_ART_PX = 28;   // a pet picture's box on the map (its 256px canvas, shrunk)

// Taugeh keeps its original green tint even though both scarecrows now share one skill.
export const petArtAlias = {
  pet_kopi_chick: 'pet_cooking', pet_kaya_otter: 'pet_fishing',
  ...Object.fromEntries(Object.entries(skillArtAlias).map(([skill, donor]) => [`pet_${skill}`, `pet_${donor}`])),
  [LEGACY_GARDEN_PET.id]: 'pet_farming',
  pet_freeganism: 'pet_hawkering', // Kawan and Gagak are both house crows.
  pet_parenting: 'pet_agility', // Pipi and Zippy are slow lorises.
};
export const petArtTint = (id) => {
  if (id === LEGACY_GARDEN_PET.id) return 'hue-rotate(28deg) saturate(1.32)';
  if (id === 'pet_freeganism') return 'hue-rotate(125deg) saturate(1.24)';
  if (id === 'pet_parenting') return 'hue-rotate(-26deg) saturate(1.2) brightness(1.07)';
  return skillArtTint[PET_BY_ID[id]?.skill];
};
/** Pets with a painted picture of their own (assets/creatures/pets/<id>.webp). */
export const PET_ART = new Set(['pet_mining', 'pet_smithing', 'pet_crafting', 'pet_fishing', 'pet_cooking', 'pet_firemaking',
  'pet_woodcutting', 'pet_thieving', 'pet_agility', 'pet_farming', 'pet_hunter', 'pet_herblore', 'pet_fletching',
  'pet_diving', 'pet_construction', 'pet_hawkering', 'pet_archaeology',
  'pet_sailing', 'pet_photography', 'pet_textile_arts', 'pet_music',
  'pet_beekeeping', 'pet_enchanting', 'pet_kampong_keeping', 'pet_tinkering', 'pet_orchids', 'pet_wau', 'pet_songbirds',
  ...ISLAND_TRADES.map(({ id }) => `pet_${id}`).filter((id) => !petArtAlias[id])]);
// Pets still waiting on a painted picture of their own: they wear their
// creature's art until it arrives (then the id goes, as the file comes in:
// tests/render.test.mjs keeps the two in step).
export const PET_ART_PENDING = new Set();
export function petArtSrc(id) {
  const donor = petArtAlias[id] || id;
  return PET_ART.has(donor) ? `assets/creatures/pets/${donor}.webp` : null;
}
const _petImg = {};
function petImage(id) {
  const src = petArtSrc(id);
  if (!src || typeof Image === 'undefined') return null;
  return _petImg[src] ||= Object.assign(new Image(), { src });
}

// Both worlds share the follower's tile and its in-between stride.
export function followPet(game, timeMs) {
  const f = game.pets?.follower, P = f && PET_BY_ID[f.id];
  if (!P) return null;
  let def;
  try { def = getNpc(P.npcId); } catch { return null; }
  // Glide toward its tile (the tick moves it a whole tile at a time).
  const tx = f.x * TILE + TILE / 2, ty = f.y * TILE + TILE / 2;
  const dt = Math.min(100, Math.max(0, timeMs - (f.t ?? timeMs)));
  f.t = timeMs;
  if (f.px == null || Math.abs(tx - f.px) + Math.abs(ty - f.py) > TILE * 6) { f.px = tx; f.py = ty; }
  const k = 1 - Math.exp(-dt / 160);
  f.px += (tx - f.px) * k; f.py += (ty - f.py) * k;
  const moving = Math.abs(tx - f.px) + Math.abs(ty - f.py) > 1.5;
  const family = game.personal;
  const child = family?.child && family.young[family.child - 1];
  const pal = child?.id === f.id ? child : family?.family?.[f.id];
  const level = pal ? stage(pal) : 0;
  return { f, P, def, moving, pal, level, child };
}

/** The pet's drawable for the renderer's depth-sorted list, or null. */
export function petDrawable(game, ctx, ox, oy, vw, vh, timeMs) {
  const pet = followPet(game, timeMs);
  if (!pet) return null;
  const { f, P, def, moving, pal, level, child } = pet;
  const lift = liftPx(game.world?.relief, f.px, f.py);   // on raised ground (relief.js): drawn lifted
  const cx = f.px - ox, cy = f.py - oy - lift;
  if (cx < -60 || cy < -60 || cx > vw + 60 || cy > vh + 60) return null;
  const sc = Math.max(0.55, (def.scale || 1) * PET_SCALE);
  // A little hop while it trots after you, a slow breath at rest (none with reduced motion).
  const calm = !motionOK(game);
  const hop = calm ? 0 : moving ? Math.abs(Math.sin(timeMs * 0.016)) * 5 : (1 + Math.sin(timeMs * 0.004)) * 0.6;
  const img = petImage(f.id);
  const size = PET_ART_PX + level * 3;
  const accent = pal?.accessory || 0;
  const tint = COATS[pal?.coat]?.[1] || petArtTint(f.id);
  return { sortY: f.py / TILE - 0.02, z: 2, lift, draw: () => {
    drawShadow(ctx, cx, cy + 9 * sc, 9 * sc * (1 - hop / 20), 4 * sc);
    if (img && img.complete && img.naturalWidth) {
      // Its own picture, feet where the creature's would be, turned the way it walks.
      ctx.save();
      ctx.translate(cx, cy - 2 - hop + 13.5 * sc);
      if ((f.fx || 1) < 0) ctx.scale(-1, 1);

      ctx.drawImage((tint && tintedArt(img, tint)) || img, -size / 2, -size, size, size);
      ctx.restore();
    } else {
      if (pal?.coat) { ctx.save(); ctx.filter = tint; }
      drawCreature(ctx, P.npcId, cx, cy - 2 - hop, {
        time: calm ? 0 : timeMs, fx: f.fx || 1, moving: false, still: true, pet: true, low: true, calm,
        scale: sc * (1 + level * .1), sprite: def.sprite, color: def.color, boss: def.boss, family: def.family, artFamily: def.artFamily,
      });
      if (pal?.coat) ctx.restore();
    }
    // Offspring carry the spotted or striped flank of one of their parents.
    if (child?.id === f.id && pal.pattern) {
      ctx.save();
      ctx.translate(cx - 6 * f.fx, cy + 1 - hop);
      ctx.fillStyle = pal.pattern === 1 ? '#fff3cd' : '#ffcf42';
      ctx.strokeStyle = '#573922'; ctx.lineWidth = .65;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.ellipse(i * 2.9, -Math.abs(i), 1, pal.pattern === 1 ? 1.2 : 2.5, -.35, 0, Math.PI*2);
        ctx.fill(); ctx.stroke();
      }
      ctx.restore();
    }
    if (level || accent) {
      ctx.save();
      ctx.translate(cx, cy - hop - size + 6);
      ctx.lineWidth = 1.25; ctx.strokeStyle = '#222942';
      if (level === 2) {
        ctx.fillStyle = '#fff492';
        for (const i of [-1,1]) {
          ctx.beginPath(); ctx.moveTo(i*15, 4); ctx.lineTo(i*18, 10);
          ctx.lineTo(i*15, 14); ctx.lineTo(i*12, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
      }
      if (accent) {
        ctx.beginPath();
        if (accent === 3) {
          ctx.ellipse(0, -2, 8, 3, 0, 0, Math.PI*2);
          ctx.lineWidth = 3; ctx.stroke();
          ctx.lineWidth = 1.3; ctx.strokeStyle = '#fff295'; ctx.stroke();
        } else {
          const points = accent === 1 ? [-7,-3,7,4,7,-3,-7,4] : [-7,-4,-3,0,0,-6,3,0,7,-4,5,4,-5,4];
          for (let i=0; i<points.length; i+=2) ctx.lineTo(points[i], points[i+1]);
          ctx.closePath(); ctx.fillStyle = accent === 1 ? '#ff72a6' : '#ffd452'; ctx.fill(); ctx.stroke();
        }
      }
      ctx.restore();
    }
  } };
}

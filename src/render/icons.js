/* ============================================================================
   A-Worthy Adventure — hand-drawn vector icon library (replaces all emoji).
   Style matches the world sprites in src/render/sprites.js:
   solid fills, soft dark outline, a single highlight. 24x24 viewBox.
   Each entry returns the INNER markup of an <svg viewBox="0 0 24 24">.
   Exported as an ES module for the live game (ground items raster to <img>).
   ============================================================================ */
import { babyIcon } from './babyArt.js';
import { CROPS, DURIAN_CULTIVARS, POTIONS } from '../data/trades.js';
import { ArtCache } from './artCache.js';
import { ABILITY_BY_ID } from '../data/abilities.js';
import { ITEMS } from '../data/items.js';
import { BESTIARY_BOSSES } from '../data/bestiary.js';
import { CON_TIERS, CON_WOOD } from '../data/construction.js';
import { ORCHIDS } from '../data/orchids.js';
import { WAU_KITES } from '../data/wau.js';
import { SONGBIRDS } from '../data/songbirds.js';
import { CRAFTED_ACCESSORIES, RESTORED_ACCESSORIES, TEXTILE_ACCESSORIES } from '../data/accessories.js';
import { BOSS_REWARDS } from '../data/bossRewards.js';
import { SUMMIT_REWARDS, OUTPOST_REWARDS } from '../data/summitGear.js';
import { RAID_TREASURES } from '../data/raidTreasures.js';
import { EXPANDED_SIGS } from '../data/bossWeapons.js';
import { CHAMPION_GEAR } from '../data/championGear.js';
import { CLASS_EQUIPMENT } from '../data/classEquipment.js';
import { PROFESSION_BY_ID, PROFESSIONS } from '../data/professions.js';
import { RECLAIM_ITEMS } from '../data/freeganism.js';
import { ISLAND_TRADES, TRADE_ITEM_ART } from '../data/islandTrades.js';
import { ISLAND_GATHERING } from '../data/islandGathering.js';
import { PORT_RESOURCES } from '../data/portResources.js';
import { NEW_FISH } from '../data/freshCatches.js';
import { TRAILS } from '../data/hiddenTrails.js';
import { MONSOON_RELICS } from '../data/monsoonRelics.js';
import { PARADE_LIGHTS } from '../data/parade.js';
import { MONSOON_GEAR, MONSOON_TACKLE } from '../data/monsoonGear.js';
import { AWORTHY_CREST, AWORTHY_EQUIPMENT, HIGH_TIERS, highGearId } from '../data/aworthyEquipment.js';
import { COGS, GADGET_KINDS, GRADES, gadgetId, TINKER_ITEM_IDS } from '../data/tinkering.js';
import { GLYPH_KINDS, GLYPH_TIERS, CHARM_GRADES, glyphId, charmId, enchantItems } from '../data/enchanting.js';
  const OL = '#22304A';                 // A-Worthy navy ink outline
  // palettes
  const C = {
    bronze: '#c07b3a', bronzeHi: '#e0a05c', bronzeDk: '#8a5424',
    iron: '#b9c2cc', ironHi: '#e2e8ee', ironDk: '#7f8a95',
    steel: '#aeb7c2', steelHi: '#d8dee6',
    wood: '#7a5530', woodHi: '#9a734a', woodDk: '#553a20',
    gold: '#e6b34a', goldHi: '#ffd773', goldDk: '#b07f24',
    jade: '#2f9e6e', jadeHi: '#5fd0a0', jadeDk: '#1c6e4d',
    leaf: '#3c8a3f', leafDk: '#2a6e30', leafHi: '#5fb05a',
    fish: '#7fb6dd', fishDk: '#4f86b0', fishHi: '#bfe2f5',
    flame: '#ef7a23', flameHi: '#ffd24a', flameMid: '#f5a623',
    stone: '#8b8f98', stoneDk: '#5f636b', stoneHi: '#b6bac2',
    coral: '#d8566f', cream: '#f0e7d4', meat: '#c9603a',
  };

  // helper builders -----------------------------------------------------------
  const I = {};   // id -> svg inner string

  // ---- Currency / misc ----
  I.coins = `
    <ellipse cx="9" cy="15" rx="6.5" ry="5" fill="${C.goldDk}"/>
    <ellipse cx="9" cy="13.6" rx="6.5" ry="5" fill="${C.gold}" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="9" cy="13.6" rx="3.4" ry="2.4" fill="${C.goldHi}" opacity=".6"/>
    <ellipse cx="15" cy="10" rx="6" ry="4.6" fill="${C.goldDk}"/>
    <ellipse cx="15" cy="8.7" rx="6" ry="4.6" fill="${C.gold}" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="13.6" cy="7.6" rx="2.4" ry="1.5" fill="${C.goldHi}"/>`;

  // ---- Tools ----
  I.axe = `
    <rect x="11" y="6" width="2.4" height="15" rx="1.1" fill="${C.wood}" stroke="${OL}" stroke-width="1" transform="rotate(14 12 13)"/>
    <path d="M9 4 C15 3 19 6 19 10 C16 9 12 9 9 11 Z" fill="${C.bronze}" stroke="${OL}" stroke-width="1.1"/>
    <path d="M10 5.4 C13.5 5 16 6.4 17 8.6" fill="none" stroke="${C.bronzeHi}" stroke-width="1.2" stroke-linecap="round"/>`;
  I.bronze_axe = I.axe;
  I.pickaxe = `
    <rect x="11" y="6" width="2.3" height="15" rx="1.1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/>
    <path d="M3 7 C9 4 15 4 21 7 C15 6 9 6 3 7 Z" fill="${C.bronze}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M4 6.6 C9 4.6 15 4.6 20 6.6" fill="none" stroke="${C.bronzeHi}" stroke-width="1" stroke-linecap="round"/>`;
  I.bronze_pickaxe = I.pickaxe;
  I.hammer = `
    <rect x="10.6" y="9" width="2.6" height="13" rx="1.2" fill="${C.wood}" stroke="${OL}" stroke-width="1"/>
    <rect x="5" y="4" width="13" height="6.4" rx="1.8" fill="${C.iron}" stroke="${OL}" stroke-width="1.1"/>
    <rect x="6" y="5" width="11" height="1.8" rx="1" fill="${C.ironHi}"/>`;
  I.small_net = `
    <circle cx="12" cy="12" r="8.4" fill="none" stroke="${C.wood}" stroke-width="2"/>
    <path d="M6 8 L18 16 M18 8 L6 16 M12 4 L12 20 M4 12 L20 12" stroke="${C.cream}" stroke-width="1" opacity=".85"/>
    <circle cx="12" cy="12" r="8.4" fill="none" stroke="${OL}" stroke-width="1" opacity=".5"/>`;
  I.tinderbox = `
    <rect x="3.5" y="9" width="17" height="10" rx="2" fill="${C.wood}" stroke="${OL}" stroke-width="1.1"/>
    <rect x="3.5" y="9" width="17" height="3.4" rx="2" fill="${C.woodHi}"/>
    <path d="M14 4 C16 6 17 7.5 16 9 C18.5 8.5 17.5 5 14 4Z" fill="${C.flame}"/>
    <path d="M14.6 5.6 C15.6 6.8 16 7.6 15.4 8.6" fill="${C.flameHi}"/>`;

  // ---- Logs ----
  const logIcon = (a, b) => `
    <ellipse cx="7" cy="9" rx="3.2" ry="3.2" fill="${a}" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="7" cy="9" rx="1.5" ry="1.5" fill="${b}"/>
    <ellipse cx="13" cy="8" rx="3.2" ry="3.2" fill="${a}" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="13" cy="8" rx="1.5" ry="1.5" fill="${b}"/>
    <rect x="3.6" y="12" width="17" height="6.4" rx="2.4" fill="${a}" stroke="${OL}" stroke-width="1"/>
    <rect x="4.6" y="13" width="15" height="1.6" rx="1" fill="${b}" opacity=".7"/>
    <path d="M6 16.4 L18 16.4" stroke="${OL}" stroke-width="0.6" opacity=".3"/>
    <ellipse cx="20.2" cy="15.2" rx="1.2" ry="3" fill="${a}" stroke="${OL}" stroke-width="0.8"/>`;
  I.logs = logIcon(C.wood, C.woodHi);
  I.oak_logs = logIcon('#8a5e33', '#a87a45');
  I.willow_logs = logIcon('#6e6a3a', '#928c4f');

  // ---- Ore & bars ----
  const oreIcon = (fleck) => `
    <path d="M4 16 L6 8 L11 5 L17 7 L20 13 L16 19 L8 19 Z" fill="${C.stone}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M6 8 L11 5 L13 9 L8 10 Z" fill="${C.stoneHi}" opacity=".8"/>
    <path d="M8 19 L16 19 L18 16 L10 16 Z" fill="${C.stoneDk}" opacity=".45"/>
    <circle cx="9" cy="13" r="1.6" fill="${fleck}"/><circle cx="14" cy="11" r="1.5" fill="${fleck}"/>
    <circle cx="13" cy="16" r="1.3" fill="${fleck}"/>
    <circle cx="8.5" cy="12.5" r="0.5" fill="#fff" opacity=".85"/><circle cx="13.5" cy="10.5" r="0.45" fill="#fff" opacity=".8"/>`;
  I.copper_ore = oreIcon('#c8743a');
  I.tin_ore = oreIcon('#d8dde2');
  I.iron_ore = oreIcon('#9a6a5a');
  I.coal = `
    <path d="M4 16 L6 8 L11 5 L17 7 L20 13 L16 19 L8 19 Z" fill="#33373c" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M7 9 L11 6 L13 10 L9 11 Z" fill="#4a4f55"/>
    <circle cx="14" cy="13" r="1.3" fill="#5a6066"/>`;
  const barIcon = (a, b) => `
    <path d="M4 16 L8 11 L20 11 L16 16 Z" fill="${a}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M8 11 L20 11 L18.5 12.8 L7 12.8 Z" fill="${b}"/>
    <path d="M6.5 14.4 L17 14.4" stroke="${OL}" stroke-width=".8" opacity=".4"/>`;
  I.bronze_bar = barIcon(C.bronze, C.bronzeHi);
  I.iron_bar = barIcon(C.iron, C.ironHi);

  // ---- Fish (raw & cooked) ----
  const rawFish = (col, hi) => `
    <path d="M3 12 C7 6 15 6 19 10 C20 8 21 8 21.5 8.5 C21 10 21 11 21.5 12 C21 13 20 13 19 12 C15 16 7 16 3 12 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M5 12.4 C9 14.6 15 14.6 18 12.6 C15 13.6 9 13.6 5 12.4 Z" fill="${hi}" opacity=".55"/>
    <path d="M8 8.6 L10 11 L12 8.4 L14 11 L16 9" stroke="${hi}" stroke-width="0.7" fill="none" opacity=".6"/>
    <path d="M9.5 9 C9 11 9 13 9.5 14.6" stroke="${OL}" stroke-width="0.7" fill="none" opacity=".4"/>
    <circle cx="7" cy="11" r="1.1" fill="#f8f6ee"/><circle cx="7.1" cy="11.1" r="0.55" fill="${OL}"/>
    <path d="M9 9.5 C12 9 15 9.5 17 11" stroke="${hi}" stroke-width="1" fill="none" opacity=".8"/>`;
  I.raw_anchovy = rawFish(C.fish, C.fishHi);
  I.raw_sardine = rawFish('#9aa6b0', '#cdd6dd');
  I.raw_trout = rawFish('#8fb0c8', '#c4ddec');
  const cookedFish = (col) => `
    <path d="M3 13 C7 8 15 8 18 11 C19 9.5 20.5 9.5 21 10 C20.6 11.4 20.6 12.4 21 13.6 C20.4 14 19 14 18 13 C15 16 7 16 3 13 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M6 11 L8 13 M10 10.4 L12 12.4 M14 10.6 L16 12.6" stroke="${C.bronzeDk}" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
    <circle cx="7" cy="11.6" r=".9" fill="${OL}"/>`;
  I.anchovy = cookedFish('#e0a35a');
  I.sardine = cookedFish('#d59048');
  I.trout = cookedFish('#e8b366');
  I.cooked_chicken = `
    <path d="M8 4 C13 3 17 6 16 11 L13 10 L12 13 L9 12 C6 10 5 6 8 4 Z" fill="${C.meat}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="11" y="11" width="2.2" height="8" rx="1.1" fill="${C.cream}" stroke="${OL}" stroke-width="1" transform="rotate(20 12 15)"/>
    <path d="M9 6 C11 5 13 5.5 14 7" stroke="#e08a5a" stroke-width="1.1" fill="none"/>`;
  I.raw_chicken = `
    <path d="M8 4 C13 3 17 6 16 11 L13 10 L12 13 L9 12 C6 10 5 6 8 4 Z" fill="#e7a9a0" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="11" y="11" width="2.2" height="8" rx="1.1" fill="${C.cream}" stroke="${OL}" stroke-width="1" transform="rotate(20 12 15)"/>`;
  I.burnt_fish = `
    <path d="M3 13 C7 8 15 8 18 11 C19 9.5 20.5 9.5 21 10 C20.6 11.4 20.6 12.4 21 13.6 C20.4 14 19 14 18 13 C15 16 7 16 3 13 Z" fill="#2e2a26" stroke="${OL}" stroke-width="1.1"/>
    <circle cx="7" cy="11.6" r=".9" fill="#5a544c"/>`;

  // ---- Hawker food ----
  // Neighbourhood snacks use the same inked vectors in the bag and on the ground.
  I.crispy_chicken_burger = `
    <path d="M2.5 15H21.5Q22 21.7 16.4 21.7H7.6Q2 21.7 2.5 15Z" fill="#dd752a" stroke="${OL}" stroke-width="1.1"/>
    <path d="M3.2 16H20.9Q19.7 20 14 20H7Q4 20 3.2 16Z" fill="#f8b554"/>
    <path d="M2.4 12.5L5.5 11.1L18.4 11.4L21.6 12.7Q23.7 13.1 22 15.2L20 15.7Q19.2 18.1 16.1 16.7L13.2 17.5L9.6 16.8Q6.4 18.2 5.1 16.3L2.4 16Q.2 14.6 2.4 12.5Z" fill="#b44e23" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M2.5 13.9L4 12.9L6.8 13.2L10 12.4L15 13.6L21.7 13.1L20.3 14.9L17 14.6L15 16L12.9 14.7L9.5 15.7L7.1 14.6L5.2 15.4Z" fill="#f69931"/>
    <path d="M3.3 10H21L19.4 13.3L8 12.6L4.3 13Z" fill="#ef5240" stroke="${OL}" stroke-width=".8"/>
    <path d="M2.7 8.4H21.5Q24 11.4 20.2 11.6Q18.1 10.7 17.2 11.7Q15.7 13.2 13.5 11.7Q11.5 10.5 9.3 11.7L7 12.3L4.5 10.9Q-.1 12.4 2.7 8.4Z" fill="#86c94a" stroke="${OL}" stroke-width=".95"/>
    <path d="M2.1 8.5C2.4 0 21.6 0 21.9 8.5Q21.9 10 19 10H5Q2.1 10 2.1 8.5Z" fill="#ed9135" stroke="${OL}" stroke-width="1.1"/>
    <path d="M3 8.3C4 1.7 17.5 1 20.4 7.4Q12 5.9 3 8.3Z" fill="#ffbe56"/>
    <path d="M6.1 6.3L7.4 5.5M9.8 4.5L11 4.8M12.7 6.8L13.6 6M15 4.8L16.1 5.4M17.4 7.6L18.6 7.8" fill="none" stroke="#fff0bf" stroke-width="1.05" stroke-linecap="round"/>`;
  I.golden_fries = `
    <g stroke="${OL}" stroke-width="1" stroke-linejoin="round">
      <path d="M6 15L1.4 6.2L4.2 4.8L7.9 12L6.3 2.9L9.3 2.3L11.1 12L11.2 4.3L14.1 4.2L14.2 12L16.6 2.2L19.5 3L17.2 12L20.2 5.6L22.8 7L18.8 16Z" fill="#e7a12c"/>
      <path d="M7.3 15L5.7 6.7L8.7 6L10.3 13L10.2 1.6L13.2 1.5L13.4 13.4L15.5 6L18.6 7L16.4 16Z" fill="#ffcf45"/>
      <path d="M2 9.7Q12 15.5 22 9.7L19.6 21.2Q12 23.5 4.4 21.2Z" fill="#e44e41"/>
    </g>
    <path d="M3 6.4L5 10M7.5 7.6L8.1 10.6M11.5 3V10.9M16.5 7.6L15.6 11" stroke="#fff19f" stroke-width="1.05" stroke-linecap="round"/>
    <path d="M18.7 12L17 21.3L19.1 20.8L21.3 10.8Z" fill="#a52d36"/>
    <path d="M4 11.9L5.6 19.8" stroke="#ff9673" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M12 13.6L13.2 15.7L15.9 16.1L14 17.9L14.4 20.4L12 19.2L9.6 20.4L10 17.9L8.1 16.1L10.8 15.7Z" fill="#ffda6b"/>`;
  I.crunchy_drumstick = `
    <path d="M9.6 12.5L5.3 16.2C1 14.7-.1 20.3 4 20C3.7 24.2 9.3 23.1 7.9 18.8L12.3 15Z" fill="#f9edcf" stroke="${OL}" stroke-width="1.1"/>
    <path d="M5.4 19.4L9.6 15L10.5 15.7L7 18.9Q7.8 21.7 5.5 21.6Q6.1 20.7 5.4 19.4Z" fill="#d4b587"/>
    <path d="M6.4 14.4Q4.6 12.5 6.8 10.8L7.3 8.2L9.5 7.1Q9.8 3.8 13.1 3.5Q14 1.1 17.1 2.3L19.6 2.7L20.2 4.7Q23.4 5.9 21.7 9.1Q23.1 12.1 19.8 13.5L18.7 15.4L16.5 15.6L14.9 17Q12.8 16.5 11.2 17.9Q7.9 18.1 6.4 14.4Z" fill="#c45a20" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M7.1 13.7L7.7 10.9L9.1 10L9.4 8L10.9 7.7L11.4 5.6L14.2 4.4L15 3.1L18.5 3.9L18.1 6.4L20 6.9L19.6 9.4L16.5 9.9L15.7 12L13.9 11.6L11.8 14.5L9.3 13.9L8.8 15.3Z" fill="#ee9130"/>
    <path d="M9.2 10.5L11 9.2L11.6 11M12.5 6.5L14.6 5.3L15.9 6.2M14 10L15.3 9M9.6 12.8L10.3 12.6" fill="none" stroke="#ffd96b" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M16.7 12.8L18.2 11.1M11.8 15.7L13.6 14.4M19.6 8L20.4 8.8" stroke="#964520" stroke-width="1.1" stroke-linecap="round"/>`;
  I.potato_curry_puff = `
    <g transform="rotate(-19 12 12)" stroke-linejoin="round" stroke-linecap="round">
      <path d="M1.5 14C2 8.3 5.4 4.6 12 4.6S22 8.3 22.5 14Q23.5 16.2 21.2 17Q20.6 19 18.1 18.4Q16.6 20.4 14.3 19.2Q12.5 20.9 10.4 19.3Q8 20.5 6.5 18.7Q4 19.5 3 17Q.4 16.5 1.5 14Z" fill="#cb6426" stroke="${OL}" stroke-width="1.1"/>
      <path d="M2.3 13.8C3 2.6 19.6 2.1 21.7 13.6C17 17.1 6.5 17.2 2.3 13.8Z" fill="#f4a938"/>
      <path d="M4.1 12C6 6 13 4.2 17.6 8.2Q11.4 7.1 8.7 11.5Z" fill="#ffce62"/>
      <path d="M3 14.6L4.1 16.1M5.6 15.7L7.4 17.8M9 16.4L10.6 18.4M12.8 16.5L14.6 18.2M16.3 16L18 17.4M19.2 15L20.8 16" stroke="#ffd170" stroke-width="1.35"/>
      <path d="M8.2 9L7.1 11.1M12.6 8.1L11.4 10.5M16.5 9L15.5 11.1" stroke="#bf6525" stroke-width="1.2"/>
    </g>`;
  I.fresh_soya_milk = `
    <path d="M4.7 7.5L6.6 20.6Q12 23.8 17.4 20.6L19.3 7.5Z" fill="#fff0c7" stroke="${OL}" stroke-width="1.1"/>
    <path d="M16 8.7L15.2 18Q13.3 21 7.1 19.9Q11.9 22.7 16.9 20.2L18.7 8Z" fill="#dec587"/>
    <path d="M6.9 9L7.8 17" stroke="#fffadc" stroke-width="1.3" stroke-linecap="round"/>
    <path d="M4 6H20L20.3 8.1Q12 11.7 3.7 8.1Z" fill="#49a981" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="12" cy="6" rx="8" ry="2.2" fill="#b6f2c2" stroke="${OL}" stroke-width="1"/>
    <path d="M12.3 6L15.5 1.1L17.3 1.9L14.4 6.5Z" fill="#ec8658" stroke="${OL}" stroke-width=".85" stroke-linejoin="round"/>
    <path d="M9.5 14.5Q7.6 11.6 9.8 11C11.5 10.5 11.3 13.6 13.1 13.2Q15.7 12.7 15.3 15.5Q14.8 19.2 11.7 18.7Q8.3 18.3 9.5 14.5Z" fill="#f3c04e" stroke="#965c2b" stroke-width=".85"/>
    <path d="M11.7 13.1Q12.6 9.8 16.1 10.7Q15 13.8 11.7 13.1Z" fill="#388b57"/>
    <ellipse cx="11" cy="15.3" rx=".7" ry="1" fill="#fff2ac"/>`;
  I.red_bean_pancake = `
    <path d="M2 11C2 4.1 17.2 1.2 21.3 7.2L22 12.9Q22.6 18.7 15 20.3Q5.2 22.6 2.3 16Z" fill="#c47636" stroke="${OL}" stroke-width="1.1"/>
    <path d="M3 14.4Q4 16 8 16.4L13 13L21.2 12.5L21.4 15Q19.3 18.7 13.6 19.6L9.1 19.8Q4.1 18.9 3 14.4Z" fill="#ffd980"/>
    <path d="M8 17.2Q9 15.5 12.9 14L21.1 12Q22 14.3 19.8 15.5Q17.7 16.4 15.1 16.8L12.7 16.4Q8 19 8 17.2Z" fill="#862942" stroke="${OL}" stroke-width=".85"/>
    <path d="M10.3 16.7L12.6 15.4M16.4 15.1L18 14.5M19.2 13.9L20.2 13.5" stroke="#e07374" stroke-width="1" stroke-linecap="round"/>
    <path d="M2 11C2 3.8 18.7.6 21.3 7.2Q22.4 9.6 21.5 11.3L12.4 13.4L7.4 16.6Q2 15.6 2 11Z" fill="#e4963a" stroke="${OL}" stroke-width="1"/>
    <path d="M4 10.5Q6.3 4.7 15 5.4T8.8 13.4Q3 14 4 10.5Z" fill="#c86a2d"/>
    <path d="M5.1 8.5C7.1 5.4 13.7 4.2 16.7 5.6" fill="none" stroke="#ffca68" stroke-width="1.45" stroke-linecap="round"/>
    <path d="M9 9Q9.8 7.6 11 8.2M13 7.4L14 7.3M7.5 11L8 11.3" stroke="#eb9b47" stroke-width=".9" stroke-linecap="round"/>`;
  I.kaya_toast = `
    <path d="M4 13 C4 7 20 7 20 13 L20 17 C20 19 4 19 4 17 Z" fill="#e6c98a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="6.5" y="12.5" width="11" height="3" rx="1" fill="#7a4a24"/>
    <path d="M6 10 C10 8 14 8 18 10" stroke="#caa460" stroke-width="1" fill="none"/>`;
  I.chicken_rice = `
    <path d="M3.5 12 C3.5 17 20.5 17 20.5 12 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <ellipse cx="12" cy="12" rx="8.5" ry="2.4" fill="#fff7e8" stroke="${OL}" stroke-width="1"/>
    <ellipse cx="10" cy="11.4" rx="2.4" ry="1.3" fill="${C.meat}"/>
    <circle cx="14" cy="11.6" r="1" fill="#3c8a3f"/>`;
  I.roti_prata = `
    <ellipse cx="12" cy="13" rx="9" ry="6" fill="#e3bd80" stroke="${OL}" stroke-width="1.1"/>
    <ellipse cx="12" cy="13" rx="9" ry="6" fill="none" stroke="#b8893f" stroke-width="1" stroke-dasharray="2 3" opacity=".7"/>
    <ellipse cx="10" cy="11" rx="2" ry="1.2" fill="#f0d9a8"/>`;

  // ---- Weapons ----
  // A tiny specular glint and a soft bevel shadow give the flat metal more depth.
  const glint = (x, y, r = 0.7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".92"/>`;
  const blade = (col, hi) => `
    <rect x="10.8" y="13" width="2.4" height="6" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/>
    <circle cx="12" cy="19.4" r="1.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.7"/>
    <rect x="8" y="12.4" width="8" height="2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/>
    <rect x="8.4" y="12.5" width="7.2" height="0.7" fill="${C.goldHi}" opacity=".85"/>
    <path d="M12 3 L14 12 L10 12 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M12 3.6 L14 12 L12 12 Z" fill="rgba(34,48,74,0.17)"/>
    <path d="M12 4 L12.8 11.4 L12 11.4 Z" fill="${hi}"/>
    <path d="M12 4 L12 11.4" stroke="rgba(255,255,255,0.9)" stroke-width="0.7"/>${glint(11.7, 5.6)}`;
  I.bronze_dagger = blade(C.bronze, C.bronzeHi);
  I.bronze_sword = blade(C.bronze, C.bronzeHi);
  const scim = (col, hi) => `
    <rect x="9.5" y="14" width="2.4" height="5" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1" transform="rotate(8 10 16)"/>
    <circle cx="10.6" cy="18.8" r="1.3" fill="${C.gold}" stroke="${OL}" stroke-width="0.7"/>
    <rect x="7.5" y="13" width="7" height="2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/>
    <path d="M10 13 C10 7 14 3 19 3 C16 6 17 11 13.5 13 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M12.4 12.6 C12.2 8.6 14.4 5 18.4 3.4 C16.4 6 16.8 10 13.6 12.4 Z" fill="rgba(34,48,74,0.15)"/>
    <path d="M11.5 12 C11.5 8 14 5 17.5 4.4" stroke="${hi}" stroke-width="1.3" fill="none"/>
    <path d="M12.6 11 C12.6 8 14.6 5.6 17 5" stroke="rgba(255,255,255,0.7)" stroke-width="0.6" fill="none"/>${glint(15.8, 4.5)}`;
  I.bronze_scimitar = scim(C.bronze, C.bronzeHi);
  I.iron_scimitar = scim(C.iron, C.ironHi);
  I.steel_scimitar = scim(C.steel, C.steelHi);

  // ---- Armour ----
  const shield = (col, hi) => `
    <path d="M12 3 L19 6 C19 14 15 19 12 21 C9 19 5 14 5 6 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 5 L17 7 C17 13 14.5 17 12 18.6 Z" fill="${hi}" opacity=".45"/>
    <path d="M12 3 L19 6 C18 8 14 9 12 9 C10 9 6 8 5 6 Z" fill="${hi}" opacity=".35"/>
    <path d="M12 3 L12 21 M5.5 9 L18.5 9" stroke="${OL}" stroke-width=".8" opacity=".35"/>
    <path d="M6.5 6.5 C6.5 12 8.5 16 11 18.4" stroke="rgba(255,255,255,0.35)" stroke-width="0.7" fill="none"/>
    <circle cx="12" cy="11" r="2.1" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.8"/>
    <circle cx="11.4" cy="10.4" r="0.7" fill="${C.goldHi}"/>${glint(8.6, 7.6, 0.6)}`;
  I.wooden_shield = `
    <path d="M12 3 L19 6 C19 14 15 19 12 21 C9 19 5 14 5 6 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 3 L12 21 M7 7 L17 7 M6 12 L18 12" stroke="${C.woodDk}" stroke-width="1" opacity=".6"/>`;
  I.bronze_kiteshield = shield(C.bronze, C.bronzeHi);
  const helm = (col, hi) => `
    <path d="M5 12 C5 6 8 4 12 4 C16 4 19 6 19 12 L19 14 L15 14 L15 11 C15 9 13.5 8 12 8 C10.5 8 9 9 9 11 L9 14 L5 14 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M11 9 L13 9 L13 17 L11 17 Z" fill="${col}" stroke="${OL}" stroke-width="1"/>
    <path d="M6.5 11 C6.5 7.5 9 6 12 6" stroke="${hi}" stroke-width="1.3" fill="none"/>
    <path d="M7 8.5 C7.5 6.5 9.5 5.4 12 5.4" stroke="rgba(255,255,255,0.55)" stroke-width="0.7" fill="none"/>
    <path d="M12 2.4 L13 4.6 L11 4.6 Z" fill="${C.gold}" stroke="${OL}" stroke-width="0.6"/>
    <circle cx="6.6" cy="13" r="0.7" fill="${hi}"/><circle cx="17.4" cy="13" r="0.7" fill="${hi}"/>${glint(8.4, 8)}`;
  I.bronze_helm = helm(C.bronze, C.bronzeHi);
  I.iron_full_helm = helm(C.iron, C.ironHi);
  const plate = (col, hi) => `
    <path d="M8 5 L16 5 L20 8 L18 11 L17 11 L17 19 L7 19 L7 11 L6 11 L4 8 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 5 C12 8 10 9 8 9 M12 5 C12 8 14 9 16 9" stroke="${OL}" stroke-width="1" fill="none" opacity=".5"/>
    <path d="M8 5 L16 5 L18 7 C15 8.4 9 8.4 6 7 Z" fill="${hi}" opacity=".4"/>
    <path d="M8 10 L8 18" stroke="rgba(255,255,255,0.4)" stroke-width="0.7"/>
    <circle cx="5.2" cy="8" r="0.8" fill="${hi}"/><circle cx="18.8" cy="8" r="0.8" fill="${hi}"/>
    <path d="M12 11 L13.6 13 L12 15 L10.4 13 Z" fill="${hi}" opacity=".6"/>
    <path d="M12 11 L13.6 13 L12 13 Z" fill="rgba(34,48,74,0.18)"/>
    <rect x="8.5" y="16.5" width="7" height="1.6" rx="0.8" fill="${hi}" opacity=".4"/>${glint(9.4, 7)}`;
  I.bronze_platebody = plate(C.bronze, C.bronzeHi);
  I.iron_platebody = plate(C.iron, C.ironHi);
  I.leather_body = plate('#8a5a34', '#a8743f');
  I.bronze_platelegs = `
    <path d="M7 4 L17 4 L17 8 L13 20 L11 20 L12 10 L11 20 L9 20 L7 8 Z" fill="${C.bronze}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <rect x="7" y="4" width="10" height="2.4" rx="1" fill="${C.bronzeHi}" opacity=".6"/>`;
  I.amulet_of_power = `
    <path d="M7 5 C7 9 17 9 17 5" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
    <path d="M12 11 L15.5 14 L12 20 L8.5 14 Z" fill="${C.jade}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M12 12.6 L14 14.4 L12 15.6 Z" fill="${C.jadeHi}"/>`;

  // ---- Misc ----
  I.bones = `
    <path d="M6 16 C4 16 4 13 6 13.6 C5.6 12 8 12 8 14 L15 8 C13 6 15 4 16.4 5.6 C18 4 19 7 17 7.4 C19 8 17 11 16 9 L9 15 C11 17 8 19 7 17 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;
  I.feather = `
    <path d="M17 5 C10 6 6 11 5 18 C8 18 9 17 9 17 C9 17 6 18 5 18 L8 15 C7 16 6 16 6 16 C12 13 15 10 17 5 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M16 6 C12 8 9 11 7 16" stroke="${C.stoneDk}" stroke-width=".8" fill="none" opacity=".5"/>`;
  I.egg = `
    <ellipse cx="12" cy="13" rx="6" ry="8" fill="#f4ead6" stroke="${OL}" stroke-width="1.1"/>
    <ellipse cx="10" cy="10" rx="2" ry="3" fill="#fff" opacity=".6"/>`;

  // ============================ SKILL ICONS ============================
  const S = {};
  S.attack = `<rect x="10.8" y="12" width="2.4" height="7" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/>
    <rect x="8" y="11.4" width="8" height="2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/>
    <path d="M12 2 L14 11 L10 11 Z" fill="${C.iron}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M12 3.5 L12.7 10.4 L12 10.4 Z" fill="${C.ironHi}"/>`;
  S.strength = `<path d="M4 10 L8 10 L8 8 C8 6 12 6 12 9 L16 9 L16 7 C16 5 20 5 20 9 L20 15 C20 19 16 19 16 15 L16 13 L8 13 L8 15 C8 19 4 19 4 15 Z" fill="${C.iron}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="9" y="10.6" width="6" height="1.6" fill="${C.ironHi}"/>`;
  S.defence = shield(C.iron, C.ironHi);
  S.hitpoints = `<path d="M12 20 C5 15 3 10 6 7 C8.5 4.8 11 6 12 8 C13 6 15.5 4.8 18 7 C21 10 19 15 12 20 Z" fill="${C.coral}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M8 7.5 C6.5 8.5 6.5 10.5 8 12.5" stroke="#f0a0b0" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  S.woodcutting = `<path d="M11 9 C13 5 11 3 8 3 C10 5 9 7 7 8 L4 20 L6 21 L9 10 Z" fill="${C.leafDk}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M11 6 C16 5 20 8 20 12 C17 11 13 11 11 13 Z" fill="${C.bronze}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="11" y="6" width="2.2" height="14" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1" transform="rotate(18 12 13)"/>`;
  S.mining = `${oreIcon('#c8743a')}
    <rect x="13" y="3" width="2" height="12" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1" transform="rotate(35 14 9)"/>`;
  S.fishing = rawFish(C.fish, C.fishHi);
  S.parenting = babyIcon();
  // A reusable bag between a pair of circling arrows.
  S.freeganism = `<g stroke="${OL}" stroke-width="1.05" stroke-linejoin="round" stroke-linecap="round">
    <path d="M2.4 12.5A9.6 9.6 0 0 1 17.8 4.3L20 2.7l-.1 5.8-5.5-1.6 1.7-1A7.5 7.5 0 0 0 4.5 12.5Z" fill="#78d992"/>
    <path d="M21.6 11.5A9.6 9.6 0 0 1 6.2 19.7L4 21.3l.1-5.8 5.5 1.6-1.7 1a7.5 7.5 0 0 0 11.6-6.6Z" fill="#39bb94"/>
    <path d="M9.6 10V8.7a2.4 2.4 0 0 1 4.8 0V10" fill="none" stroke-width="1.5"/>
    <path d="M7.6 9.5h8.8l1 6.8q0 1.2-1.3 1.2H7.9q-1.3 0-1.3-1.2Z" fill="#ffc764"/>
    <path d="M8 10.8h7.9" fill="none" stroke="#fff1aa"/>
    <path d="M12 16c-5.3-2.9-2-5.4 0-3.6 2-1.8 5.3.7 0 3.6Z" fill="#eb605c" stroke-width=".75"/></g>`;
  S.firemaking = `<path d="M12 3 C10 7 6 8 7 13 C7.5 17 10 19 12 19 C14 19 17 17 17 13 C17 10 14 9 14 6 C13 8 11 8 12 3 Z" fill="${C.flame}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M12 9 C11 11 10 12 11 14.5 C11.4 16.4 12.4 17 13 16 C14 14 12 13 12 9Z" fill="${C.flameHi}"/>`;
  S.cooking = `<ellipse cx="12" cy="11" rx="8" ry="4" fill="${C.stoneDk}" stroke="${OL}" stroke-width="1.1"/>
    <path d="M4 11 C4 17 20 17 20 11 Z" fill="${C.stone}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="2.5" y="9.5" width="3" height="2" rx="1" fill="${C.stoneDk}"/><rect x="18.5" y="9.5" width="3" height="2" rx="1" fill="${C.stoneDk}"/>
    <path d="M9 6 C8 8 10 8 9 4 M13 6 C12 8 14 8 13 4" stroke="${C.cream}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".8"/>`;
  S.smithing = `<rect x="6" y="6" width="3" height="9" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1" transform="rotate(-30 7 10)"/>
    <rect x="3" y="3.5" width="8" height="4" rx="1.2" fill="${C.iron}" stroke="${OL}" stroke-width="1" transform="rotate(-30 7 5)"/>
    <path d="M5 15 L19 15 L18 18 L6 18 Z M9 13 L15 13 L15 15 L9 15 Z" fill="${C.stoneDk}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;
  S.crafting = `<circle cx="11" cy="14" r="5" fill="none" stroke="${C.gold}" stroke-width="2.4"/><path d="M11 7 L14 3 L8 3 Z" fill="#7aa6ff" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><path d="M11 7 L14 3 M11 7 L8 3" stroke="${C.goldHi}" stroke-width="0.8"/>`;
  S.prayer = `<circle cx="12" cy="12" r="5.5" fill="${C.gold}" stroke="${OL}" stroke-width="1.1"/>
    <path d="M12 2.5 L12 5 M12 19 L12 21.5 M2.5 12 L5 12 M19 12 L21.5 12 M5 5 L6.6 6.6 M17.4 17.4 L19 19 M5 19 L6.6 17.4 M17.4 6.6 L19 5" stroke="${C.goldHi}" stroke-width="1.5" stroke-linecap="round"/>`;
  S.thieving = `<path d="M7 9 C7 5 17 5 17 9 L19 18 C19 20 5 20 5 18 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M8 9 C8 6 16 6 16 9" fill="none" stroke="${OL}" stroke-width="1.1"/><circle cx="12" cy="14" r="3" fill="${C.gold}" stroke="${OL}" stroke-width=".8"/>`;
  S.agility = `<path d="M8 4 L12 4 L12 13 L18 13 C19 13 19 18 18 18 L8 18 Z" fill="${C.jade}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M2 8 L6 8 M2 12 L5 12 M2 16 L4 16" stroke="${C.jadeHi}" stroke-width="1.4" stroke-linecap="round"/>`;

  // ============================ TAB ICONS =============================
  const T = {};
  T.inventory = `<path d="M7 7 C7 4 17 4 17 7 L18 8 C19 8 19 9 19 9 L19 19 C19 20 18 20 18 20 L6 20 C5 20 5 19 5 19 L5 9 C5 9 5 8 6 8 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>
    <path d="M9 8 C9 5.5 15 5.5 15 8" fill="none" stroke="${OL}" stroke-width="1.2"/>
    <rect x="5" y="12" width="14" height="2.4" fill="${C.woodDk}" opacity=".5"/>
    <rect x="10.6" y="11" width="2.8" height="4" rx="1" fill="${C.gold}" stroke="${OL}" stroke-width="1"/>`;
  T.equipment = helm(C.iron, C.ironHi);
  T.skills = `<rect x="4" y="13" width="3.6" height="7" rx="1" fill="${C.jade}" stroke="${OL}" stroke-width="1"/>
    <rect x="10.2" y="9" width="3.6" height="11" rx="1" fill="${C.gold}" stroke="${OL}" stroke-width="1"/>
    <rect x="16.4" y="5" width="3.6" height="15" rx="1" fill="${C.coral}" stroke="${OL}" stroke-width="1"/>`;
  T.combat = `<g stroke="${OL}" stroke-width="1.1" stroke-linejoin="round">
    <path d="M4 4 L8 5 L18 16 L17 19 L14 18 L4 8 Z" fill="${C.iron}"/>
    <path d="M20 4 L16 5 L6 16 L7 19 L10 18 L20 8 Z" fill="${C.steel}"/></g>
    <circle cx="11.5" cy="11.5" r="1.4" fill="${C.goldDk}"/>`;
  T.settings = `<path d="M12 3 L13.6 3 L14.2 5.6 L16 6.4 L18.2 5 L19.4 6.2 L18 8.4 L18.8 10.2 L21.4 10.8 L21.4 13.2 L18.8 13.8 L18 15.6 L19.4 17.8 L18.2 19 L16 17.6 L14.2 18.4 L13.6 21 L11.4 21 L10.8 18.4 L9 17.6 L6.8 19 L5.6 17.8 L7 15.6 L6.2 13.8 L3.6 13.2 L3.6 10.8 L6.2 10.2 L7 8.4 L5.6 6.2 L6.8 5 L9 6.4 L10.8 5.6 Z" fill="${C.stone}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="12" cy="12" r="3.2" fill="${C.stoneDk}" stroke="${OL}" stroke-width="1"/>`;

  // ---- Expanded content (higher tiers, food, boss uniques) ----
  const mith = '#5b6bd6', mithHi = '#8a96e8';
  const adam = '#3fa06a', adamHi = '#6fd49a';
  const rune = '#46b3c4', runeHi = '#7fe0ee';
  I.maple_logs = logIcon('#6e8a3a', '#92b05a');
  I.mithril_ore = oreIcon(mith);
  I.adamantite_ore = oreIcon(adam);
  I.runite_ore = oreIcon(rune);
  I.steel_bar = barIcon(C.steel, C.steelHi);
  I.silver_bar = barIcon('#cdd6e2', '#f6f9fc');
  I.gold_bar = barIcon(C.gold, C.goldHi);
  I.mithril_bar = barIcon(mith, mithHi);
  I.adamant_bar = barIcon(adam, adamHi);
  I.rune_bar = barIcon(rune, runeHi);
  I.raw_lobster = rawFish('#d8693a', '#f0a07a');
  I.lobster = cookedFish('#e05a2a');
  I.raw_swordfish = rawFish('#6a8ab0', '#a8c6e0');
  I.swordfish = cookedFish('#8a9ab0');
  I.yew_logs = logIcon('#3f5a2a', '#5a7a3a');
  I.magic_logs = logIcon('#4a6ad0', '#7a96e8');
  I.gold_ore = oreIcon('#e8c84a');
  // More logs & mining materials
  I.bamboo = logIcon('#7aa83a', '#aad05a');
  I.angsana_logs = logIcon('#9a7a3a', '#c0a45a');
  I.teak_logs = logIcon('#8a5a30', '#b07a45');
  I.mangrove_logs = logIcon('#5a6a4a', '#7a8a5a');
  I.mahogany_logs = logIcon('#7a3320', '#a85540');
  I.tembusu_logs = logIcon('#6a5a3a', '#8a7a55');
  I.gelam_logs = logIcon('#bf986a', '#e6cca1');
  I.sea_apple_logs = logIcon('#675045', '#b77a64');
  I.clay = oreIcon('#b07a52');
  I.limestone = oreIcon('#d8d2c0');
  I.silver_ore = oreIcon('#d8dde6');
  I.sandstone = oreIcon('#d8c890');
  I.granite = oreIcon('#9a948a');
  I.laterite = oreIcon('#b35f3b');
  I.quartz = oreIcon('#dddfe0');
  I.raw_salmon = rawFish('#e0896a', '#f0b89a'); I.salmon = cookedFish('#e8956a');
  I.raw_tuna = rawFish('#5a7a8a', '#8aa6b6'); I.tuna = cookedFish('#9aa6b0');
  I.raw_shark = rawFish('#6a7a8a', '#9aaab6'); I.shark = cookedFish('#8a9aa6');
  I.raw_mackerel = rawFish('#4a8a7a', '#7fc0b0'); I.mackerel = cookedFish('#5a9a8a');
  I.raw_pike = rawFish('#7a8a4a', '#b0c080'); I.pike = cookedFish('#8a9a5a');
  I.raw_eel = rawFish('#5a5a3a', '#8a8a5a'); I.eel = cookedFish('#6a6a4a');
  I.raw_grouper = rawFish('#9a7a5a', '#c0a080'); I.grouper = cookedFish('#a88a6a');
  I.raw_stingray = rawFish('#7a6a8a', '#a89ac0'); I.stingray = cookedFish('#8a7a9a');
  I.raw_manta_ray = rawFish('#4a5a7a', '#8a9ac0'); I.manta_ray = cookedFish('#6a7a9a');
  // Singapore freshwater
  I.raw_tilapia = rawFish('#8a9a7a', '#b6c0a8'); I.tilapia = cookedFish('#9aaa8a');
  I.raw_marble_goby = rawFish('#7a6a4a', '#a89a78'); I.marble_goby = cookedFish('#8a7a5a');
  I.raw_peacock_bass = rawFish('#3a8a5a', '#6fc090'); I.peacock_bass = cookedFish('#4a9a6a');
  I.raw_speckled_temensis = rawFish('#4a8a6a', '#7fc0a0'); I.speckled_temensis = cookedFish('#5a9a7a');
  I.raw_giant_snakehead = rawFish('#5a6a3a', '#8a9a6a'); I.giant_snakehead = cookedFish('#6a7a4a');
  // Singapore saltwater
  I.raw_red_snapper = rawFish('#c0432a', '#e0805a'); I.red_snapper = cookedFish('#c85a3a');
  I.raw_golden_snapper = rawFish('#d8a23a', '#ffd773'); I.golden_snapper = cookedFish('#e0b04a');
  I.raw_mangrove_jack = rawFish('#b04a2a', '#d8805a'); I.mangrove_jack = cookedFish('#c05a3a');
  I.raw_barramundi = rawFish('#aab6c0', '#dde6ee'); I.barramundi = cookedFish('#b6c0c8');
  I.raw_red_drum = rawFish('#c06a3a', '#e0a070'); I.red_drum = cookedFish('#c87a4a');
  I.raw_tenggiri = rawFish('#7a8a9a', '#aab6c0'); I.tenggiri = cookedFish('#8a9aa6');
  I.raw_longfin_trevally = rawFish('#8aa6c0', '#bcd6e8'); I.longfin_trevally = cookedFish('#9ab0c4');
  I.raw_giant_trevally = rawFish('#6a7a8a', '#9aaab6'); I.giant_trevally = cookedFish('#7a8a96');
  I.raw_diamond_trevally = rawFish('#b0c0d0', '#e0ecf4'); I.diamond_trevally = cookedFish('#bcc8d4');
  I.raw_hybrid_grouper = rawFish('#9a7a5a', '#c0a484'); I.hybrid_grouper = cookedFish('#a88a6a');
  // More freshwater
  I.raw_climbing_perch = rawFish('#7a8a5a', '#a8b888'); I.climbing_perch = cookedFish('#8a9a6a');
  I.raw_ikan_keli = rawFish('#5a5040', '#8a7e68'); I.ikan_keli = cookedFish('#6a604a');
  I.raw_belida = rawFish('#8a9aa0', '#bcccd2'); I.belida = cookedFish('#9aaab0');
  I.raw_arapaima = rawFish('#6a5a4a', '#9a8a6a'); I.arapaima = cookedFish('#7a6a52');
  I.raw_arowana = rawFish('#c0432a', '#ffd773'); I.arowana = cookedFish('#d8a23a');
  // More saltwater
  I.raw_milkfish = rawFish('#aab0b6', '#dde2e6'); I.milkfish = cookedFish('#b6bcc2');
  I.raw_queenfish = rawFish('#8a9ab0', '#bcc8d8'); I.queenfish = cookedFish('#9aa6b6');
  I.raw_threadfin = rawFish('#b0a890', '#ddd6c0'); I.threadfin = cookedFish('#bcb49a');
  I.raw_white_pomfret = rawFish('#c0c4c8', '#eef0f2'); I.white_pomfret = cookedFish('#c8ccd0');
  I.raw_coral_trout = rawFish('#d8563a', '#ff9a6a'); I.coral_trout = cookedFish('#e06a4a');
  I.raw_cobia = rawFish('#5a6a72', '#8a9aa2'); I.cobia = cookedFish('#6a7a82');
  // Bait, junk & treasure
  I.raincap_mushroom = `<path d="M10 13h4l1 7q-3 2-6 0z" fill="#f3d8aa" stroke="${OL}"/><path d="M3 13Q4 4 12 4t9 9q-7 4-18 0z" fill="#bb614c" stroke="${OL}" stroke-width="1.4"/><path d="M8 8h2m4 1h2" stroke="#ffe0a2" stroke-linecap="round"/>`;
  I.raincap_soup = `<ellipse cx="12" cy="9" rx="9" ry="4" fill="#c79d62" stroke="${OL}"/><path d="M3 10q1 10 9 10t9-10q-7 6-18 0z" fill="#f6e2be" stroke="${OL}" stroke-width="1.4"/><path d="M8 9q1-4 4-2l1 2m1-2 3 2" fill="none" stroke="#ac5a47" stroke-linecap="round"/>`;
  I.fishing_bait = `<path d="M6 8 q3 -3 6 0 q3 3 6 0" fill="none" stroke="#c06a5a" stroke-width="2.4" stroke-linecap="round"/><path d="M6 13 q3 -3 6 0 q3 3 6 0" fill="none" stroke="#d8806a" stroke-width="2.4" stroke-linecap="round"/><circle cx="18.5" cy="7" r="1.1" fill="${OL}"/>`;
  // Tackle shares a glass eye and steel fittings. Keep the silhouettes distinct at bag size.
  const lureEye = (x, y) => `<g transform="translate(${x} ${y})">
    <circle r="1.9" fill="#ffd767" stroke="${OL}" stroke-width=".65"/>
    <circle r="1.22" fill="${OL}"/><circle cx=".46" cy="-.48" r=".51" fill="#fff9d7"/>
  </g>`;
  const lureHook = (x, y) => `<g transform="translate(${x} ${y})" fill="none">
    <path d="M0 0v4q-2.6 1.8-2.6-1.5M0 4q2.6 1.8 2.6-1.5" stroke="${OL}" stroke-width="1.7"/>
    <path d="M0 0v4q-2.6 1.8-2.6-1.5M0 4q2.6 1.8 2.6-1.5" stroke="#b3d5ea" stroke-width=".65"/>
  </g>`;
  const lureIcon = (body) => `<g transform="rotate(-34 12 12)" stroke-linecap="round" stroke-linejoin="round">${body}</g>`;
  I.soft_grub_lure = lureIcon(`
    <path d="M18 9H8Q4 4 10 3L9 4" stroke="${OL}" stroke-width="1.9" fill="none"/>
    <path d="M18 9H8Q4 4 10 3" stroke="#c7dcee" stroke-width=".7" fill="none"/>
    <path d="M11 11C-1 7-2 22 8 21Q15 20 13 15Q9 19 6 16Q4 13 11 14Z" fill="#83cf35" stroke="${OL}"/>
    <path d="M8 11C-2 10 1 23 10 19Q1 18 8 11" fill="#e2ff5d"/>
    <path d="M19 7Q13 5 9 8Q6 11 9 14Q13 16 19 13Z" fill="#b4ea44" stroke="${OL}"/>
    <path d="M9 12Q13 13 18 11L18 13Q13 16 9 13" fill="#53b651"/>
    <path d="M10.7 7.7Q8.5 11 11 14M13.6 7Q11.6 10 14 14" stroke="#40863e" fill="none" stroke-width="1.2"/>
    <path d="M9 9l.4-.5m2.5-.2.5-.5m2.4.2.6-.5" stroke="#fcffaa" stroke-width="1.2"/>
    <circle cx="20" cy="6" r="1.3" fill="none" stroke="${OL}"/>
    <circle cx="19" cy="10.3" r="4.2" fill="#ae518e" stroke="${OL}"/>
    <path d="M15.3 10Q19 14 22.6 9Q22 5 18.6 6.6Q16 7 15.3 10" fill="#ff81a6"/>
    ${lureEye(19.8, 9.8)}`);
  I.diving_minnow_lure = lureIcon(`
    ${lureHook(2, 11)}${lureHook(13, 14)}
    <path d="M16 13L21 18Q24 18 23 16L19 12" fill="#acdff2" stroke="${OL}"/>
    <path d="M18 13L22 16.5" stroke="#edfaff" stroke-width="1.2"/>
    <path d="M1 10C7 11 10 5 17 6Q22 6 23 11Q21 16 12 14L1 12Z" fill="#abeaea" stroke="${OL}"/>
    <path d="M2 11Q13 11 22 11Q20 15 12 13.5" fill="#fff4c8"/>
    <path d="M2 10.5C8 11 10 6 16 6.5Q20 6 22 10Q17 7 2 10.5" fill="#1685be"/>
    <path d="M9 9.4l.7 1.5m1.8-2.6.8 2.1m1.8-2.6.9 2.4" stroke="#205b9c" stroke-width="1.2"/>
    <path d="M14 13Q18 15 19 13" stroke="#fd825a" fill="none" stroke-width="1.3"/>
    <path d="M16 10Q15 12 16 13" stroke="#488ea3" fill="none"/>
    ${lureEye(19, 10)}`);
  I.surface_popper_lure = lureIcon(`
    ${lureHook(3, 11)}${lureHook(14, 15)}
    <path d="M2 10Q8 5 20 5.5V16Q9 17 2 12Z" fill="#fff6dc" stroke="${OL}"/>
    <path d="M3 11Q9 14 17 12L18 15.6Q8 15 3 11" fill="#adc6db"/>
    <path d="M12 6.8Q10 11 13 15L20 15.5V6Z" fill="#ee3c44"/>
    <path d="M12 12Q15 14 19 12L19 15.5L13 15Z" fill="#ac2842"/>
    <ellipse cx="20.5" cy="10.7" rx="2.5" ry="5.3" fill="#ff8060" stroke="${OL}"/>
    <ellipse cx="21" cy="10.9" rx="1.3" ry="3.8" fill="#922544"/>
    <path d="M7 9L10 8m3.5-.1 2.5-.6" stroke="#fffad1" stroke-width="1.25"/>
    ${lureEye(15, 10.5)}`);
  I.metal_micro_jig = lureIcon(`
    ${lureHook(2, 11)}
    <path d="M2 10L12 6L20 7L23 10L20 14L12 15L2 12Z" fill="#94e6ff" stroke="${OL}"/>
    <path d="M3 10.4L12 6.5L20 7.5L22 10L11 9Z" fill="#2778df"/>
    <path d="M3 11.5L11 9L20 10L12 14.5Z" fill="#e8f6fc"/>
    <path d="M3 11.5L12 14.5L20 13.5L22 10L12 12Z" fill="#7a68c8"/>
    <path d="M7 10L10 13L13 9L14 12L17 9L12 8Z" fill="#5ce6d3"/>
    <path d="M8 12L12 8L10.8 12.6Z" fill="#fffab9"/>
    <path d="M8 8L9 4L10 6L12 6.5L10 7.5L9 10Z" fill="#fffad8"/>
    ${lureEye(19, 10.4)}`);
  I.sinking_stickbait = lureIcon(`
    ${lureHook(1.5, 11)}${lureHook(14, 14)}
    <path d="M0 10Q11 7 20 7Q24 8 24 11Q20 16 0 12Z" fill="#ffc044" stroke="${OL}"/>
    <path d="M1 10.5Q17 6 21 8L23 10Q15 9 1 10.5" fill="#12865e"/>
    <path d="M4 12L22 11Q18 14 4 12" fill="#ffec83"/>
    <path d="M7 9.5L8 11M10 9L11 10.8M13 8.5L14 10.6M16 8.2L17 10.5" stroke="#19594d" stroke-width="1.2"/>
    <path d="M10 11.9L16 11.6" stroke="#fffbbb"/>
    ${lureEye(20, 10.2)}`);
  I.egi_jig = lureIcon(`
    <path d="M6 10H1L3 6M1 10L3 14M5 7L3 10L5 13" fill="none" stroke="#b1c9df" stroke-width="1.35"/>
    <path d="M15 13L17 18L20 18L21 13" fill="#8096b8" stroke="${OL}"/>
    <path d="M5 9Q16 3 22 9Q26 14 20 15Q15 16 5 11Z" fill="#ff9937" stroke="${OL}"/>
    <path d="M6 10Q17 14 23 11Q23 18 6 10" fill="#ff638a"/>
    <path d="M8 8L11 12L10 7.5L14 12L14 6.7L17 11L18 7Q13 5.8 8 8" fill="#d72a65"/>
    <path d="M16 13Q13 19 7 17L10 15L7 14Q11 12 16 13Z" fill="#f7637a" stroke="${OL}" stroke-width=".85"/>
    <path d="M10 16L14 14M11 8Q14 7 17 8" stroke="#ffe9aa" fill="none" stroke-width="1.1"/>
    ${lureEye(20, 10.8)}`);
  I.pearl = `<circle cx="12" cy="13" r="6" fill="#f0f2f5" stroke="${OL}" stroke-width="1.1"/><circle cx="10" cy="11" r="2.2" fill="#ffffff" opacity=".9"/><path d="M5 16 Q12 21 19 16" fill="none" stroke="#b6c0c8" stroke-width="1"/>`;
  I.birds_nest = `<path d="M4 13 Q12 22 20 13 Q20 18 12 19 Q4 18 4 13 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M5 13 Q12 17 19 13" fill="none" stroke="${C.woodDk}" stroke-width="1"/><ellipse cx="9.5" cy="12" rx="2.2" ry="1.7" fill="#f0e7d4" stroke="${OL}" stroke-width="0.8"/><ellipse cx="14" cy="12.5" rx="2.2" ry="1.7" fill="#dfe8c0" stroke="${OL}" stroke-width="0.8"/>`;
  I.fishing_rod = `<path d="M5 20 L19 5" stroke="${C.wood}" stroke-width="2.2" stroke-linecap="round"/><path d="M19 5 L18 12" stroke="#cdd6dd" stroke-width="0.8"/><path d="M18 12 q2 1 0 3" fill="none" stroke="${OL}" stroke-width="1.2"/><circle cx="8" cy="17" r="1.6" fill="${C.gold}" stroke="${OL}" stroke-width="0.8"/>`;
  I.lobster_pot = `<path d="M5 9 H19 L17 20 H7 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 9 L9 20 M12 9 L12 20 M16 9 L15 20" stroke="${C.woodDk}" stroke-width="0.9"/><path d="M6 13 H18 M6.5 16.5 H17.5" stroke="${C.woodDk}" stroke-width="0.9"/><ellipse cx="12" cy="9" rx="7" ry="2" fill="${C.woodHi}" stroke="${OL}" stroke-width="1"/>`;
  I.harpoon = `<path d="M12 21 L12 7" stroke="${C.wood}" stroke-width="2" stroke-linecap="round"/><path d="M12 7 L12 2 M8 7 Q8 3 12 3 M16 7 Q16 3 12 3" fill="none" stroke="${C.steel}" stroke-width="1.6" stroke-linecap="round"/><path d="M8 7 L7 5 M16 7 L17 5" stroke="${C.steelHi}" stroke-width="1.2" stroke-linecap="round"/>`;
  I.laksa = `<path d="M3.5 11 C3.5 17 20.5 17 20.5 11 Z" fill="#d8552e" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <ellipse cx="12" cy="11" rx="8.5" ry="2.6" fill="#e8804a" stroke="${OL}" stroke-width="1"/>
    <path d="M7 10 C10 9 14 9 17 10" stroke="#f4d9a0" stroke-width="1.4" fill="none"/><circle cx="14" cy="10.4" r="1" fill="#a01f1f"/>`;
  I.satay = `<rect x="3" y="14" width="17" height="1.6" rx="1" fill="${C.wood}" transform="rotate(-18 12 14)"/>
    <g fill="${C.meat}" stroke="${OL}" stroke-width="1"><rect x="8" y="5.5" width="4.2" height="3.4" rx="1.4"/><rect x="9.6" y="9" width="4.2" height="3.4" rx="1.4"/><rect x="11.2" y="12.5" width="4.2" height="3.4" rx="1.4"/></g>`;
  I.nasi_lemak = `<path d="M3 13 C3 17 21 17 21 13 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M8 6 C6 11 18 11 16 6 C15 9 9 9 8 6Z" fill="#f7f4ea" stroke="${OL}" stroke-width="1"/>
    <circle cx="8" cy="12" r="1.3" fill="#c0392b"/><circle cx="16.5" cy="12" r="1.3" fill="${C.leaf}"/><rect x="10.6" y="10.6" width="3" height="2.4" rx="1" fill="${C.meat}"/>`;
  I.mithril_scimitar = scim(mith, mithHi);
  I.adamant_scimitar = scim(adam, adamHi);
  I.rune_scimitar = scim(rune, runeHi);
  I.steel_full_helm = helm(C.steel, C.steelHi);
  I.steel_platebody = plate(C.steel, C.steelHi);
  I.steel_kiteshield = shield(C.steel, C.steelHi);
  I.mithril_full_helm = helm(mith, mithHi);
  I.mithril_platebody = plate(mith, mithHi);
  I.rune_full_helm = helm(rune, runeHi);
  I.rune_platebody = plate(rune, runeHi);
  I.rune_kiteshield = shield(rune, runeHi);
  I.merlion_blade = scim('#e6f3f7', '#ffffff');
  I.merlion_amulet = `<path d="M7 5 C7 9 17 9 17 5" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
    <circle cx="12" cy="15" r="5" fill="${rune}" stroke="${OL}" stroke-width="1.1"/><circle cx="10.4" cy="13.4" r="1.6" fill="${runeHi}"/>`;
  I.warlord_cape = `<path d="M8 4 L16 4 L19 20 L12 17 L5 20 Z" fill="#6a1f1f" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M8 4 C10 7 14 7 16 4" fill="none" stroke="${C.goldDk}" stroke-width="1.4"/><path d="M12 6 L12 16" stroke="#8a2a2a" stroke-width="1"/>`;
  I.boar_tusk = `<path d="M7 5 C7 9 17 9 17 5" fill="none" stroke="${C.gold}" stroke-width="1.6"/>
    <path d="M12 10 C9 12 9 18 12 20 C12 16 13 13 14 11 C13.5 10 12.5 10 12 10 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>`;

  // ---- builders for generated equipment tiers ----
  const legs = (col, hi) => `<path d="M7 4 L17 4 L17 8 L13 20 L11 20 L12 10 L11 20 L9 20 L7 8 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><rect x="7" y="4" width="10" height="2.4" rx="1" fill="${hi}" opacity=".7"/><rect x="6.6" y="6.4" width="10.8" height="1.6" rx="0.8" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.5"/><circle cx="9.4" cy="12" r="0.9" fill="${hi}"/><circle cx="14.6" cy="12" r="0.9" fill="${hi}"/>`;
  const mace = (col, hi) => `<rect x="10.8" y="9" width="2.4" height="12" rx="1.1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><circle cx="12" cy="19.6" r="1.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.7"/><circle cx="12" cy="6" r="4.6" fill="${col}" stroke="${OL}" stroke-width="1.1"/><g fill="${col}" stroke="${OL}" stroke-width=".8"><rect x="11" y="0.4" width="2" height="3"/><rect x="11" y="8.6" width="2" height="3"/><rect x="6.4" y="5" width="3" height="2"/><rect x="14.6" y="5" width="3" height="2"/></g><circle cx="10.4" cy="4.4" r="1.4" fill="${hi}"/>${glint(10.2, 4.2, 0.6)}`;
  const longsword = (col, hi) => `<rect x="10.8" y="14" width="2.4" height="6" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><circle cx="12" cy="20.4" r="1.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.7"/><rect x="7.5" y="13" width="9" height="2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/><path d="M12 2 L14 13 L10 13 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 2.8 L14 13 L12 13 Z" fill="rgba(34,48,74,0.16)"/><path d="M12 3 L12.7 12 L12 12 Z" fill="${hi}"/><path d="M12 3.4 L12 12" stroke="rgba(255,255,255,0.85)" stroke-width="0.6"/>${glint(11.7, 5)}`;
  const battleaxe = (col, hi) => `<rect x="11" y="4" width="2.4" height="17" rx="1.1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><path d="M11 5 C5 5 4 9 5 13 C8 11 11 11 11 11 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M13.4 5 C19 5 20 9 19 13 C16 11 13.4 11 13.4 11 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M6 7 C8 6 10 6 11 7 M18 7 C16 6 14 6 13.4 7" stroke="${hi}" stroke-width="1" fill="none"/><circle cx="12.2" cy="11.5" r="1.1" fill="${C.gold}" stroke="${OL}" stroke-width="0.6"/>${glint(7.4, 7.4, 0.6)}${glint(17, 7.4, 0.6)}`;
  const warhammer = (col, hi) => `<rect x="10.8" y="7" width="2.4" height="14" rx="1.1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><rect x="6" y="3" width="12" height="6.5" rx="1.6" fill="${col}" stroke="${OL}" stroke-width="1.1"/><rect x="7" y="4" width="10" height="1.8" rx="1" fill="${hi}"/><circle cx="7.6" cy="7.4" r="0.7" fill="${hi}"/><circle cx="16.4" cy="7.4" r="0.7" fill="${hi}"/>${glint(8.4, 4.7, 0.6)}`;
  const twohander = (col, hi) => `<rect x="10.6" y="15" width="2.8" height="6" rx="1.2" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><circle cx="12" cy="21" r="1.5" fill="${C.gold}" stroke="${OL}" stroke-width="0.7"/><rect x="6" y="13.6" width="12" height="2.2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/><path d="M12 1 L15 13 L9 13 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 2 L15 13 L12 13 Z" fill="rgba(34,48,74,0.16)"/><path d="M12 2.5 L13 12 L12 12 Z" fill="${hi}"/><path d="M12 2.6 L12 12" stroke="rgba(255,255,255,0.85)" stroke-width="0.7"/>${glint(11.6, 4.5)}`;
  const gloves = (col, hi) => `<path d="M7 8 L7 4 L9 4 L9 7 L10 7 L10 3 L12 3 L12 7 L13 7 L13 4 L15 4 L15 9 C15 13 13 15 11 15 C9 15 7 13 7 10 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><g fill="${hi}"><circle cx="8.5" cy="6" r="0.7"/><circle cx="11" cy="5.5" r="0.7"/><circle cx="13.5" cy="6" r="0.7"/></g><rect x="7" y="14" width="8" height="4" rx="1.4" fill="${hi}" stroke="${OL}" stroke-width="1"/>`;
  const boots = (col, hi) => `<path d="M8 4 L12 4 L12 13 L18 13 C19 13 19 18 18 18 L8 18 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><rect x="8" y="16" width="11" height="2.6" rx="1" fill="${hi}" opacity=".6"/><rect x="8.4" y="5" width="3.2" height="1.4" rx="0.6" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.5"/>`;
  const ringIcon = (col, hi) => `<circle cx="12" cy="14" r="6" fill="none" stroke="${col}" stroke-width="2.6"/><path d="M12 8 L15 4 L9 4 Z" fill="${hi}" stroke="${OL}" stroke-width="1"/>`;
  const capeIcon = (col, hi) => `<path d="M8 4 L16 4 L19 20 L12 17 L5 20 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M8 4 C10 7 14 7 16 4" fill="none" stroke="${hi}" stroke-width="1.4"/>`;

  const dragon = '#c0392b', dragonHi = '#e8543f';
  export const METAL_PAL = { bronze: [C.bronze, C.bronzeHi], iron: [C.iron, C.ironHi], steel: [C.steel, C.steelHi], mithril: [mith, mithHi], adamant: [adam, adamHi], rune: [rune, runeHi], dragon: [dragon, dragonHi],
    // Endgame metals
    obsidian: ['#2e2a3a', '#6a5a8a'], orichalcum: ['#d08a3a', '#f5c27a'], jade: ['#2f9a6a', '#8fe0b8'],
    starmetal: ['#3a4a8a', '#9ab0ff'], celestial: ['#e8e2ff', '#ffffff'], eternal: ['#f5b82e', '#fff1b8'], empyrean: ['#9477d5', '#e3d7ff'] };
  // Newer weapon families: spear, claws, katana, halberd.
  const spear = (col, hi) => `<path d="M5 21 L16.5 6.5" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M5 21 L16.5 6.5" stroke="${C.wood}" stroke-width="1.8" stroke-linecap="round"/><path d="M15 8 L20 2 L19.2 8.6 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M16.2 7.4 L19.4 3.4 L18.9 7.6 Z" fill="${hi}"/><rect x="13.4" y="8.2" width="3.4" height="1.6" rx="0.7" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.6" transform="rotate(-52 15 9)"/>${glint(18.4, 4.2, 0.6)}`;
  const claws = (col, hi) => `<rect x="5" y="14" width="13" height="5" rx="2.2" fill="${C.wood}" stroke="${OL}" stroke-width="1.1"/><rect x="5.6" y="14.6" width="11.8" height="1.4" rx="0.7" fill="${C.goldDk}"/>${[7, 11.5, 16].map((x) => `<path d="M${x - 1.6} 14.4 C${x - 1.6} 9 ${x + 0.6} 5 ${x + 3} 2.6 C${x + 1.4} 6 ${x + 1.4} 10 ${x + 1.4} 14.4 Z" fill="${col}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><path d="M${x - 0.4} 13.6 C${x - 0.4} 9.6 ${x + 0.8} 6.4 ${x + 2.4} 4" fill="none" stroke="${hi}" stroke-width="0.8"/>`).join('')}`;
  const katana = (col, hi) => `<path d="M6 19 C9 13 13 7 19.5 2.5 C18 6 14 12 8.4 19.8 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 18.6 C11 13 14.6 8 19 3.4" fill="none" stroke="${hi}" stroke-width="0.8"/><ellipse cx="7.2" cy="19.4" rx="2.6" ry="1.5" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.9" transform="rotate(-50 7.2 19.4)"/><path d="M6.4 20.2 L3.6 23" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M6.4 20.2 L3.6 23" stroke="#3a2a4a" stroke-width="1.6" stroke-linecap="round"/>${glint(16.6, 5.4, 0.6)}`;
  const halberd = (col, hi) => `<rect x="11" y="2" width="2.2" height="20" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><path d="M13.2 4.5 C19 4 20.5 8 19.5 12 C17 10.4 15 10.2 13.2 10.6 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M14.4 5.6 C17.6 5.4 19 7.4 18.8 10" fill="none" stroke="${hi}" stroke-width="0.9"/><path d="M11 6 L7.4 7.6 L11 9 Z" fill="${col}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M12.1 0.6 L13.6 3 L10.6 3 Z" fill="${col}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>${glint(17.6, 6.4, 0.6)}`;
  const plateskirt = (col, hi) => `<path d="M8 4 L16 4 L19 19 L5 19 Z" fill="${col}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><rect x="7.6" y="4" width="8.8" height="2.4" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.6"/><path d="M10 7 L9 18.6 M14 7 L15 18.6 M12 7 L12 18.6" stroke="rgba(34,48,74,0.18)" stroke-width="0.9"/><path d="M8.6 7 L6.4 18" stroke="${hi}" stroke-width="1"/>`;
  const buckler = (col, hi) => `<circle cx="12" cy="12" r="8" fill="${col}" stroke="${OL}" stroke-width="1.2"/><circle cx="12" cy="12" r="5.6" fill="none" stroke="${hi}" stroke-width="1" opacity=".8"/><circle cx="12" cy="12" r="2.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.8"/><path d="M7 8.6 A6 6 0 0 1 10.4 5.6" fill="none" stroke="#fff" stroke-width="1" opacity=".8"/>`;
  // Newer classes: a flintlock pistol (Pistoler), a four-point throwing star
  // (Ninja) and a merchant's cane with a metal knob.
  const pistol = (col, hi) => `<path d="M3 8 L17 8 L19 6.6 L21 6.6 L21 10.6 L11 10.6 L9.6 12.6 L10.6 19 L6 19 L5 12 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M4.2 9 L17.4 9" stroke="${hi}" stroke-width="0.9"/><path d="M5.8 12.6 L6.6 18.2 L9.6 18.2 L8.9 12.6 Z" fill="${C.wood}" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/><circle cx="11.6" cy="13.6" r="1.5" fill="none" stroke="${OL}" stroke-width="0.9"/>${glint(18.8, 7.6, 0.6)}`;
  const shuriken = (col, hi) => `<path d="M12 1.6 L14 10 L22.4 12 L14 14 L12 22.4 L10 14 L1.6 12 L10 10 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 3.6 L13.2 10.8 M20.4 12 L13.2 13.2" stroke="${hi}" stroke-width="0.9"/><circle cx="12" cy="12" r="2" fill="${C.cream}" stroke="${OL}" stroke-width="0.9"/>${glint(13.4, 6, 0.6)}`;
  const cane = (col, hi) => `<path d="M8 21.5 L15.6 6.4" stroke="${OL}" stroke-width="3.2" stroke-linecap="round"/><path d="M8 21.5 L15.6 6.4" stroke="${C.wood}" stroke-width="2" stroke-linecap="round"/><circle cx="16.4" cy="4.8" r="3" fill="${col}" stroke="${OL}" stroke-width="1.1"/><path d="M15 3.6 A2 2 0 0 1 17.4 3" fill="none" stroke="${hi}" stroke-width="0.9"/><rect x="13.4" y="8.4" width="3.2" height="1.6" rx="0.7" fill="${col}" stroke="${OL}" stroke-width="0.6" transform="rotate(63 15 9.2)"/>${glint(17.2, 3.8, 0.6)}`;
  // A long sniper rifle with a scope (Sniper).
  const rifle = (col, hi) => `<path d="M2 15.5 L8 13.2 L21.6 7.6 L22.4 9.2 L9.4 15 L8.6 18.6 L4.6 19.6 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 12.6 L22.2 6.8" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/><path d="M8 12.6 L22.2 6.8" stroke="${OL}" stroke-width="0.5" opacity=".5"/><rect x="10.2" y="7.4" width="6.4" height="2.4" rx="1.1" transform="rotate(-22 13.4 8.6)" fill="${col}" stroke="${OL}" stroke-width="0.9"/><path d="M11.4 7.8 L15.2 6.3" stroke="${hi}" stroke-width="0.7"/>`;
  const tackleBox = (col, hi) => `
    <path d="M7 10 V7 Q7 4.5 9.5 4.5 H14.5 Q17 4.5 17 7 V10" fill="none" stroke="${OL}" stroke-width="2.8"/>
    <path d="M7 10 V7 Q7 4.5 9.5 4.5 H14.5 Q17 4.5 17 7 V10" fill="none" stroke="${hi}" stroke-width="1.3"/>
    <rect x="3" y="11" width="18" height="9" rx="2.2" fill="${col}" stroke="${OL}" stroke-width="1.2"/>
    <rect x="3" y="9" width="18" height="4.2" rx="1.2" fill="${hi}" stroke="${OL}" stroke-width="1.2"/>
    <path d="M8.5 15.8 Q11.3 13.7 14.7 15.8 Q11.3 18.1 8.5 15.8 Z M8.5 15.8 L6.5 14.8 V16.9 Z" fill="${hi}"/>
  `;
  const WBUILD = { dagger: blade, sword: blade, scimitar: scim, mace, longsword, battleaxe, warhammer, '2h_sword': twohander, spear, claws, katana, halberd,
    pistol, shuriken, cane, rifle,
    orb: (c, hi) => ringIcon(hi, c), fan: capeIcon,
    knuckles: gloves, monk_gloves: gloves, censer: (c, hi) => ringIcon(hi, c) };
  const ABUILD = { med_helm: helm, full_helm: helm, chainbody: plate, platebody: plate, platelegs: legs, sq_shield: shield, kiteshield: shield, gauntlets: gloves, boots, plateskirt, buckler,
    scout_hood: helm, scout_jerkin: plate, scout_breeches: legs,
    scout_boots: boots, scout_gloves: gloves, hide_boots: boots, hide_vambraces: gloves, mage_boots: boots, mage_gloves: gloves, quiver: shield, tackle_box: tackleBox };
  for (const m of Object.keys(METAL_PAL)) {
    const [c, hi] = METAL_PAL[m];
    for (const t of Object.keys(WBUILD)) { const id = `${m}_${t}`; if (!I[id]) I[id] = WBUILD[t](c, hi); }
    for (const t of Object.keys(ABUILD)) { const id = `${m}_${t}`; if (!I[id]) I[id] = ABUILD[t](c, hi); }
  }
  // accessories & new boss uniques
  I.amulet_of_strength = I.amulet_of_power;
  I.amulet_of_glory = I.amulet_of_power;
  I.ring_of_kampong = ringIcon(C.gold, C.goldHi);
  I.ring_of_might = ringIcon('#c0432a', '#e08a5a');
  // Crafted jewelry, pottery & tools
  I.gold_ring = ringIcon(C.gold, C.goldHi);
  I.sapphire_ring = ringIcon('#3a6fd8', '#7aa6ff');
  I.gold_amulet = I.amulet_of_power;
  I.sapphire_amulet = I.amulet_of_power;
  I.emerald_amulet = I.amulet_of_power;
  I.ruby_amulet = I.amulet_of_power;
  I.diamond_amulet = I.amulet_of_power;
  // Pearl jewellery and prayer accessories
  I.holy_beads = I.temple_pendant = I.starlit_pendant = I.pearl_amulet = I.amulet_of_power;
  const rewardGear = [
    ...[...CRAFTED_ACCESSORIES, ...RESTORED_ACCESSORIES, ...TEXTILE_ACCESSORIES].map(([id, , slot]) => [id, slot]),
    ...Object.values({ ...BOSS_REWARDS, ...SUMMIT_REWARDS, ...OUTPOST_REWARDS }).flat().map(({ id, equip }) => [id, equip.slot]),
    ...Object.entries(RAID_TREASURES).map(([id, item]) => [id, item.equip.slot]),
    ...CHAMPION_GEAR.map(({ id, slot }) => [id, slot]),
  ];
  const rewardFallback = {
    ring: I.gold_ring, amulet: I.amulet_of_power, cape: capeIcon(C.coral, C.gold),
    head: helm(C.gold, C.goldHi), hands: gloves(C.bronze, C.bronzeHi), feet: boots(C.fishDk, C.fishHi),
    body: plate(C.steel, C.steelHi), weapon: blade(C.steel, C.steelHi),
  };
  for (const [id, slot] of rewardGear) {
    I[id] = rewardFallback[slot];
  }
  I.ring_of_devotion = ringIcon(C.gold, '#ffffff'); I.ring_of_serenity = ringIcon('#2f9e6e', '#ffffff'); I.pearl_ring = ringIcon('#c8ccd4', '#ffffff');
  I.pilgrim_cape = capeIcon('#8a6a3a', '#d8b878'); I.lantern_cape = capeIcon('#c0392b', '#f5b82e');
  I.granite_shield = shield('#9a948a', '#c4c0b8');
  I.emerald_ring = ringIcon('#2f9e6e', '#6fd0a0');
  I.ruby_ring = ringIcon('#c0392b', '#e87a6a');
  I.diamond_ring = ringIcon('#bcd6e8', '#ffffff');
  I.granite_helm = helm('#9a948a', '#c4c0b8');
  I.granite_legs = legs('#9a948a', '#c4c0b8');
  I.granite_body = plate('#9a948a', '#c4c0b8');
  I.granite_maul = warhammer('#9a948a', '#c4c0b8');
  // Cultural capes
  I.batik_cape = capeIcon('#8a5a2a', '#d8a04a');
  I.songket_cape = capeIcon('#7a1f2a', '#e6b34a');
  // Cooking herbs & ingredients
  I.chilli = `<path d="M9 6 C14 7 16 13 12 18 C9 21 6 18 7 14 C8 10 6 7 9 6 Z" fill="#c83a2a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 6 C9 4 12 3 13 4" fill="none" stroke="${C.leafDk}" stroke-width="1.6" stroke-linecap="round"/><path d="M10 9 C9 12 9 15 10 17" stroke="#e87a5a" stroke-width="1" fill="none" opacity=".6"/>`;
  I.galangal = `<path d="M5 13 C5 10 8 9 10 11 C12 9 16 9 17 12 C19 13 19 17 16 17 C14 19 10 19 8 17 C5 17 4 15 5 13 Z" fill="#e8d8b0" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M10 11 C10 14 11 16 12 17 M14 11 C14 14 13 16 13 17" stroke="${C.woodDk}" stroke-width="0.8" opacity=".5" fill="none"/><circle cx="8" cy="13" r="0.8" fill="#caa15a"/>`;
  I.lemongrass = `<g stroke="${OL}" stroke-width="1" stroke-linejoin="round"><path d="M11 21 C9 14 9 7 11 3 C12 7 12 14 12 21 Z" fill="#9ab05a"/><path d="M13 21 C13 14 14 8 16 4 C16 9 15 15 14 21 Z" fill="#aac06a"/></g>`;
  I.pandan_leaves = `<g stroke="${OL}" stroke-width="1" stroke-linejoin="round"><path d="M12 21 C9 15 8 8 10 3 C12 8 13 15 13 21 Z" fill="#2f8a4a"/><path d="M13 21 C14 15 16 9 18 5 C17 11 16 16 15 21 Z" fill="#3c9e5a"/></g><path d="M11 6 C11 12 11.5 17 12 20" stroke="#1c6e3a" stroke-width="0.7" fill="none" opacity=".6"/>`;
  I.turmeric = `<path d="M5 14 C5 11 8 10 10 12 C13 9 17 11 17 14 C18 16 16 18 14 17 C11 19 8 18 7 16 C5 16 4 15 5 14 Z" fill="#e0a23a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M10 12 C10 14 10 16 11 17" stroke="#a86a1a" stroke-width="0.8" opacity=".6" fill="none"/><circle cx="14" cy="14" r="0.8" fill="#ffd773"/>`;
  I.molten_glass = `<path d="M7 14 Q7 19 12 19 Q17 19 17 14 Q17 9 12 8 Q7 9 7 14 Z" fill="#bfe3ff" stroke="${OL}" stroke-width="1" opacity=".9"/><circle cx="10" cy="13" r="1.6" fill="#fff" opacity=".8"/>`;
  I.vial = `<path d="M10 3 H14 V8 L16 16 Q16 20 12 20 Q8 20 8 16 L10 8 Z" fill="#bfe3ff" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 14 Q12 12 15 14 L16 16.5 Q16 20 12 20 Q8 20 8 16.5 Z" fill="#7ac0e8" opacity=".8"/><rect x="9.5" y="2" width="5" height="2" rx="0.8" fill="${C.wood}" stroke="${OL}" stroke-width="0.8"/>`;
  I.glass_orb = `<circle cx="12" cy="13" r="6.5" fill="#bfe3ff" stroke="${OL}" stroke-width="1.1" opacity=".92"/><circle cx="9.6" cy="10.6" r="2.2" fill="#ffffff" opacity=".85"/>`;
  I.lantern = `<rect x="8" y="6" width="8" height="11" rx="1.5" fill="#ffe79a" stroke="${OL}" stroke-width="1.1"/><rect x="7" y="4.5" width="10" height="2.5" rx="1" fill="${C.gold}" stroke="${OL}" stroke-width="1"/><rect x="8.5" y="16.5" width="7" height="2" rx="0.8" fill="${C.gold}" stroke="${OL}" stroke-width="1"/><path d="M10 8 L10 15 M14 8 L14 15" stroke="${C.goldDk}" stroke-width="0.9"/>`;
  I.jug = `<path d="M9 5 H15 Q16 5 16 7 L17 17 Q17 20 12 20 Q7 20 7 17 L8 7 Q8 5 9 5 Z" fill="#c9603a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M16 8 Q20 9 19 13 Q18 15 16 14" fill="none" stroke="${OL}" stroke-width="1.4"/>`;
  I.pie_dish = `<ellipse cx="12" cy="13" rx="8" ry="4.5" fill="#caa15a" stroke="${OL}" stroke-width="1.1"/><ellipse cx="12" cy="12" rx="8" ry="4.5" fill="#e0bd86" stroke="${OL}" stroke-width="1.1"/><ellipse cx="12" cy="12" rx="5.5" ry="2.8" fill="#b88a4a"/>`;
  // Combination dishes
  const pieFood = (col) => `<ellipse cx="12" cy="14" rx="8" ry="4.5" fill="#c9a05a" stroke="${OL}" stroke-width="1.1"/><path d="M5 13 Q12 7 19 13 Q12 16 5 13 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M8.5 11 L9.5 13 M12 10.5 L12 13 M15.5 11 L14.5 13" stroke="${OL}" stroke-width="0.8"/>`;
  const bowlFood = (col) => `<path d="M4 11 Q12 21 20 11 Z" fill="#c9a06a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="12" cy="11" rx="8" ry="2.6" fill="${col}" stroke="${OL}" stroke-width="1"/><ellipse cx="12" cy="11" rx="4" ry="1.2" fill="#fff" opacity=".35"/>`;
  I.meat_pie = pieFood('#b8743a');
  I.fish_pie = pieFood('#8ab0c8');
  I.laksa = bowlFood('#d8623a');
  I.seafood_stew = bowlFood('#b0793a');
  I.seafood_platter = `<rect x="3" y="9" width="18" height="9" rx="3" fill="#2a2a32" stroke="${OL}" stroke-width="1.1"/><ellipse cx="8" cy="12" rx="3" ry="2" fill="#e05a2a"/><circle cx="14" cy="12.5" r="2.2" fill="#7fb6dd"/><ellipse cx="17" cy="15" rx="2.4" ry="1.4" fill="#e8b366"/>`;
  I.chisel = `<rect x="10.5" y="3" width="3" height="11" rx="1" fill="${C.steel}" stroke="${OL}" stroke-width="1"/><path d="M10.5 14 L13.5 14 L12 19 Z" fill="${C.steelHi}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><rect x="10" y="2" width="4" height="3" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/>`;
  I.pot = `<path d="M7 9 Q6 19 12 20 Q18 19 17 9 Z" fill="${C.meat}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="12" cy="9" rx="5.5" ry="2" fill="#d8825a" stroke="${OL}" stroke-width="1"/>`;
  I.bowl = `<path d="M5 11 Q12 20 19 11 Z" fill="#c9a06a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="12" cy="11" rx="7" ry="2.2" fill="#e0bd86" stroke="${OL}" stroke-width="1"/>`;
  I.fire_cape = capeIcon('#d8552e', '#f5a623');
  I.garuda_wings = capeIcon('#caa15a', '#f0d99a');
  I.tiger_fang = scim('#e8a23a', '#ffd773');
  I.leviathan_trident = `<rect x="11" y="10" width="2" height="11" rx="1" fill="${C.wood}" stroke="${OL}" stroke-width="1"/><path d="M6 3 L6 9 M12 2 L12 9 M18 3 L18 9" stroke="${rune}" stroke-width="2.2" stroke-linecap="round"/><path d="M5 9 L19 9 L18 11 L6 11 Z" fill="${rune}" stroke="${OL}" stroke-width="1"/>`;
  I.hydra_leather = plate('#3f7a4a', '#5fa06a');
  I.treant_shield = shield('#5a7a3a', '#7aa04a');
  I.megalodon_jaw = `<path d="M4 14 Q12 2 20 14 Q12 10 4 14 Z" fill="#dfe7ec" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M6 13 L7.5 17 L9 13 L10.5 17 L12 13 L13.5 17 L15 13 L16.5 17 L18 13" fill="#fff" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>`;
  I.phantom_robe = plate('#4a5a7a', '#7a8ab0');
  I.djinn_lamp = `<path d="M4 16 Q4 12 11 12 L20 12 Q21 12 20.5 13.5 L18 16 Z" fill="${C.gold}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="11" cy="12" rx="6" ry="2.6" fill="${C.goldHi}" stroke="${OL}" stroke-width="1"/><path d="M16 11 Q19 7 16 4" fill="none" stroke="#8a96e8" stroke-width="2" stroke-linecap="round" opacity=".8"/><circle cx="15.5" cy="3.5" r="1.4" fill="#bcd0ff"/>`;
  I.revenant_cape = capeIcon('#5a4a6a', '#8a7aa0');
  I.trades_cape = capeIcon('#2f9e6e', '#5fd0a0');     // jade — Master of Trades
  I.champions_cape = capeIcon('#e6b34a', '#ffd773');  // gold — Champion of Singapore
  I.shadow_cloak = capeIcon('#2a2336', '#5a4a72');    // shadow — corruption reward
  I.blessed_halo = `<ellipse cx="12" cy="8" rx="7.5" ry="3" fill="none" stroke="${C.goldHi}" stroke-width="2.6"/><ellipse cx="12" cy="8" rx="7.5" ry="3" fill="none" stroke="${C.gold}" stroke-width="1"/><path d="M6.5 13 Q12 22 17.5 13" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round" opacity=".85"/>`;
  I.seraph_blade = scim('#fff0bf', '#ffffff');  // radiant — Lion of Light
  I.void_blade = scim('#4a3a6a', '#9a7ac8');    // dark — Shadow Sovereign
  I.mark_of_grace = `<path d="M5 19 C5 9 11 4 19 4 C19 13 12 19 5 19 Z" fill="${C.jade}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M6.5 17.5 L16 8" fill="none" stroke="${C.jadeHi}" stroke-width="1.3" stroke-linecap="round"/><path d="M9 15 L13.5 12 M9.5 12.5 L13 10" stroke="${C.jadeDk}" stroke-width="1" stroke-linecap="round"/>`;
  // Clue scrolls (rolled parchment, ribbon tinted by tier) & reward caskets (chest).
  const scrollIcon = (ribbon) => `
    <rect x="6" y="4" width="12" height="16" rx="1.5" fill="${C.cream}" stroke="${OL}" stroke-width="1.1"/>
    <path d="M6 7 H18 M6 16 H18" stroke="${C.woodDk}" stroke-width="0.8" opacity=".5"/>
    <path d="M9 10 H15 M9 12 H14 M9 14 H15" stroke="${C.woodDk}" stroke-width="0.9" opacity=".7"/>
    <rect x="4.5" y="9" width="15" height="3" rx="1" fill="${ribbon}" stroke="${OL}" stroke-width="0.9"/>`;
  const casketIcon = (lid) => `
    <rect x="4" y="11" width="16" height="9" rx="1.5" fill="${C.wood}" stroke="${OL}" stroke-width="1.1"/>
    <path d="M4 12 Q4 6 12 6 Q20 6 20 12 Z" fill="${lid}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <rect x="10.5" y="12" width="3" height="5" rx="0.6" fill="${C.gold}" stroke="${OL}" stroke-width="0.8"/>
    <circle cx="12" cy="14" r="0.9" fill="${C.goldDk}"/>`;
  I.clue_scroll_easy = scrollIcon(C.jade);
  I.clue_scroll_medium = scrollIcon('#2f7bbf');
  I.clue_scroll_hard = scrollIcon(C.coral);
  I.reward_casket_easy = casketIcon('#3c7a4a');
  I.reward_casket_medium = casketIcon('#2f6fa0');
  I.reward_casket_hard = casketIcon('#9a3a4a');
  // quest & special rewards
  I.tiger_kris = scim('#d8a23a', '#ffd773');
  I.cursed_cutlass = scim('#3a5a4a', '#6a9a7a');
  I.kampong_gauntlets = gloves('#2f7a6a', '#4fb0a0');
  I.dragonhide_vambraces = gloves('#3f7a4a', '#5fa06a');
  I.champions_helm = helm('#caa15a', C.goldHi);
  I.island_aegis = shield('#2f6e8a', '#5aa0c4');
  I.merdeka_medallion = `<path d="M9 4 Q12 1.5 15 4" fill="none" stroke="${C.gold}" stroke-width="1.4"/><circle cx="12" cy="14" r="7.4" fill="#c0392b" stroke="${OL}" stroke-width="1.2"/><path d="M14.6 10.5 A4 4 0 1 0 14.6 17.5 A3.1 3.1 0 1 1 14.6 10.5 Z" fill="#fff"/><g fill="#fff"><circle cx="14.1" cy="11.7" r="0.6"/><circle cx="15.4" cy="13" r="0.6"/><circle cx="15.4" cy="15" r="0.6"/><circle cx="14.1" cy="16.3" r="0.6"/><circle cx="13.3" cy="14" r="0.6"/></g>`;
  I.slayer_helmet = `<path d="M5 14 C5 7 19 7 19 14 L18 18 L6 18 Z" fill="#3a3a40" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M7 16 C7 12 17 12 17 16 L17 19 L14 19 L14 17 L13 19 L11 19 L10 17 L10 19 L7 19 Z" fill="#e8e2d0" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><circle cx="10" cy="15" r="1.4" fill="#c0392b"/><circle cx="14" cy="15" r="1.4" fill="#c0392b"/>`;
  I.slayer_ring = ringIcon('#3a3a40', '#c0392b');
  const gemIcon = (col, hi) => `<path d="M6 9 L9 5 L15 5 L18 9 L12 20 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 5 L12 9 L15 5 M6 9 L18 9 M12 9 L12 20" stroke="${OL}" stroke-width=".7" opacity=".4" fill="none"/><path d="M9 5 L12 9 L6 9 Z" fill="${hi}" opacity=".7"/><path d="M13.4 10 L14.2 11.4 L15.6 12.2 L14.2 13 L13.4 14.4 L12.6 13 L11.2 12.2 L12.6 11.4 Z" fill="#fff" opacity=".85"/>`;
  I.sapphire = gemIcon('#3a6ad8', '#8aa6f0');
  I.emerald = gemIcon('#2fa05a', '#7fe0a0');
  I.ruby = gemIcon('#c83b4a', '#f08a96');
  I.diamond = gemIcon('#bfe6ee', '#ffffff');

  // ---- Ranged & Magic gear ----
  const bowIcon = (col) => `<path d="M7 3 C16 6 16 18 7 21" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/><path d="M7 3 L7 21" stroke="#e8e0c8" stroke-width="1"/><path d="M8 12 L19 12" stroke="${C.cream}" stroke-width="1.1"/><path d="M16 9 L20 12 L16 15" fill="none" stroke="${C.iron}" stroke-width="1.3" stroke-linejoin="round"/>`;
  const arrowIcon = (col) => `<path d="M4 20 L18 6" stroke="${C.wood}" stroke-width="1.8"/><path d="M16 3 L20 4 L19 8 L15 7 Z" fill="${col}" stroke="${OL}" stroke-width="1"/><path d="M3 21 L7 17 M3 21 L7 20 M3 21 L4 17" stroke="${C.cream}" stroke-width="1.1"/>`;
  const staffIcon = (rod, orb) => `<rect x="11" y="7" width="2.4" height="14" rx="1.1" fill="${rod}" stroke="${OL}" stroke-width="1" transform="rotate(8 12 13)"/><path d="M9.5 10 C9 6.5 11 5.5 12.5 6 M18.5 9.5 C19 6 17 5 15.5 5.6" fill="none" stroke="${rod}" stroke-width="1.5" stroke-linecap="round"/><circle cx="14" cy="6" r="4.6" fill="${orb}" stroke="${OL}" stroke-width="1"/><circle cx="14" cy="6" r="4.6" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="0.7"/><circle cx="12.4" cy="4.6" r="1.6" fill="#fff" opacity=".9"/><circle cx="15.8" cy="7.6" r="0.8" fill="rgba(255,255,255,0.55)"/>`;
  const runeIcon = (col) => `<path d="M6 8 L12 4 L18 8 L18 16 L12 20 L6 16 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 7 L12 17 M9 10 L15 14 M15 10 L9 14" stroke="#fff" stroke-width="1" opacity=".7"/>`;
  const hatIcon = (col) => `<path d="M12 2 L17 17 L7 17 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><rect x="5" y="16.4" width="14" height="3.4" rx="1.4" fill="${col}" stroke="${OL}" stroke-width="1"/><circle cx="12" cy="6" r="1.2" fill="#ffe24a"/>`;
  I.shortbow = bowIcon('#7a5530'); I.oak_shortbow = bowIcon('#8a5e33'); I.willow_shortbow = bowIcon('#6e6a3a'); I.maple_shortbow = bowIcon('#6e8a3a'); I.yew_shortbow = bowIcon('#3f5a2a'); I.magic_shortbow = bowIcon('#4a6ad0');
  I.dark_bow = bowIcon('#3a2a4a'); I.crystal_bow = bowIcon('#8fe0f0'); I.twisted_bow = bowIcon('#c8a040');
  I.bronze_arrow = arrowIcon(C.bronze); I.iron_arrow = arrowIcon(C.iron); I.steel_arrow = arrowIcon(C.steel); I.mithril_arrow = arrowIcon(mith); I.adamant_arrow = arrowIcon(adam); I.rune_arrow = arrowIcon(rune);
  I.staff = staffIcon(C.wood, '#cfd6dd'); I.magic_staff = staffIcon('#3a3a55', '#8a96e8'); I.mystic_staff = staffIcon('#2a2a44', mith); I.ancient_staff = staffIcon('#2a1a3a', '#c06ad0');
  I.hide_vest = plate('#8a6a3a', '#b08a5a');
  I.upgrade_stone = I.sapphire; I.upgrade_ward = I.clue_scroll_hard || I.sapphire; I.refine_scroll = I.upgrade_ward;
  I.dragonhide_coif = helm('#3f7a4a', '#5fa06a'); I.dragonhide_body = plate('#3f7a4a', '#5fa06a'); I.dragonhide_chaps = legs('#3f7a4a', '#5fa06a');
  I.air_staff = staffIcon(C.wood, '#bfe8d0'); I.water_staff = staffIcon('#3a4a66', '#6fb6e0'); I.earth_staff = staffIcon(C.wood, '#8a6a3a');
  I.fire_staff = staffIcon('#5a2a1a', '#ef7a23'); I.nature_staff = staffIcon('#4a5a2a', '#5fc06a'); I.chaos_staff = staffIcon('#2a1a3a', '#9a4ad0');
  I.death_staff = staffIcon('#cfc6b0', '#3a3a44'); I.blood_staff = staffIcon('#4a1a1a', '#d02a3a');
  // Longbows: a taller, deeper bow than the shortbows.
  const longbowIcon = (col) => `<path d="M8 1.5 C19 6 19 18 8 22.5" fill="none" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/><path d="M8 1.5 C19 6 19 18 8 22.5" fill="none" stroke="${col}" stroke-width="2.2" stroke-linecap="round"/><path d="M8 1.5 L8 22.5" stroke="#e8e0c8" stroke-width="0.9"/><rect x="13.6" y="10.4" width="3" height="3.2" rx="1" fill="${C.goldDk}" stroke="${OL}" stroke-width="0.6"/>`;
  I.longbow = longbowIcon('#7a5530'); I.oak_longbow = longbowIcon('#8a5e33'); I.willow_longbow = longbowIcon('#6e6a3a');
  I.maple_longbow = longbowIcon('#6e8a3a'); I.yew_longbow = longbowIcon('#3f5a2a'); I.magic_longbow = longbowIcon('#4a6ad0');
  // Wands and tomes.
  const wandIcon = (rod, gem) => `<path d="M5 20 L16 7" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M5 20 L16 7" stroke="${rod}" stroke-width="1.8" stroke-linecap="round"/><path d="M17.5 2 L18.7 5.3 L22 6.5 L18.7 7.7 L17.5 11 L16.3 7.7 L13 6.5 L16.3 5.3 Z" fill="${gem}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><circle cx="16.8" cy="5.6" r="0.8" fill="#fff"/>`;
  I.apprentice_wand = wandIcon(C.wood, '#cfd6dd'); I.teak_wand = wandIcon('#8a5e33', '#8adcf0'); I.mystic_wand = wandIcon('#2a2a44', '#9a8ae8'); I.master_wand = wandIcon('#2a1a3a', '#f5b82e');
  const tomeIcon = (cover, gem) => `<path d="M5 5 C8 4 10 4 12 5.5 C14 4 16 4 19 5 L19 19 C16 18 14 18 12 19.5 C10 18 8 18 5 19 Z" fill="${cover}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 5.5 L12 19.5" stroke="${OL}" stroke-width="1"/><path d="M6.4 6.4 C8.4 5.8 10 5.8 11 6.6" fill="none" stroke="#fff" stroke-width="0.8" opacity=".7"/><circle cx="15.5" cy="11.5" r="2.2" fill="${gem}" stroke="${OL}" stroke-width="0.8"/><circle cx="8.5" cy="11.5" r="2.2" fill="${gem}" stroke="${OL}" stroke-width="0.8"/>`;
  // Endgame ranged and magic gear
  I.jade_bow = bowIcon('#2f9a6a'); I.starmetal_bow = bowIcon('#4a5ab0'); I.celestial_bow = bowIcon('#cfc8ff'); I.eternal_bow = bowIcon('#f5b82e');
  I.dragon_arrow = arrowIcon('#c0392b'); I.jade_arrow = arrowIcon('#2f9a6a'); I.starmetal_arrow = arrowIcon('#7a8ae8'); I.eternal_arrow = arrowIcon('#f5b82e');
  for (const [tier, c, h] of [['starhide', '#3a4a8a', '#7a8ae8'], ['eternalhide', '#a8741a', '#f5c24a']]) {
    I[`${tier}_coif`] = helm(c, h); I[`${tier}_body`] = plate(c, h); I[`${tier}_chaps`] = legs(c, h); I[`${tier}_vambraces`] = gloves(c, h);
  }
  I.jade_staff = staffIcon('#1f5a3a', '#5fd09a'); I.starmetal_staff = staffIcon('#2a2a5a', '#9ab0ff'); I.celestial_staff = staffIcon('#cfc8ff', '#ffffff'); I.eternal_staff = staffIcon('#7a2a12', '#f5b82e');
  for (const [tier, c, h] of [['astral', '#3a2a7a', '#9a8ae8'], ['eternal', '#7a2a12', '#f5b82e']]) {
    I[`${tier}_hat`] = hatIcon(c); I[`${tier}_robe_top`] = plate(c, h); I[`${tier}_robe_bottom`] = legs(c, h);
  }
  // Filling every weapon type's ladder
  I.dragon_longbow = longbowIcon('#c0392b'); I.obsidian_longbow = longbowIcon('#2e2a3a'); I.orichalcum_longbow = longbowIcon('#d08a3a');
  I.jade_longbow = longbowIcon('#2f9a6a'); I.starmetal_longbow = longbowIcon('#4a5ab0'); I.celestial_longbow = longbowIcon('#cfc8ff'); I.eternal_longbow = longbowIcon('#f5b82e');
  I.oak_wand = wandIcon('#8a5e33', '#e8e0c8'); I.maple_wand = wandIcon('#6e8a3a', '#bfe8d0'); I.obsidian_wand = wandIcon('#2e2a3a', '#9a8ae8');
  I.orichalcum_wand = wandIcon('#d08a3a', '#ffe89a'); I.jade_wand = wandIcon('#1f5a3a', '#5fd09a'); I.starmetal_wand = wandIcon('#2a2a5a', '#9ab0ff');
  I.celestial_wand = wandIcon('#cfc8ff', '#ffffff'); I.eternal_wand = wandIcon('#7a2a12', '#f5b82e');
  I.obsidian_staff = staffIcon('#2e2a3a', '#7a5ad0'); I.imperial_staff = staffIcon('#7a1a1a', '#f5b82e');
  I.novice_tome = tomeIcon('#5a7aa8', '#cfe8ff'); I.arcane_tome = tomeIcon('#5a3a7a', '#c890f0'); I.merlion_tome = tomeIcon('#2a6a8a', '#f5b82e');
  // The Dancer: whips (coiled lash + handle) and two dancer outfits.
  const whipIcon = (lash, grip) => `<path d="M6 21 L9.6 15" stroke="${OL}" stroke-width="3.4" stroke-linecap="round"/><path d="M6 21 L9.6 15" stroke="${grip}" stroke-width="2.2" stroke-linecap="round"/><path d="M9.6 15 C12 10 19 13 19 8.5 C19 4.5 13 4 12.5 7.5 C12.2 10 16 10.4 17 8" fill="none" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M9.6 15 C12 10 19 13 19 8.5 C19 4.5 13 4 12.5 7.5 C12.2 10 16 10.4 17 8" fill="none" stroke="${lash}" stroke-width="1.6" stroke-linecap="round"/><circle cx="9.6" cy="15" r="1.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.6"/>`;
  I.leather_whip = whipIcon('#8a5a2b', '#4a2f17'); I.rattan_whip = whipIcon('#c8a160', '#8a6a3a'); I.studded_whip = whipIcon('#6a4a2a', '#c9a84a');
  I.serpent_whip = whipIcon('#3a9a8a', '#1f5a52'); I.coral_whip = whipIcon('#f07a6a', '#a8443a'); I.orchid_whip = whipIcon('#c86ad0', '#4a8a3a');
  I.dragon_whip = whipIcon('#d0402a', '#3a1a12'); I.celestial_whip = whipIcon('#9adcff', '#f5b82e');
  I.astral_whip = whipIcon('#9a8ae8', '#2a1a5a');
  I.jade_whip = whipIcon('#3fb07a', '#1f5a3a'); I.starmetal_whip = whipIcon('#7a8ae8', '#2a2a5a'); I.eternal_whip = whipIcon('#f5b82e', '#7a2a12');
  const DANCER_BUILD = {
    headdress: (c, h) => `<path d="M5 15 C8 11 16 11 19 15 L18 17 C14 15 10 15 6 17 Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 12.4 L10 4 C11 3 13 3 14 4 Z" fill="${h}" stroke="${OL}" stroke-width="0.9"/><path d="M9 13 L6 6 C7 5.4 8 5.6 8.6 6.4 Z M15 13 L18 6 C17 5.4 16 5.6 15.4 6.4 Z" fill="${h}" stroke="${OL}" stroke-width="0.8"/><circle cx="12" cy="13.4" r="1.4" fill="${C.gold}" stroke="${OL}" stroke-width="0.6"/>`,
    dancer_top: (c, h) => `<path d="M6 6 L9 4 C10 6 14 6 15 4 L18 6 L17 14 C14 15.4 10 15.4 7 14 Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M7.4 12.4 C10 13.6 14 13.6 16.6 12.4" fill="none" stroke="${h}" stroke-width="1.2"/><circle cx="12" cy="9" r="1.3" fill="${C.gold}" stroke="${OL}" stroke-width="0.6"/>`,
    dancer_skirt: (c, h) => `<path d="M8.5 4 L15.5 4 L20 19 C16 20.6 8 20.6 4 19 Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><rect x="8.3" y="4" width="7.4" height="2.2" rx="1" fill="${h}" stroke="${OL}" stroke-width="0.6"/><path d="M10 7 C9 11 7.5 15 6.4 19 M14 7 C15 11 16.5 15 17.6 19 M12 7 L12 19.8" stroke="rgba(255,255,255,0.45)" stroke-width="0.8" fill="none"/>`,
    slippers: (c, h) => `<path d="M4 15 C4 12 8 11 12 12 C15 12.6 19 13 20 15 C20 17 17 18 12 18 C7 18 4 17.4 4 15 Z" fill="${c}" stroke="${OL}" stroke-width="1.1"/><circle cx="16.4" cy="13.6" r="1.4" fill="${h}" stroke="${OL}" stroke-width="0.6"/><path d="M5.6 14.6 C8 13.6 10 13.6 12 14" fill="none" stroke="#fff" stroke-width="0.8" opacity=".6"/>`,
    bangles: (c, h) => `<ellipse cx="9.5" cy="12" rx="5" ry="6.4" fill="none" stroke="${OL}" stroke-width="3.2"/><ellipse cx="9.5" cy="12" rx="5" ry="6.4" fill="none" stroke="${c}" stroke-width="2"/><ellipse cx="14.5" cy="12" rx="5" ry="6.4" fill="none" stroke="${OL}" stroke-width="3.2"/><ellipse cx="14.5" cy="12" rx="5" ry="6.4" fill="none" stroke="${h}" stroke-width="2"/>`,
    sash: (c, h) => `<path d="M4 6 C9 9 15 9 20 6 L19 9 C15 11.6 9 11.6 5 9 Z" fill="${c}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 10 C14 14 13 17 15 21 L17.6 19.6 C16 16.4 16.6 13.6 15.6 9.8 Z" fill="${h}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`,
  };
  for (const [tier, c, h] of [['silk', '#ef8ab4', '#ffd6e6'], ['golden', '#f5b82e', '#fff1b8'], ['jade', '#2f9a6a', '#bff0d8'], ['eternal', '#8a3ad0', '#f5d27a']]) {
    for (const [t, fn] of Object.entries(DANCER_BUILD)) I[`${tier}_${t}`] = fn(c, h);
  }
  I.nature_rune = runeIcon('#4f9a3f');
  I.air_rune = runeIcon('#bfe8d0'); I.water_rune = runeIcon('#6fb6e0'); I.earth_rune = runeIcon('#8a6a3a'); I.fire_rune = runeIcon('#ef7a23'); I.mind_rune = runeIcon('#caa15a'); I.chaos_rune = runeIcon('#7a3a8a'); I.death_rune = runeIcon('#3a3a44'); I.blood_rune = runeIcon('#a01a2a');
  I.occult_necklace = `<path d="M9 4 Q12 1.5 15 4" fill="none" stroke="${C.gold}" stroke-width="1.4"/><path d="M12 9 L17 13 L12 21 L7 13 Z" fill="#5b2a8a" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 11 L14.6 13.4 L12 18 L9.4 13.4 Z" fill="#8a5ad0"/><circle cx="12" cy="13.4" r="1" fill="#e0c8ff"/>`;
  I.coif = helm('#7a5530', '#9a734a'); I.leather_chaps = legs('#7a5530', '#9a734a'); I.studded_body = plate('#6a4a2a', '#8a6a3a');
  I.wizard_hat = hatIcon('#2f3a8a'); I.wizard_robe_top = plate('#2f3a8a', '#4a5ad0'); I.wizard_robe_bottom = legs('#2f3a8a', '#4a5ad0');
  I.mystic_hat = hatIcon('#2a2a5a'); I.mystic_top = plate('#3a3a7a', '#6a6ad0'); I.mystic_bottom = legs('#3a3a7a', '#6a6ad0');
  // Legacy fallback for the Sigil of the Twin Pillars.
  I.worthy_sigil = `<path d="M9 4 Q12 1.5 15 4" fill="none" stroke="${C.gold}" stroke-width="1.4"/><circle cx="12" cy="14" r="7.6" fill="#2b5c91" stroke="${OL}" stroke-width="1.2"/><circle cx="12" cy="14" r="6" fill="none" stroke="${C.goldHi}" stroke-width="0.9" opacity="0.8"/><path d="M8.7 18 L8.7 13.4 A3.3 3.3 0 0 1 15.3 13.4 L15.3 18 L13.7 18 L13.7 13.4 A1.7 1.7 0 0 0 10.3 13.4 L10.3 18 Z" fill="#e8eef7"/><rect x="10.7" y="10.4" width="2.6" height="1.1" rx="0.5" fill="#e8eef7"/><rect x="11.45" y="9.3" width="1.1" height="3.3" rx="0.5" fill="#e8eef7"/>`;
  S.ranged = bowIcon('#5a8a3a');
  S.magic = `<path d="M12 2 L14 9 L21 11 L14 13 L12 20 L10 13 L3 11 L10 9 Z" fill="#8a96e8" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`;
  S.slayer = `<path d="M5 11 C5 5 19 5 19 11 C19 14 17 15 16 16 L16 19 L8 19 L8 16 C7 15 5 14 5 11 Z" fill="#e8e2d0" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><circle cx="9.5" cy="11" r="1.8" fill="#2a2a30"/><circle cx="14.5" cy="11" r="1.8" fill="#2a2a30"/><path d="M11 13 L12 15 L13 13 Z" fill="#2a2a30"/><path d="M9 19 L9 17 M11 19 L11 17 M13 19 L13 17 M15 19 L15 17" stroke="${OL}" stroke-width="0.8"/>`;
  // ---- Farming, Herblore, Fletching, Hunter ----
  const seedIcon = (col) => `<path d="M6 6 L18 6 L17 21 L7 21 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M6 6 L8 3 L16 3 L18 6" fill="#d8c8a0" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><circle cx="12" cy="14" r="3.6" fill="${col}" stroke="${OL}" stroke-width="0.9"/><path d="M12 10.4 C12 8.5 13.5 8 14.5 8.2" fill="none" stroke="${C.leafDk}" stroke-width="1.2" stroke-linecap="round"/>`;
  const herbIcon = (col) => `<g stroke="${OL}" stroke-width="1" stroke-linejoin="round"><path d="M12 21 L12 10" fill="none" stroke="${C.leafDk}" stroke-width="1.4"/><path d="M12 12 C7 12 5 8 6 5 C10 5 12 8 12 12 Z" fill="${col}"/><path d="M12 14 C17 14 19 10 18 7 C14 7 12 10 12 14 Z" fill="${col}"/><path d="M12 9 C10 6 11 3 12 2 C13 3 14 6 12 9 Z" fill="${col}"/></g><path d="M8 7 C9 8 10 10 11 11" stroke="#fff" stroke-width="0.7" opacity=".5" fill="none"/>`;
  const fruitIcon = (col, spiky) => `${spiky ? `<g fill="${col}" stroke="${OL}" stroke-width="0.8">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M12 13 L${(12 + Math.cos(a * Math.PI / 180) * 9).toFixed(1)} ${(13 + Math.sin(a * Math.PI / 180) * 9).toFixed(1)} L${(12 + Math.cos((a + 20) * Math.PI / 180) * 6).toFixed(1)} ${(13 + Math.sin((a + 20) * Math.PI / 180) * 6).toFixed(1)} Z"/>`).join('')}</g>` : ''}<circle cx="12" cy="13" r="7" fill="${col}" stroke="${OL}" stroke-width="1.1"/><path d="M12 6 C12 4 13 3 14 3" fill="none" stroke="${C.wood}" stroke-width="1.3" stroke-linecap="round"/><path d="M13 5 C16 3 18 5 18 6 C16 7 14 6 13 5 Z" fill="${C.leaf}" stroke="${OL}" stroke-width="0.8"/>${glint(9.5, 10.5, 1.3)}`;
  const potionIcon = (col) => `<path d="M10 3 H14 V7 C17 8.5 19 11 19 14 C19 18 16 21 12 21 C8 21 5 18 5 14 C5 11 7 8.5 10 7 Z" fill="#e8f4ff" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M5.6 13 C8 11.5 16 11.5 18.4 13 C18.6 17.5 16 20.4 12 20.4 C8 20.4 5.4 17.5 5.6 13 Z" fill="${col}"/><rect x="9.5" y="2" width="5" height="2.2" rx="0.8" fill="${C.wood}" stroke="${OL}" stroke-width="0.8"/>${glint(8.5, 14.5, 1.2)}`;
  const hideIcon = (col) => `<path d="M6 5 C9 7 15 7 18 5 L19 9 C17 10 17 14 19 15 L18 19 C15 17 9 17 6 19 L5 15 C7 14 7 10 5 9 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 10 C11 11 13 11 15 10 M9 13.5 C11 14.5 13 14.5 15 13.5" stroke="rgba(34,48,74,0.22)" stroke-width="1" fill="none"/>`;
  const meatIcon = (raw) => `<path d="M6 9 C6 5 13 3 17 6 C21 9 19 16 14 18 C9 20 5 15 6 9 Z" fill="${raw ? '#d86a6a' : '#a8643a'}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 10 C11 8 14 8 16 10" stroke="${raw ? '#f4c0c0' : '#d89a6a'}" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="16" cy="15" r="1.6" fill="#f0e8d8" stroke="${OL}" stroke-width="0.7"/>`;
  for (const c of CROPS) {
    const [id, , , , , , , heal, , col] = c;
    I[`${id}_seed`] = seedIcon(col);
    if (!I[id]) I[id] = heal ? fruitIcon(col, id === 'durian' || id === 'rambutan') : herbIcon(col);
  }
  for (const [id, p] of Object.entries(POTIONS)) I[id] = potionIcon(p.color);
  I.knife = `<path d="M5 19 L13 11" stroke="${OL}" stroke-width="3.6" stroke-linecap="round"/><path d="M5 19 L13 11" stroke="${C.wood}" stroke-width="2.2" stroke-linecap="round"/><path d="M12 12 L20 3 C21 6 18 10 14 13 Z" fill="${C.iron}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>${glint(18, 6, 0.6)}`;
  I.hunting_snare = `<ellipse cx="12" cy="14" rx="7" ry="5" fill="none" stroke="#c8a870" stroke-width="2"/><path d="M12 9 C12 6 14 4 17 4" fill="none" stroke="#c8a870" stroke-width="2" stroke-linecap="round"/>${[[6, 15], [18, 15], [12, 19]].map(([x, y]) => `<rect x="${x - 1}" y="${y - 4}" width="2" height="6" rx="0.8" fill="${C.wood}" stroke="${OL}" stroke-width="0.7"/>`).join('')}`;
  I.arrow_shaft = `<g stroke-linecap="round">${[0, 2.4, 4.8].map((d) => `<path d="M${4 + d} ${20 - d * 0.3} L${17 + d * 0.4} ${5 - d * 0.2}" stroke="${OL}" stroke-width="2.4"/><path d="M${4 + d} ${20 - d * 0.3} L${17 + d * 0.4} ${5 - d * 0.2}" stroke="#d8b878" stroke-width="1.2"/>`).join('')}</g>`;
  I.squirrel_pelt = hideIcon('#a8743a');
  I.lizard_skin = hideIcon('#7a9a4a');
  I.python_skin = hideIcon('#c8a85a') + `<g fill="#6a5a3a">${[[9, 9], [14, 11], [10, 14], [15, 15]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3"/>`).join('')}</g>`;
  I.croc_hide = hideIcon('#4a6a3a') + `<path d="M8 9 L16 9 M8 12 L16 12 M8 15 L16 15" stroke="#2a4a2a" stroke-width="0.9"/>`;
  I.raw_venison = meatIcon(true); I.venison = meatIcon(false);
  I.raw_boar_meat = meatIcon(true); I.boar_steak = meatIcon(false);
  I.hornbill_casque = `<path d="M4 15 C6 8 12 5 19 7 C17 9 16 11 17 13 C13 12 9 13 7 17 Z" fill="#f0b030" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M7 15 C9 11 13 9 17 9" stroke="#d04a20" stroke-width="1.4" fill="none"/>${glint(10, 10, 1)}`;
  I.qilin_mane = `<g stroke="${OL}" stroke-width="0.9" stroke-linejoin="round">${[0, 1, 2, 3].map((i) => `<path d="M${6 + i * 3} 20 C${4 + i * 3} 14 ${8 + i * 3} 9 ${7 + i * 3} 3 C${11 + i * 3} 8 ${10 + i * 3} 14 ${9 + i * 3} 20 Z" fill="${i % 2 ? '#f0d070' : '#ffe8a0'}"/>`).join('')}</g>${glint(9, 8, 0.9)}${glint(15, 12, 0.7)}`;
  S.farming = `<path d="M5 18 C8 16 16 16 19 18 L18 21 L6 21 Z" fill="#8a5a30" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 17 L12 9" stroke="${C.leafDk}" stroke-width="1.6"/><path d="M12 11 C7 11 6 7 7 5 C10 5 12 8 12 11 Z" fill="${C.leafHi}" stroke="${OL}" stroke-width="1"/><path d="M12 13 C17 13 18 9 17 7 C14 7 12 10 12 13 Z" fill="${C.leaf}" stroke="${OL}" stroke-width="1"/>`;
  S.herblore = potionIcon('#5fd08a');
  S.fletching = `<path d="M4 20 L18 6" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M4 20 L18 6" stroke="#d8b878" stroke-width="1.4" stroke-linecap="round"/><path d="M17 4 L21 3 L20 7 L18 6 Z" fill="${C.iron}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M4 20 L3 15 L7 17 Z M4 20 L9 21 L7 17 Z" fill="#e04a2a" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/>`;
  S.hunter = `<ellipse cx="12" cy="15" rx="8" ry="5" fill="none" stroke="#c8a870" stroke-width="2.2"/>${[[5, 16], [19, 16], [12, 20]].map(([x, y]) => `<rect x="${x - 1.1}" y="${y - 5}" width="2.2" height="7" rx="0.9" fill="${C.wood}" stroke="${OL}" stroke-width="0.8"/>`).join('')}<path d="M9 7 C9 4 15 4 15 7 C15 9 12 11 12 11 C12 11 9 9 9 7 Z" fill="${C.coral}" stroke="${OL}" stroke-width="0.9"/>`;
  // Diving: a pastel dive mask and snorkel over a wave, with bubbles (no painted icon yet).
  S.diving = `<path d="M2.5 19 C5 17 7 21 9.5 19 C12 17 14 21 16.5 19 C19 17 20.5 20.5 21.5 19.5 L21.5 22 L2.5 22 Z" fill="#8fd6ff" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>
    <rect x="3.5" y="7" width="13" height="8" rx="3.6" fill="#ffb86b" stroke="${OL}" stroke-width="1.1"/>
    <rect x="5.3" y="8.6" width="4.2" height="4.8" rx="1.6" fill="#c8f0ff" stroke="${OL}" stroke-width="0.8"/><rect x="10.5" y="8.6" width="4.2" height="4.8" rx="1.6" fill="#c8f0ff" stroke="${OL}" stroke-width="0.8"/>
    <path d="M18.5 15 L18.5 4.5 C18.5 3 20.5 3 20.5 4.5" fill="none" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M18.5 15 L18.5 4.5 C18.5 3 20.5 3 20.5 4.5" fill="none" stroke="#5ac8a0" stroke-width="1.4" stroke-linecap="round"/>
    <circle cx="6.4" cy="9.6" r="0.8" fill="#ffffff"/><circle cx="11.6" cy="9.6" r="0.8" fill="#ffffff"/>
    <circle cx="21" cy="1.8" r="0.9" fill="#ffffff" stroke="${OL}" stroke-width="0.5"/>`;
  // ---- Construction (construction.js): stickered vectors until the painted stickers arrive ----
  S.construction = `<path d="M3 16.5 L16 8.5 L18.6 11.8 L5.4 19.4 Z" fill="${C.iron}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M5.4 19.4 L6 21 L7.4 18.6 L8.2 20 L9.4 17.4 L10.2 18.8 L11.4 16.2 L12.2 17.6 L13.4 15 L14.2 16.4 L15.4 13.8 L16.2 15.2 L18.6 11.8" fill="none" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M4.6 16.6 L15.8 9.8" stroke="${C.ironHi}" stroke-width="0.9"/><path d="M16 8.5 L19.8 4.6 C21.8 5.2 22.6 8.4 21.4 10.4 L18.6 11.8 Z" fill="${C.wood}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><ellipse cx="19.6" cy="8" rx="1.1" ry="1.4" fill="${C.woodDk}"/>`;
  const plankIcon = (c, hi) => [0, 5].map((d) => `<g stroke="${OL}" stroke-width="1" stroke-linejoin="round"><path d="M3 ${11 + d} L16 ${5 + d} L21 ${7 + d} L8 ${13 + d} Z" fill="${hi}"/><path d="M8 ${13 + d} L21 ${7 + d} L21 ${9.4 + d} L8 ${15.4 + d} Z" fill="${c}"/><path d="M3 ${11 + d} L8 ${13 + d} L8 ${15.4 + d} L3 ${13.4 + d} Z" fill="${c}"/></g><path d="M6 ${10.8 + d} L16.4 ${6 + d}" stroke="${c}" stroke-width="0.6"/>`).reverse().join('');
  const nailsIcon = (c, hi) => [[7, 4, -12], [12, 3, 4], [17, 5, 16]].map(([x, y, r]) => `<g transform="rotate(${r} ${x} ${y + 8})"><rect x="${x - 0.9}" y="${y + 1}" width="1.8" height="15" rx="0.6" fill="${c}" stroke="${OL}" stroke-width="0.9"/><path d="M${x - 0.9} ${y + 16} L${x} ${y + 18.4} L${x + 0.9} ${y + 16} Z" fill="${c}" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/><ellipse cx="${x}" cy="${y + 1}" rx="2.8" ry="1.2" fill="${hi}" stroke="${OL}" stroke-width="0.9"/></g>`).join('');
  I.brick = `<g stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"><path d="M3 10 L14 6 L21 9 L10 13 Z" fill="#e8866a"/><path d="M10 13 L21 9 L21 14 L10 18 Z" fill="#c8583e"/><path d="M3 10 L10 13 L10 18 L3 15 Z" fill="#d86a4e"/></g><path d="M5.6 9.4 L12 7.2 M8 10.8 L14.6 8.4" stroke="#f4a88e" stroke-width="0.7"/>`;
  // Furniture: a chair, a table, a cabinet or a lantern stand, in its tier's wood.
  const chairIcon = (c, hi) => `<g stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"><rect x="7" y="3" width="10" height="9" rx="1.6" fill="${hi}"/><rect x="5.5" y="11.5" width="13" height="3" rx="1" fill="${c}"/><path d="M7 14.5 L6.4 21 M17 14.5 L17.6 21" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M7 14.5 L6.4 21 M17 14.5 L17.6 21" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/></g><path d="M9.4 5.6 L14.6 5.6 M9.4 8.4 L14.6 8.4" stroke="${c}" stroke-width="0.8"/>`;
  const tableIcon = (c, hi) => `<g stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"><path d="M2.5 10 L21.5 10 L20 13 L4 13 Z" fill="${hi}"/><path d="M5.5 13 L5 21 M18.5 13 L19 21 M9 13 L9 18 M15 13 L15 18" stroke="${OL}" stroke-width="2.6" stroke-linecap="round"/><path d="M5.5 13 L5 21 M18.5 13 L19 21 M9 13 L9 18 M15 13 L15 18" stroke="${c}" stroke-width="1.2" stroke-linecap="round"/></g><path d="M5 11.4 L19 11.4" stroke="${c}" stroke-width="0.7"/>`;
  const cabinetIcon = (c, hi) => `<g stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="18" rx="1.4" fill="${c}"/><rect x="6.6" y="4.2" width="5" height="14.6" rx="0.8" fill="${hi}"/><rect x="12.4" y="4.2" width="5" height="14.6" rx="0.8" fill="${hi}"/></g><circle cx="11" cy="11.6" r="0.7" fill="${OL}"/><circle cx="13" cy="11.6" r="0.7" fill="${OL}"/><path d="M6 20.5 L6 22 M18 20.5 L18 22" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`;
  const lanternIcon = (c, hi) => `<path d="M12 8 L12 21 M7 21 L17 21" stroke="${OL}" stroke-width="2.8" stroke-linecap="round"/><path d="M12 8 L12 21 M7 21 L17 21" stroke="${c}" stroke-width="1.4" stroke-linecap="round"/><path d="M8.5 3 L15.5 3 L16.5 8 L7.5 8 Z" fill="#ffe38a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9.5 4.4 L14.5 4.4" stroke="${hi}" stroke-width="0.9"/>${glint(14, 5.2, 0.6)}`;
  const FURNITURE_LOOK = { wooden_stool: chairIcon, oak_chair: chairIcon, teak_table: tableIcon, mahogany_cabinet: cabinetIcon, yew_bookcase: cabinetIcon,
    magic_wardrobe: cabinetIcon, seraya_daybed: tableIcon, meranti_screen: cabinetIcon, tok_panjang_table: tableIcon, starwood_lantern_stand: lanternIcon,
    moonwood_wayang_stage: cabinetIcon, heartwood_rocking_chair: chairIcon, empyrean_lantern_stand: lanternIcon };
  for (const t of CON_TIERS) {
    const [c, hi] = CON_WOOD[t.plank];
    I[t.plank] = plankIcon(c, hi);
    const metal = t.nails.replace(/_nails$/, '');
    I[t.nails] = nailsIcon(...(METAL_PAL[metal] || [C.iron, C.ironHi]));
    I[t.furniture] = (FURNITURE_LOOK[t.furniture] || chairIcon)(c, hi);
  }
  // Hawkering: a wok over a flame (a stickered vector until its painted icon arrives).
  S.hawkering = `<path d="M7 19 Q12 22 17 19" stroke="#e8762a" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M3 10 L21 10 C21 15 17 18 12 18 C7 18 3 15 3 10 Z" fill="#3a3f4a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M5 11.4 C7 14.4 9.6 15.6 12 15.6" stroke="#6a7080" stroke-width="1" fill="none"/><path d="M21 10 L23 8.6" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M9 9.6 C9 7 11 7 11 5 M13 9.6 C13 7.6 15 7.4 14.6 5.2" stroke="#e8e2d8" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M7 9 C8 8 9.6 8 10.6 9 M12 9 C13.6 8 15 8.2 16 9" stroke="#f0c04a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  // Archaeology: a clay pot half dug up, with a little trowel (no painted icon yet).
  S.archaeology = `<path d="M2 18 C6 16 18 16 22 18 L22 22 L2 22 Z" fill="#c8a070" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M7 17 C5.5 13 6.5 9.5 9 8.5 L9 6.5 L14 6.5 L14 8.5 C16.5 9.5 17.5 13 16 17 Z" fill="#e88a5a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M8 12 L15 12" stroke="#fff1d8" stroke-width="1.2" stroke-linecap="round"/><path d="M8.6 14.5 L14.4 14.5" stroke="#b85a3a" stroke-width="0.9"/>
    <path d="M17.5 4 L21 7.5 L19.3 9.2 L15.8 5.7 Z" fill="${C.iron}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M15.8 5.7 L13 2.9" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M15.8 5.7 L13 2.9" stroke="#d8b070" stroke-width="1.2" stroke-linecap="round"/>`;
  // Orchid Breeding: an orchid flower on its stem, three sepals, two petals and a lip (no painted icon yet).
  S.orchids = `<path d="M12 13 C12 17 11 20 9 22" stroke="#4a9a3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M10.4 19 C7 18 5 19.5 4 21.5 C7 21.5 9 21 10.4 19 Z" fill="#7ac05a" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>
    <path d="M12 9 C10.6 6 11 3 12 2 C13 3 13.4 6 12 9 Z M12 9 C9 11 6 12.5 4.5 12 C5 10 8 9 12 9 Z M12 9 C15 11 18 12.5 19.5 12 C19 10 16 9 12 9 Z" fill="#f4c8e4" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M12 9.4 C9.4 7.4 6.4 6.6 5 7.6 C6 10 9.4 10.6 12 9.4 Z M12 9.4 C14.6 7.4 17.6 6.6 19 7.6 C18 10 14.6 10.6 12 9.4 Z" fill="#e070b0" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M10 10 C10 12.6 11 14 12 14 C13 14 14 12.6 14 10 C13 10.8 11 10.8 10 10 Z" fill="#c0569a" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><circle cx="12" cy="10" r="0.9" fill="#f8d84a"/>`;
  // ---- Tinkering (tinkering.js): vector fallbacks behind the painted icons (IC-50 to IC-54) ----
  const cog = (x, y, r, col, hi) => {
    const teeth = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<rect x="${(x - 1.1).toFixed(2)}" y="${(y - r - 1.6).toFixed(2)}" width="2.2" height="3" rx="0.6" transform="rotate(${i * 45} ${x} ${y})"/>`; }).join('');
    return `<g fill="${col}" stroke="${OL}" stroke-width="0.8">${teeth}</g><circle cx="${x}" cy="${y}" r="${r}" fill="${col}" stroke="${OL}" stroke-width="1.1"/><circle cx="${x}" cy="${y}" r="${(r * 0.38).toFixed(2)}" fill="${hi}" stroke="${OL}" stroke-width="0.8"/>`;
  };
  S.tinkering = `${cog(9, 13, 5.2, '#c8d0dc', '#ffffff')}${cog(16.5, 8, 3.4, '#f5c84a', '#fff3b0')}<path d="M13 21 L21 13" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M13 21 L21 13" stroke="#c8905a" stroke-width="1.6" stroke-linecap="round"/>`;
  // Cogs in each metal's colours (the smithing palette), a big one and a spring.
  for (const c of COGS) {
    const [col, hi] = METAL_PAL[c.metal] || [C.iron, C.ironHi];
    I[c.id] = `${cog(10, 12, 5.6, col, hi)}${cog(17.5, 17, 3.2, col, hi)}<path d="M16 4 q2 1.2 0 2.4 q-2 1.2 0 2.4 q2 1.2 0 2.4" fill="none" stroke="${OL}" stroke-width="1.9"/><path d="M16 4 q2 1.2 0 2.4 q-2 1.2 0 2.4 q2 1.2 0 2.4" fill="none" stroke="${hi}" stroke-width="0.9"/>`;
  }
  const partsIcon = (a, b) => `<path d="M4 15 L9 11 L14 14 L10 20 Z" fill="${a}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>${cog(16, 9, 3.6, b, '#ffffff')}<circle cx="17" cy="18" r="2.2" fill="${a}" stroke="${OL}" stroke-width="0.9"/><path d="M5 6 L9 8" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M5 6 L9 8" stroke="${b}" stroke-width="1.2" stroke-linecap="round"/>`;
  I.scrap_parts = partsIcon('#a8a49a', '#c8d0dc');
  I.fine_parts = partsIcon('#9adcff', '#e0e8f0');
  I.boss_parts = partsIcon('#d070ff', '#f5c84a');
  I.repair_kit = `<rect x="3" y="8" width="18" height="12" rx="2.4" fill="#e8462e" stroke="${OL}" stroke-width="1.2"/><path d="M9 8 L9 5.4 L15 5.4 L15 8" fill="none" stroke="${OL}" stroke-width="1.6"/><rect x="3" y="12" width="18" height="2" fill="#b8341f"/><rect x="10.5" y="11" width="3" height="4" rx="0.6" fill="#f5c84a" stroke="${OL}" stroke-width="0.8"/>`;
  // A gadget: its own little machine, on a plate in its grade's metal (iron, mithril, orichalcum, celestial).
  const GADGET_LOOK = {
    ore_sorter: `<path d="M6 7 L18 7 L15 13 L9 13 Z" fill="#9a948a" stroke="${OL}" stroke-width="1"/><circle cx="10" cy="10" r="1" fill="#46b3c4"/><circle cx="14" cy="9.6" r="1" fill="#e8c84a"/>`,
    log_winch: `<rect x="6" y="7" width="12" height="5" rx="2.4" fill="#c8905a" stroke="${OL}" stroke-width="1"/><path d="M8 9.5 L16 9.5" stroke="#8a5a30" stroke-width="0.9"/>`,
    tide_clock: `<circle cx="12" cy="10" r="4.6" fill="#e8f4ff" stroke="${OL}" stroke-width="1"/><path d="M8.6 11 q1.7 -1.6 3.4 0 q1.7 1.6 3.4 0" fill="none" stroke="#3a8aa0" stroke-width="1"/><path d="M12 10 L12 6.6" stroke="${OL}" stroke-width="0.9"/>`,
    spring_trap: `<path d="M7 12 q1.2 -2 2.4 0 q1.2 2 2.4 0 q1.2 -2 2.4 0 q1.2 2 2.4 0" fill="none" stroke="${OL}" stroke-width="1.8"/><path d="M7 12 q1.2 -2 2.4 0 q1.2 2 2.4 0 q1.2 -2 2.4 0 q1.2 2 2.4 0" fill="none" stroke="#c8d0dc" stroke-width="0.9"/>`,
    dowsing_compass: `<circle cx="12" cy="10" r="4.6" fill="#fff3d8" stroke="${OL}" stroke-width="1"/><path d="M12 6.4 L13.4 10 L12 13.6 L10.6 10 Z" fill="#e8462e" stroke="${OL}" stroke-width="0.7"/>`,
    bellows_pump: `<path d="M7 12 L12 6.5 L17 12 Z" fill="#c8905a" stroke="${OL}" stroke-width="1"/><circle cx="18.5" cy="7" r="1.3" fill="#c8f0ff" stroke="${OL}" stroke-width="0.6"/><circle cx="20" cy="4.4" r="0.9" fill="#c8f0ff" stroke="${OL}" stroke-width="0.5"/>`,
    seed_drill: `<path d="M12 5 L12 13" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/><path d="M12 5 L12 13" stroke="#c8d0dc" stroke-width="1.2" stroke-linecap="round"/><circle cx="9" cy="12" r="1" fill="#7aa050"/><circle cx="15" cy="12" r="1" fill="#7aa050"/>`,
    fire_bellows: `<path d="M7 12 L12 6.5 L17 12 Z" fill="#a8743a" stroke="${OL}" stroke-width="1"/><path d="M18 9 C19.6 7.6 19.6 6 18.8 4.8 C18.8 6 18 6.6 17.4 6.6 C17.6 7.6 17.2 8.4 18 9 Z" fill="#ef7a23" stroke="${OL}" stroke-width="0.6"/>`,
    toolkit: `<rect x="6" y="7.5" width="12" height="5.5" rx="1.2" fill="#e8462e" stroke="${OL}" stroke-width="1"/><path d="M10 7.5 L10 5.6 L14 5.6 L14 7.5" fill="none" stroke="${OL}" stroke-width="1"/>`,
    pollinator_drone: `<path d="M7 7 L17 7" stroke="${OL}" stroke-width="1.2"/><ellipse cx="7" cy="6" rx="2.6" ry="0.9" fill="#e8f4ff" stroke="${OL}" stroke-width="0.6"/><ellipse cx="17" cy="6" rx="2.6" ry="0.9" fill="#e8f4ff" stroke="${OL}" stroke-width="0.6"/><ellipse cx="12" cy="10" rx="3.6" ry="2.6" fill="#f5c84a" stroke="${OL}" stroke-width="1"/><path d="M11 7.6 L11 12.4 M13 7.6 L13 12.4" stroke="${OL}" stroke-width="0.9"/>`,
    camera_rig: `<path d="M9 13 L12 9 L15 13" fill="none" stroke="${OL}" stroke-width="1.2"/><rect x="7" y="4.5" width="10" height="6" rx="1.4" fill="#5a6478" stroke="${OL}" stroke-width="1"/><circle cx="12" cy="7.5" r="2" fill="#9adcff" stroke="${OL}" stroke-width="0.8"/>`,
    tide_chart: `<path d="M6 5 L18 5 L18 12.5 L6 12.5 Z" fill="#fff3d8" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/><path d="M7.5 9 q1.5 -1.4 3 0 q1.5 1.4 3 0 q1.5 -1.4 3 0" fill="none" stroke="#3a8aa0" stroke-width="0.9"/><path d="M8 6.8 L11 6.8" stroke="#e8462e" stroke-width="0.8"/>`,
  };
  const PLATE = { basic: ['#a8a49a', '#d8d4ca'], fine: ['#5b6bd6', '#9aa8f0'], master: ['#d08a3a', '#f5c84a'], grand: ['#9a5ad8', '#e8c8ff'] };
  for (const kind of Object.keys(GADGET_KINDS)) for (const G of GRADES) {
    const [col, hi] = PLATE[G.id];
    I[gadgetId(kind, G.id)] = `<rect x="3.5" y="14" width="17" height="6.5" rx="2" fill="${col}" stroke="${OL}" stroke-width="1.1"/>${cog(6.5, 17.2, 1.9, hi, '#ffffff')}${cog(17.5, 17.2, 1.9, hi, '#ffffff')}`
      + `<path d="M12 13 L12 14" stroke="${OL}" stroke-width="1.6"/>${GADGET_LOOK[kind] || ''}`;
  }
  // ---- Enchanting (enchanting.js): vector fallbacks behind the painted icons (IC-45 to IC-49) ----
  // The skill: a star-inlaid table top with a violet crystal and two sparkles over it.
  const sparkle = (x, y, r, col) => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z" fill="${col}" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/>`;
  const crystal = (col, hi) => `<path d="M12 3 L16.5 9 L14.5 18 L9.5 18 L7.5 9 Z" fill="${col}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M12 3 L12 18 M7.5 9 L16.5 9" stroke="${hi}" stroke-width="0.9" opacity=".85"/>${glint(10.4, 7.6, 0.9)}`;
  S.enchanting = `<ellipse cx="12" cy="18.5" rx="9.5" ry="3.2" fill="#c8905a" stroke="${OL}" stroke-width="1.1"/><ellipse cx="12" cy="18" rx="6.5" ry="1.7" fill="none" stroke="#ffe08a" stroke-width="0.9" stroke-dasharray="1.2 1.4"/>`
    + `<g transform="translate(0 -1.5) scale(1 0.92)">${crystal('#b8a6ff', '#efe8ff')}</g>${sparkle(4.6, 6, 2.6, '#ffe08a')}${sparkle(19.6, 4.4, 2, '#fff3b0')}`;
  I.rune_essence = `${crystal('#b8a6ff', '#efe8ff')}<path d="M6 19 L9 13 L11 19 Z M13 19 L15.5 14 L18 19 Z" fill="#9a86f0" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>`;
  I.arcane_shard = `<path d="M6 20 L9 5 L13 9 L16 3 L18 13 L13 21 Z" fill="#f0c8ff" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M9 5 L11 15 L13 21 M16 3 L13 9" stroke="#b070e0" stroke-width="0.9"/>${sparkle(19, 18, 2.2, '#ffe08a')}${glint(10, 9, 0.9)}`;
  // Each kind's mark (the vector behind its painted icon): a flame, a snowflake, a spark, a shield, a thorny sprig, a leaf (no religious symbols).
  const GLYPH_MARK = {
    ember: (c) => `<path d="M12 6 C14.5 8.5 15.5 10.5 15 12.8 C14.6 14.6 13.4 15.6 12 15.6 C10.6 15.6 9.2 14.6 9 12.8 C8.8 11.2 9.8 10 10.6 9.4 C10.6 10.8 11.2 11.4 11.8 11.6 C11.4 9.8 11.6 7.8 12 6 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>`,
    frost: (c) => `<g stroke="${OL}" stroke-width="2.2" stroke-linecap="round"><path d="M12 6.4 L12 15.6 M8 8.7 L16 13.3 M8 13.3 L16 8.7"/></g><g stroke="${c}" stroke-width="1.1" stroke-linecap="round"><path d="M12 6.4 L12 15.6 M8 8.7 L16 13.3 M8 13.3 L16 8.7"/></g>`,
    storm: (c) => `<path d="M13 5.6 L9 11.6 L11.6 11.6 L10.6 16.4 L15 9.8 L12.4 9.8 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/>`,
    ward: (c) => `<path d="M12 5.8 L16 7.4 C16 11.4 14.6 14.4 12 16 C9.4 14.4 8 11.4 8 7.4 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M12 7.6 L12 14.2" stroke="#fff" stroke-width="0.8" opacity=".8"/>`,
    thorns: (c) => `<path d="M8.4 15.6 C10.4 13 13.6 9.6 15.8 6.4" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/><path d="M8.4 15.6 C10.4 13 13.6 9.6 15.8 6.4" fill="none" stroke="${c}" stroke-width="1.1" stroke-linecap="round"/><path d="M10.4 13.2 L9 11.6 M12.4 10.8 L13.4 12.6 M14 8.8 L12.6 7.8" stroke="${OL}" stroke-width="1" stroke-linecap="round"/>`,
    renewal: (c) => `<path d="M8 15.8 C8 10.4 11 7 16.2 6.2 C16.6 11.4 13.6 15 8 15.8 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M8.6 15.2 C10.6 12.4 12.6 10.4 14.6 8.4" stroke="#fff" stroke-width="0.8" opacity=".8" fill="none"/>`,
    // The second circle: a drop, a target, a cracked shield, wind, a wall, a wave, a
    // feather, bubbles, rings of sound, a returning arrow and a crack in the ground.
    leech: (c) => `<path d="M12 6 C14.5 9.2 15.6 11 15.6 12.6 C15.6 14.6 14 15.8 12 15.8 C10 15.8 8.4 14.6 8.4 12.6 C8.4 11 9.5 9.2 12 6 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M10.2 12.4 C10.2 11.4 10.8 10.4 11.4 9.8" stroke="#fff" stroke-width="0.8" opacity=".8" fill="none"/>`,
    precision: (c) => `<circle cx="12" cy="11" r="3.8" fill="none" stroke="${OL}" stroke-width="2.2"/><circle cx="12" cy="11" r="3.8" fill="none" stroke="${c}" stroke-width="1.1"/><circle cx="12" cy="11" r="1.2" fill="${c}" stroke="${OL}" stroke-width="0.6"/><path d="M12 5.6 L12 7.4 M12 14.6 L12 16.4 M6.6 11 L8.4 11 M15.6 11 L17.4 11" stroke="${OL}" stroke-width="1" stroke-linecap="round"/>`,
    sunder: (c) => `<path d="M12 5.8 L16 7.4 C16 11.4 14.6 14.4 12 16 C9.4 14.4 8 11.4 8 7.4 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M12.6 6.4 L11 9.6 L13 11 L11.2 15" fill="none" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>`,
    gale: (c) => `<g fill="none" stroke-linecap="round"><path d="M7 8.6 L13.6 8.6 C15.4 8.6 15.4 6.4 13.8 6.4 M7 11.4 L15.6 11.4 C17.6 11.4 17.6 14 15.8 14 M8.4 14.2 L12.4 14.2" stroke="${OL}" stroke-width="2.2"/><path d="M7 8.6 L13.6 8.6 C15.4 8.6 15.4 6.4 13.8 6.4 M7 11.4 L15.6 11.4 C17.6 11.4 17.6 14 15.8 14 M8.4 14.2 L12.4 14.2" stroke="${c}" stroke-width="1.1"/></g>`,
    bulwark: (c) => `<path d="M7.6 15.8 L7.6 7.4 L9.2 7.4 L9.2 8.8 L11.2 8.8 L11.2 7.4 L12.8 7.4 L12.8 8.8 L14.8 8.8 L14.8 7.4 L16.4 7.4 L16.4 15.8 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M10.6 15.8 L10.6 13 C10.6 12 13.4 12 13.4 13 L13.4 15.8" fill="#fff" stroke="${OL}" stroke-width="0.7" opacity=".9"/>`,
    tide: (c) => `<path d="M6.6 13.6 C8 11.4 9.4 11.4 10.6 12.8 C11.8 14.2 13.2 14.2 14.4 12.6 C15.2 11.4 16 10.4 17.4 10.6 C16 8.4 13 7 10.6 8.4 C9 9.4 7.4 11.2 6.6 13.6 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M6.8 15.6 C8.6 14.6 10 14.6 11.6 15.4 C13.2 16.2 14.8 16 17 15" fill="none" stroke="${OL}" stroke-width="0.9" stroke-linecap="round"/>`,
    swiftfoot: (c) => `<path d="M8 16 C8.4 11.6 11 7.6 16.2 5.8 C16 10.6 13.4 14.4 8 16 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M8.6 15.4 L14.4 8 M10.6 12.6 L13.4 12.4 M11.6 11.2 L12.2 8.8" stroke="#fff" stroke-width="0.7" opacity=".85" fill="none"/>`,
    venom: (c) => `<circle cx="10.4" cy="12.6" r="3.2" fill="${c}" stroke="${OL}" stroke-width="0.9"/><circle cx="14.6" cy="9" r="2.2" fill="${c}" stroke="${OL}" stroke-width="0.9"/><circle cx="14.4" cy="14.4" r="1.4" fill="${c}" stroke="${OL}" stroke-width="0.8"/><circle cx="9.4" cy="11.6" r="0.9" fill="#fff" opacity=".85"/>`,
    echo: (c) => `<circle cx="9" cy="11" r="1.6" fill="${c}" stroke="${OL}" stroke-width="0.8"/><g fill="none" stroke-linecap="round"><path d="M11.6 8 C13 9.6 13 12.4 11.6 14 M14 6.4 C16.4 8.8 16.4 13.2 14 15.6" stroke="${OL}" stroke-width="2.2"/><path d="M11.6 8 C13 9.6 13 12.4 11.6 14 M14 6.4 C16.4 8.8 16.4 13.2 14 15.6" stroke="${c}" stroke-width="1.1"/></g>`,
    riposte: (c) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M15.6 15 L15.6 10.6 C15.6 8 13.6 6.6 11.4 6.6 L8 6.6 M10 4.8 L8 6.6 L10 8.4" stroke="${OL}" stroke-width="2.4"/><path d="M15.6 15 L15.6 10.6 C15.6 8 13.6 6.6 11.4 6.6 L8 6.6 M10 4.8 L8 6.6 L10 8.4" stroke="${c}" stroke-width="1.2"/></g><path d="M8.4 15.4 L12.6 11.2" stroke="${OL}" stroke-width="1.6" stroke-linecap="round"/>`,
    quake: (c) => `<path d="M6.4 14.2 L17.6 14.2 L17.6 16.2 L6.4 16.2 Z" fill="${c}" stroke="${OL}" stroke-width="0.9" stroke-linejoin="round"/><path d="M12.4 6 L10.6 9 L13 10.4 L11.2 14.2" fill="none" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M7.4 9.6 L8.6 11 M16.6 9.6 L15.4 11" stroke="${OL}" stroke-width="0.9" stroke-linecap="round"/>`,
  };
  // A glyph: a rounded stone tablet in the kind's pale colour, its mark, and a pip per tier.
  for (const [kind, K] of Object.entries(GLYPH_KINDS)) {
    for (const T of GLYPH_TIERS) {
      const pitch = Math.min(2.9, 12 / Math.max(1, T.t - 1));
      const pips = Array.from({ length: T.t }, (_, i) => `<circle cx="${12 + (i - (T.t - 1) / 2) * pitch}" cy="19.2" r="${Math.min(1.05, pitch * 0.4)}" fill="${K.color}" stroke="${OL}" stroke-width="0.6"/>`).join('');
      const rim = T.t === 7 ? '#a5dfe2' : K.hi;
      I[glyphId(kind, T.t)] = `<rect x="4.5" y="2.6" width="15" height="19" rx="5" fill="${rim}" stroke="${OL}" stroke-width="1.2"/><rect x="6.4" y="4.4" width="11.2" height="12.6" rx="3.6" fill="#ffffff" stroke="${OL}" stroke-width="0.7" opacity=".85"/>${GLYPH_MARK[kind](K.color)}${pips}`;
    }
    // A charm: a round token on a loop of cord, with a distinct rim for each grade.
    for (const G of CHARM_GRADES) {
      const rim = { lesser: '#c88a4a', greater: '#c8d0dc', grand: '#f5c84a', empyrean: '#a5dfe2' }[G.id];
      I[charmId(kind, G.id)] = `<path d="M9 4.4 Q12 1 15 4.4" fill="none" stroke="${OL}" stroke-width="1.6"/><path d="M9 4.4 Q12 1 15 4.4" fill="none" stroke="#e8462e" stroke-width="0.8"/>`
        + `<circle cx="12" cy="13" r="8" fill="${rim}" stroke="${OL}" stroke-width="1.2"/><circle cx="12" cy="13" r="6" fill="${K.hi}" stroke="${OL}" stroke-width="0.8"/>`
        + `<g transform="translate(0 2)">${GLYPH_MARK[kind](K.color)}</g>`;
    }
  }
  // Wau Kite-making: a wau kite (head, swept wings, crescent tail) in each kite's
  // colours, for the skill and each kite (each kite's painted icon, IC-59, shows over its vector).
  const wauIcon = ([body, wings, trim]) => `<path d="M12 4.6 C7 2.6 2.6 3.6 1.6 7.6 C5.4 9 9 9.2 12 9.2 C15 9.2 18.6 9 22.4 7.6 C21.4 3.6 17 2.6 12 4.6 Z" fill="${wings}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M5.6 18.4 C9 21 15 21 18.4 18.4 C15 19.4 9 19.4 5.6 18.4 Z" fill="${wings}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M12 1.6 C13.6 2.6 13.6 4.6 12.8 6.4 C14.4 10 14 15 12.6 19 L11.4 19 C10 15 9.6 10 11.2 6.4 C10.4 4.6 10.4 2.6 12 1.6 Z" fill="${body}" stroke="${OL}" stroke-width="1" stroke-linejoin="round"/>
    <path d="M3.4 6.6 C6.4 7.6 8.8 7.4 10.8 6.8 M20.6 6.6 C17.6 7.6 15.2 7.4 13.2 6.8" stroke="${trim}" stroke-width="0.9" fill="none" stroke-linecap="round"/>
    <path d="M12 19 C11 21 13 22 12 23.4" stroke="${OL}" stroke-width="0.8" fill="none"/>`;
  S.wau = wauIcon(['#f0c84a', '#e85a5a', '#2a4a8a']);
  for (const k of WAU_KITES) I[k.id] = wauIcon(k.colours);
  // Songbird Keeping: a little songbird on a perch, singing (a stickered vector until its painted icon arrives);
  // each kind of bird in its own colours for the bird corner's window (birdIconSVG).
  const birdIcon = ([body, breast, wing]) => `<path d="M3 20.5 L21 20.5" stroke="#9a6a44" stroke-width="2" stroke-linecap="round"/>
    <path d="M6 15 C3 12.5 4 8 8.4 7.4 C9.6 4.6 13.6 4.4 15 7.2 L18.6 8.2 L15.6 9.6 C16.6 13.6 14 17.4 9.6 17.4 L5 21 L6.2 16.4 Z" fill="${body}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M9 11.6 C10.6 15 13.6 15.2 15.2 11.6 C14 13.4 11 13.6 9 11.6 Z" fill="${breast}" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M6.6 10.6 C8.6 9.6 11 10.6 11.4 13 C9.4 13.4 7.6 12.6 6.6 10.6 Z" fill="${wing}" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/>
    <circle cx="13" cy="7.6" r="0.9" fill="${OL}"/><path d="M18.6 4.4 Q20 3.4 21 4.8 M19.4 2 Q21.4 1.2 22.4 3" stroke="${OL}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  S.songbirds = birdIcon(['#8ad0e0', '#f8e8a0', '#3a8aa0']);
  for (const b of SONGBIRDS) S[`bird-${b.id}`] = birdIcon(b.colours);
  T.prayer = S.prayer;
  T.quests = `<path d="M6 3 L18 3 L18 21 L6 21 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M8 7 L16 7 M8 10 L16 10 M8 13 L14 13" stroke="${C.stoneDk}" stroke-width="1"/><circle cx="17" cy="18" r="3" fill="${C.gold}" stroke="${OL}" stroke-width="1"/>`;
  // Stats tab: a pentagon stat chart (no painted art yet, so this SVG is what shows).
  T.stats = `<path d="M12 2.8 L21 9.3 L17.6 20 L6.4 20 L3 9.3 Z" fill="${C.cream}" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>
    <path d="M12 2.8 L12 12 M21 9.3 L12 12 M17.6 20 L12 12 M6.4 20 L12 12 M3 9.3 L12 12" stroke="${C.stoneHi}" stroke-width=".8"/>
    <path d="M12 5.5 L18.2 10.2 L15.2 17 L8.6 16.4 L7.4 10.6 Z" fill="${C.coral}" fill-opacity=".85" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <circle cx="12" cy="5.5" r="1.1" fill="${C.goldHi}" stroke="${OL}" stroke-width=".7"/><circle cx="18.2" cy="10.2" r="1.1" fill="${C.goldHi}" stroke="${OL}" stroke-width=".7"/>`;
  T.achievements = `<path d="M7 4 L17 4 L17 8 C17 12 14 13 12 13 C10 13 7 12 7 8 Z" fill="${C.gold}" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/><path d="M7 5 C4 5 4 9 7 9 M17 5 C20 5 20 9 17 9" fill="none" stroke="${OL}" stroke-width="1.1"/><rect x="10.6" y="13" width="2.8" height="4" fill="${C.goldDk}" stroke="${OL}" stroke-width="1"/><rect x="8" y="17" width="8" height="3" rx="1" fill="${C.stone}" stroke="${OL}" stroke-width="1.1"/>`;


  // ---- Day/night HUD badge: illustrated sun and moon artwork ----
  export const sunIconSVG = (size = 20, cls) => artImg('ui-day', size, cls);
  export const moonIconSVG = (size = 20, cls) => artImg('ui-night', size, cls);

  // ---- Painted UI badges (assets/icons/icon-<name>.webp) ----
  // Decoration on buttons, slots and badges. If a picture can't load it takes
  // itself away, so the control looks just as it did before the art arrived.
  export const UI_ICONS = ['teleport-town', 'teleport-grave', 'prayer-burst', 'blessing-slot', 'legend-ribbon', 'contract-token'];
  export const uiIconHTML = (name, size, cls = '') => `<img class="ui-ic ${cls}" src="assets/icons/icon-${name}.webp" width="${size}" height="${size}" alt="" draggable="false" onerror="this.remove()" />`;

  // ---- Painted gameplay icons (assets/icons/<name>.webp) ----
  // Boss mechanics, world events, the play HUD (Focus, Rested, Grave), the
  // collection log, pets, home, unlocks, mastery and the gear quality tiers.
  // Like the badges above, a picture that can't load takes itself away.
  export const PLAY_ICONS = [
    'mech-safe_circle', 'mech-healers', 'mech-interrupt',
    'event-invasion', 'event-shoal', 'event-meteor', 'event-escort', 'event-champion', 'event-ancient_tree', 'event-weekly_crate',
    'ui-collection_log', 'ui-pets', 'ui-home', 'ui-focus', 'ui-rested', 'ui-grave', 'ui-skill_unlock', 'ui-mastery',
    'ui-places', 'ui-search', 'ui-daily', 'ui-report',   // the Codex's Places and Search, Daily revision, Report card (FX-1)
    // The small controls, one family (UI-5): close, more, edit, settings, postcard, compass, day, night, fold, sort, next target.
    'ui-close', 'ui-more', 'ui-edit', 'ui-settings', 'ui-photo', 'ui-compass', 'ui-day', 'ui-night', 'ui-collapse', 'ui-sort', 'ui-target',
    'ui-faith-cross', 'ui-auto-gather', 'ui-auto-battle', 'ui-auto-quest',
    'ui-account', 'ui-gameplay', 'ui-help', 'ui-perks', 'ui-tip', 'ui-lock', 'ui-bounty', 'ui-life-skills', 'ui-quest-unknown',
    'ui-chat-log', 'ui-objective', 'ui-arena', 'ui-auto',   // the Log title, objective card, Arena and idle Auto (UI-7)
    'ui-attack', 'ui-mrt', 'ui-kampong-home', 'ui-hawker-stall', 'ui-endless-gate', 'ui-monster-journal',
    'ui-story-ch1', 'ui-story-ch2', 'ui-story-ch3', 'ui-story-ch4', 'ui-story-ch5', 'ui-story-ch6',
    'ui-story-ch7', 'ui-story-ch8', 'ui-story-ch9', 'ui-story-ch10', 'ui-story-ch11', 'ui-story-ch12',
    ...['fine', 'superior', 'epic', 'legendary', 'mythic'].map((q) => `quality-${q}`),
  ];
  export const playIconHTML = (name, size, cls = '') => `<img class="ui-ic ${cls}" src="${artSrc(name)}" width="${size}" height="${size}" alt="" draggable="false" onerror="this.remove()" />`;
  /** A small control's painted icon with its old text glyph behind it: the
   *  glyph shows only if the picture fails to load (styles/compact.css, .gl-art). */
  export const glyphArtHTML = (name, glyph, size, cls = '') => `${playIconHTML(name, size, `gl-art ${cls}`)}<span class="gl" aria-hidden="true">${glyph}</span>`;
  export const storyBadgeHTML = (chapter, size) => glyphArtHTML(`ui-story-${chapter.id}`, chapter.reward.badge, size, 'story-badge-art');
  /** Each world event kind's icon (data/worldevents.js EVENT_KINDS). */
  export const EVENT_ICON = { invasion: 'event-invasion', shoal: 'event-shoal', meteor: 'event-meteor', escort: 'event-escort',
    rampage: 'event-champion', grove: 'event-ancient_tree' };
  /** A boss mechanic's icon by its type. */
  export const mechIcon = (type) => ({ circle: 'mech-safe_circle', adds: 'mech-healers', cast: 'mech-interrupt' })[type] || null;

  // Trace only the navy silhouette and keep the original padding so thin
  // strokes at the edge of the 24x24 box stay visible.
  const INK_FILTER = `<filter id="aw-icon-ink" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius="1" result="ink"/>
    <feFlood flood-color="${OL}"/><feComposite in2="ink" operator="in" result="navy"/>
    <feMerge><feMergeNode in="navy"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;
  // The baby already has a complete dark contour at icon scale.
  const inkIcon = (inner) => inner === S.parenting ? inner : `<defs>${INK_FILTER}</defs><g filter="url(#aw-icon-ink)"><g transform="translate(2.2 2.2) scale(0.817)">${inner}</g></g>`;

  function svg(inner, size, cls) {
    return `<svg class="${cls || ''}" width="${size}" height="${size}" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" style="display:block">${inkIcon(inner)}</svg>`;
  }

  function svgString(inner) {
    return '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24">' + inkIcon(inner) + '</svg>';
  }

  // SVG markup helpers (DOM use: inventory, equipment, skills, shops, tabs).
  // Items with sticker art render as an <img>; the rest stay inline vectors.
  const briefcaseArtRevision = '?v=dec3-briefcases';
  // The six job classes' December repaints (PRF-2C to PRF-4D): their boss
  // signature weapons and their free-standing ability and spell stickers get
  // a fresh URL, so returning players don't keep the cached medallions.
  const DEC_JOBS = ['social_influencer', 'financial_advisor', 'property_agent', 'middle_manager', 'startup_founder', 'personal_trainer'];
  const DEC_STICKERS = new Set([
    'close_the_deal', 'compound_interest', 'disrupt', 'diversify', 'dollar_cost_averaging', 'feel_the_burn', 'going_viral',
    'hockey_stick_growth', 'like_comment_subscribe', 'low_hanging_fruit', 'many_interested_parties', 'never_skip_leg_day',
    'one_more_rep', 'out_of_office', 'past_performance', 'pivot', 'protein_shake', 'rare_unit', 'reply_all', 'ring_light_flash',
    'series_a', 'sponsored_content', 'synergy', 'viewing_by_appointment',
  ].map((id) => `ability-${id}`).concat(['chart', 'circleback', 'coldcall', 'dividend', 'fineprint', 'lastemail', 'offline', 'quicksync']
    .map((id) => `spell-${id}_strike`)));
  const JOB_METAL_FILES = new Set(['dragon', 'obsidian', 'celestial', 'eternal'].flatMap((tier) =>
    ['barber_shears', 'flower_basket', 'first_aid_kit', 'rescue_net', 'rescue_hose', 'patrol_baton',
      'service_spanner', 'steering_wheel', 'service_carbine', 'folding_umbrella'].map((weapon) => `item-${tier}_${weapon}`)));
  // Some items also appear as interface symbols, such as the Codex's arcane shard.
  const ISLAND_STICKERS = new Set(['item-attack_potion', 'item-laksa', 'item-gold_ore', 'item-ruby', 'item-arcane_shard']);
  const artQuery = (file) => {
    if (ISLAND_STICKERS.has(file)) return '?v=dec-island-stickers';
    if (JOB_METAL_FILES.has(file)) return '?v=dec3-metals';
    return DEC_STICKERS.has(file) || (file.startsWith('item-sig_') && DEC_JOBS.some((c) => file.endsWith(`_${c}`)))
      ? '?v=dec-repaint' : '';
  };
  const repaintedFieldFinds = new Set([
    'field_find_propolis', 'field_find_finger_lime', 'field_find_raw_hybrid_grouper',
    'field_find_raw_swordfish', 'field_find_raw_dragon_arowana', 'field_find_raw_shark',
  ]);
  // Refresh the collection drawings together for the bag, gear and ground loot.
  // The older Lantern cape and Monsoon class items keep their existing URLs.
  const repaintedItems = new Set([
    'jasper_swallow', 'rhodonite_bloom', 'fluorite_aegis', 'fieldwork_moonvine_diadem_kit',
    ...Object.keys(PARADE_LIGHTS),
  ]);
  const itemArtRevision = (id) => {
    if (ITEMS[id]?.roundKind === 'rifle') return '?v=rifle';
    if (repaintedItems.has(id)) return '?v=inventory-illustrations';
    if (repaintedFieldFinds.has(id)) return '?v=field-find-stickers';
    return ITEMS[id]?.equip?.weaponType === 'clipboard' ? briefcaseArtRevision : artQuery(`item-${id}`);
  };
  // Page-relative in a browser: the published site bundles this module into
  // js/ (tools/build-site.mjs), where a module-relative path would miss.
  // Headless (tests) there is no page, so it stays module-relative.
  const stickerRoot = globalThis.document?.baseURI
    ? new URL('assets/icons/', globalThis.document.baseURI).href
    : new URL('../../assets/icons/', import.meta.url).href;
  const ROD_BADGE = {
    fishing: `<circle cx="8" cy="8" r="7" fill="#207c96" stroke="#16334e" stroke-width="1.4"/>
      <path d="M8 3.3 V5.5" stroke="#f7f8e8" stroke-width="1.2" stroke-linecap="round"/>
      <circle cx="8" cy="9" r="3.5" fill="#f7f8e8"/>
      <path d="M4.5 9 H11.5 A3.5 3.5 0 0 1 4.5 9" fill="#ee886b"/>`,
    combat: `<path d="M2 2.3 H14 V8 C14 11 11.5 13.3 8 15 C4.5 13.3 2 11 2 8 Z" fill="#a83743" stroke="#512234" stroke-width="1.4"/>
      <path d="M6 10.5 L11 5 M5 10 L7.7 12 M10 10.5 L5 5 M8.3 12 L11 10" fill="none" stroke="#fff1cc" stroke-width="1.5" stroke-linecap="round"/>`,
  };
  function rodBadge(item, size) {
    const role = item?.tool === 'rod' ? 'fishing' : item?.equip?.weaponType === 'casting_rod' ? 'combat' : null;
    if (!role) return '';
    const width = Math.max(8, Math.min(20, Math.round(size * .42)));
    return `<svg class="rod-role-${role}" aria-hidden="true" viewBox="0 0 16 16" style="width:${width}px;height:${width}px;position:absolute;right:0;bottom:0;pointer-events:none;z-index:1">${ROD_BADGE[role]}</svg>`;
  }
  // Material variants share their fitting's painted sticker and canvas cache.
  const itemArtId = id => ITEMS[id]?.fieldTemplate || id;
  export function itemIconSVG(id, size = 28, cls) {
    id = itemArtId(id);
    if (ITEM_ART.has(id)) {
      const revision = itemArtRevision(id);
      const image = artImg(`item-${id}`, size, cls, undefined, revision);
      // Mark the role on item UI only. The two rod rigs still use the original stickers.
      const badge = rodBadge(ITEMS[id], size);
      // Reuse the sticker as the mask so the glint follows its silhouette.
      if (ITEMS[id]?.aworthy) return `<span class="aworthy-icon" style="--aworthy-sticker:url('${stickerRoot}item-${id}.webp${revision}')">${image}${badge}</span>`;
      if (badge) return `<span class="rod-item-icon" style="position:relative;display:inline-grid;vertical-align:middle;flex:none">${image}${badge}</span>`;
      return image;
    }
    const borrowed = borrowedArt(id);
    if (!borrowed) return svg(I[id] || I.coins, size, cls);
    const image = artImg(`item-${borrowed.file}`, size, cls, borrowed.tint, itemArtRevision(borrowed.file));
    if (ITEMS[id]?.raidTreasure && ITEMS[id].fieldBase) {
      const width = Math.max(9, Math.min(24, Math.round(size * .4)));
      return `<span class="fieldwork-item-icon" style="position:relative;display:inline-grid;vertical-align:middle;flex:none">${image}
        <svg aria-hidden="true" viewBox="0 0 18 18" style="width:${width}px;height:${width}px;position:absolute;right:0;bottom:0;pointer-events:none">
          <circle cx="9" cy="9" r="8" fill="#ffdc83" stroke="${OL}" stroke-width="1.5"/>
          <path d="M5 13Q2 5 14 4Q14 15 5 13ZM4 15L11 8" fill="#65c695" stroke="${OL}" stroke-width="1.5" stroke-linecap="round"/>
        </svg></span>`;
    }
    // Keep the role badge on borrowed rod pictures too.
    const badge = rodBadge(ITEMS[id], size);
    return badge ? `<span class="rod-item-icon" style="position:relative;display:inline-grid;vertical-align:middle;flex:none">${image}${badge}</span>` : image;
  }
  // A-Worthy mascot artwork, where it exists, replaces the stickered vectors.
  // Items with A-Worthy mascot-sticker artwork (assets/icons/item-<id>.webp).
  const ITEM_ART = new Set([
    ...PORT_RESOURCES.map(r => r.drop),
    ...ISLAND_GATHERING.flatMap(({ logs, stone, result }) => [logs, stone, result]),
    ...TRAILS.map(t => t.item),
    ...Object.keys(PARADE_LIGHTS),
    ...Object.keys(MONSOON_RELICS), ...Object.keys(MONSOON_GEAR), ...Object.keys(MONSOON_TACKLE),
    'rhu_surf_rod',
    // Herbs, fibres, papers and teas (IC-65).
    'sea_purslane', 'saltgrass_fibre', 'glade_ginger', 'lemon_myrtle_leaf', 'rattan_fibre',
    'torch_lily_petal', 'rush_fibre', 'silverleaf', 'silverreed', 'cloud_ginger_root',
    'star_sedge', 'dawnfern_frond', 'dawn_silk', 'rattan_paper', 'rush_paper',
    'silverreed_paper', 'star_sedge_paper', 'dawn_silk_paper', 'changi_ink_paper', 'damar_glade_tea',
    'lemon_myrtle_tea', 'finger_lime_tea', 'silverleaf_tea', 'sunfruit_tea',
    // Local ingredients, dishes and crops (IC-66).
    'dawn_lily_tea', 'changi_salt_jar', 'red_rice_seed', 'red_rice', 'finger_lime_seed',
    'finger_lime', 'sunfruit_seed', 'sunfruit', 'dawn_lily_seed', 'dawn_lily',
    'grilled_crescent_grunter', 'grilled_longfin_squid', 'grilled_tiger_barb', 'steamed_sand_whiting', 'ubin_grunter_rice',
    'changi_purslane_squid', 'myrtle_quail_rice', 'raw_quail', 'mandai_prospectors_infusion', 'civet_trail_tonic',
    'sunbird_draught', 'empyrean_elixir', 'reef_squid_ink', 'civet_fur',
    // Timber, minerals and gathered materials (IC-67).
    'rhu_logs', 'damar_logs', 'simpoh_logs', 'nyatoh_logs', 'jelutong_logs',
    'keruing_logs', 'empyrean_logs', 'empyrean_ash', 'shale', 'quartzite',
    'ochre_clay', 'moonstone', 'brine_clay', 'kiln_clay', 'empyrean_ore',
    'empyrean_bar', 'rough_mandai_garnet', 'polished_mandai_garnet', 'damar_resin', 'prism_glass',
    'glazed_tile_fragment', 'pistol_shrimp_shell', 'flying_frog_membrane', 'sunbird_feather',
    // Equipment, ammunition and gathering tools (IC-68).
    'simurgh_pinions', 'weathered_net_cord', 'rhu_shortbow', 'damar_resin_wand', 'mandai_canopy_ring',
    'moonstone_ring', 'empyrean_arrow', 'empyrean_rounds', 'empyrean_trowel', 'empyrean_axe',
    'empyrean_pickaxe', 'empyrean_rod', 'empyrean_harpoon', 'empyrean_snare', 'empyrean_net',
    'empyrean_lobster_pot',
    // Enchanting's painted stickers (IC-45 to IC-49; the Empyrean glyphs and charms, IC-63 and IC-64).
    ...Object.keys(enchantItems()),
    'empyrean_plank', 'empyrean_nails', 'empyrean_lantern_stand',   // IC-64
    'raincap_mushroom', 'raincap_soup',
    ...rewardGear.filter(([id]) => !ITEMS[id]?.artFrom).map(([id]) => id),
    'coins', 'bronze_axe', 'bronze_pickaxe', 'small_net', 'tinderbox', 'hammer',
    'logs', 'oak_logs', 'willow_logs',
    'copper_ore', 'tin_ore', 'iron_ore', 'coal', 'bronze_bar', 'iron_bar', 'silver_bar', 'gold_bar',
    'raw_trout', 'raw_sardine', 'raw_anchovy', 'chicken_rice', 'roti_prata',
    'bronze_dagger', 'bronze_sword', 'bronze_scimitar',
    // Batch 09: mithril/adamant/rune gear, ranged & magic kit, runes.
    'mithril_gauntlets', 'mithril_boots', 'adamant_dagger', 'adamant_sword', 'adamant_mace',
    'adamant_longsword', 'adamant_battleaxe', 'adamant_warhammer', 'adamant_2h_sword',
    'adamant_med_helm', 'adamant_full_helm', 'adamant_chainbody', 'adamant_platebody',
    'adamant_platelegs', 'adamant_sq_shield', 'adamant_kiteshield', 'adamant_gauntlets',
    'adamant_boots', 'rune_dagger', 'rune_sword', 'studded_body', 'dragonhide_coif', 'staff',
    'magic_staff', 'ancient_staff', 'mind_rune', 'occult_necklace', 'magic_shortbow', 'coif',
    'leather_chaps', 'dragonhide_body', 'dragonhide_chaps', 'mystic_staff', 'air_rune',
    'water_rune', 'earth_rune', 'fire_rune', 'chaos_rune', 'death_rune', 'blood_rune',
    'mithril_mace', 'mithril_longsword', 'mithril_battleaxe', 'mithril_warhammer',
    'mithril_2h_sword', 'mithril_med_helm', 'mithril_chainbody', 'mithril_platelegs',
    'mithril_sq_shield', 'mithril_kiteshield',
    // Artwork Parts 1-5: food, fish, logs, ores, bars, gems, jewellery,
    // bronze-to-dragon gear, ranged/magic kit, boss uniques, clues and caskets.
    'adamant_arrow', 'adamant_bar', 'adamant_scimitar', 'adamantite_ore', 'amulet_of_power',
    'amulet_of_strength', 'anchovy', 'angsana_logs', 'bamboo', 'barramundi', 'batik_cape',
    'blessed_halo', 'boar_tusk', 'bones', 'bowl', 'bronze_2h_sword', 'bronze_arrow',
    'bronze_battleaxe', 'bronze_boots', 'bronze_chainbody', 'bronze_full_helm', 'bronze_gauntlets',
    'bronze_helm', 'bronze_kiteshield', 'bronze_longsword', 'bronze_mace', 'bronze_med_helm',
    'bronze_platebody', 'bronze_platelegs', 'bronze_sq_shield', 'bronze_warhammer', 'burnt_fish',
    'champions_cape', 'champions_helm', 'chilli', 'chisel', 'clay', 'clue_scroll_easy',
    'clue_scroll_hard', 'clue_scroll_medium', 'cobia', 'cooked_chicken', 'coral_trout',
    'cursed_cutlass', 'diamond', 'diamond_amulet', 'diamond_ring', 'djinn_lamp', 'dragon_2h_sword',
    'dragon_battleaxe', 'dragon_boots', 'dragon_chainbody', 'dragon_dagger', 'dragon_full_helm',
    'dragon_gauntlets', 'dragon_kiteshield', 'dragon_longsword', 'dragon_mace', 'dragon_med_helm',
    'dragon_platebody', 'dragon_platelegs', 'dragon_scimitar', 'dragon_sq_shield', 'dragon_sword',
    'dragon_warhammer', 'eel', 'egg', 'emerald', 'emerald_amulet', 'emerald_ring', 'feather',
    'fire_cape', 'fish_pie', 'galangal', 'garuda_wings', 'giant_snakehead', 'glass_orb',
    'gold_amulet', 'gold_ore', 'gold_ring', 'golden_snapper', 'granite', 'granite_body',
    'granite_helm', 'granite_legs', 'granite_maul', 'granite_shield', 'grouper', 'hydra_leather',
    'iron_2h_sword', 'iron_arrow', 'iron_battleaxe', 'iron_boots', 'iron_chainbody', 'iron_dagger',
    'iron_full_helm', 'iron_gauntlets', 'iron_kiteshield', 'iron_longsword', 'iron_mace',
    'iron_med_helm', 'iron_platebody', 'iron_platelegs', 'iron_scimitar', 'iron_sq_shield',
    'iron_sword', 'iron_warhammer', 'island_aegis', 'jug', 'kampong_gauntlets', 'kaya_toast',
    'laksa', 'lantern', 'laterite', 'leather_body', 'lemongrass', 'leviathan_trident', 'limestone', 'lobster',
    'longfin_trevally', 'mackerel', 'magic_logs', 'mahogany_logs', 'mangrove_jack', 'mangrove_logs',
    'manta_ray', 'maple_logs', 'maple_shortbow', 'marble_goby', 'meat_pie', 'megalodon_jaw',
    'merdeka_medallion', 'merlion_blade', 'mithril_arrow', 'mithril_bar', 'mithril_dagger',
    'mithril_full_helm', 'mithril_ore', 'mithril_platebody', 'mithril_scimitar', 'mithril_sword',
    'molten_glass', 'mystic_bottom', 'mystic_hat', 'mystic_top', 'oak_shortbow', 'pandan_leaves',
    'peacock_bass', 'phantom_robe', 'pie_dish', 'pike', 'pot', 'quartz', 'raw_barramundi', 'raw_chicken',
    'raw_eel', 'raw_giant_snakehead', 'raw_golden_snapper', 'raw_grouper', 'raw_lobster',
    'raw_longfin_trevally', 'raw_mackerel', 'raw_mangrove_jack', 'raw_manta_ray', 'raw_marble_goby',
    'raw_peacock_bass', 'raw_pike', 'raw_red_drum', 'raw_red_snapper', 'raw_salmon', 'raw_shark',
    'raw_speckled_temensis', 'raw_stingray', 'raw_swordfish', 'raw_tenggiri', 'raw_tilapia',
    'raw_gourami', 'steamed_gourami', 'raw_striped_mullet', 'grilled_striped_mullet', 'raw_rabbitfish', 'sambal_rabbitfish',
    'raw_tiger_barb', 'raw_sand_whiting',
    'raw_glass_perchlet', 'crispy_perchlets', 'raw_flower_crab', 'chilli_flower_crab',
    'raw_empyrean_voidfin', 'empyrean_voidfin_fillets', 'sea_lettuce', 'sea_lettuce_broth', 'empyrean_nacre', 'empyrean_dive_suit',
    'raw_tuna', 'red_drum', 'red_snapper', 'revenant_cape', 'reward_casket_easy',
    'reward_casket_hard', 'reward_casket_medium', 'ring_of_kampong', 'ring_of_might', 'ruby',
    'ruby_amulet', 'ruby_ring', 'rune_2h_sword', 'rune_arrow', 'rune_bar', 'rune_battleaxe',
    'rune_boots', 'rune_chainbody', 'rune_full_helm', 'rune_gauntlets', 'rune_kiteshield',
    'rune_longsword', 'rune_mace', 'rune_med_helm', 'rune_platebody', 'rune_platelegs',
    'rune_scimitar', 'rune_sq_shield', 'rune_warhammer', 'runite_ore', 'salmon', 'sandstone',
    'sapphire', 'sapphire_amulet', 'sapphire_ring', 'sardine', 'seafood_platter', 'seafood_stew',
    'seraph_blade', 'shadow_cloak', 'shark', 'shortbow', 'silver_ore', 'slayer_helmet',
    'slayer_ring', 'songket_cape', 'speckled_temensis', 'steel_2h_sword', 'steel_arrow',
    'steel_bar', 'steel_battleaxe', 'steel_boots', 'steel_chainbody', 'steel_dagger',
    'steel_full_helm', 'steel_gauntlets', 'steel_kiteshield', 'steel_longsword', 'steel_mace',
    'steel_med_helm', 'steel_platebody', 'steel_platelegs', 'steel_scimitar', 'steel_sq_shield',
    'steel_sword', 'steel_warhammer', 'stingray', 'swordfish', 'teak_logs', 'tembusu_logs',
    'tenggiri', 'threadfin', 'tiger_fang', 'tiger_kris', 'tilapia', 'trades_cape', 'treant_shield',
    'trout', 'tuna', 'turmeric', 'vial', 'void_blade', 'warlord_cape', 'white_pomfret',
    'willow_shortbow', 'wizard_hat', 'wizard_robe_bottom', 'wizard_robe_top', 'wooden_shield',
    'worthy_sigil', 'yew_logs', 'yew_shortbow',
    // Elemental staves, dragonhide vambraces, nature rune.
    'air_staff', 'water_staff', 'earth_staff', 'fire_staff', 'nature_staff', 'chaos_staff', 'death_staff', 'blood_staff', 'dragonhide_vambraces', 'nature_rune',
    // Batch 10: the Eternal armour set, wands, endgame bows, longbows, whips, claws, halberds and cooked fish.
    ...['med_helm', 'full_helm', 'chainbody', 'platebody', 'platelegs', 'plateskirt', 'sq_shield', 'kiteshield', 'buckler', 'gauntlets', 'boots'].map((p) => `eternal_${p}`),
    'apprentice_wand', 'oak_wand', 'teak_wand', 'maple_wand', 'mystic_wand', 'master_wand',
    'dark_bow', 'crystal_bow', 'twisted_bow', 'jade_bow', 'starmetal_bow', 'celestial_bow', 'eternal_bow',
    'longbow', 'oak_longbow', 'willow_longbow', 'maple_longbow', 'yew_longbow', 'magic_longbow', 'dragon_longbow',
    ...['obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal'].flatMap((m) => [`${m}_wand`, `${m}_longbow`]),
    'leather_whip', 'rattan_whip', 'studded_whip', 'serpent_whip', 'coral_whip', 'orchid_whip', 'dragon_whip', 'celestial_whip',
    'jade_whip', 'starmetal_whip', 'astral_whip', 'eternal_whip',
    ...['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal']
      .flatMap((m) => [`${m}_claws`, `${m}_halberd`]),
    'giant_trevally', 'diamond_trevally', 'hybrid_grouper', 'climbing_perch', 'ikan_keli', 'belida', 'arapaima', 'arowana', 'milkfish', 'queenfish',
    // Batch 11: the silk, golden and jade dancer outfits, starhide and eternal hide, astral and eternal robes.
    ...['silk', 'golden', 'jade'].flatMap((t) => ['headdress', 'dancer_top', 'dancer_skirt', 'bangles', 'slippers', 'sash'].map((p) => `${t}_${p}`)),
    ...['starhide', 'eternalhide'].flatMap((t) => ['coif', 'body', 'chaps', 'vambraces'].map((p) => `${t}_${p}`)),
    ...['astral', 'eternal'].flatMap((t) => [`${t}_hat`, `${t}_robe_top`, `${t}_robe_bottom`]),
    'dragon_arrow', 'jade_arrow', 'starmetal_arrow', 'eternal_arrow',
    // Batch 12: the Eternal dancer outfit and weapons, endgame staves, tomes, plateskirts, bucklers and the Jade armour set.
    ...['headdress', 'dancer_top', 'dancer_skirt', 'bangles', 'slippers', 'sash'].map((p) => `eternal_${p}`),
    ...['dagger', 'sword', 'scimitar', 'mace', 'longsword', 'battleaxe', 'warhammer', '2h_sword'].map((w) => `eternal_${w}`),
    'obsidian_staff', 'jade_staff', 'imperial_staff', 'starmetal_staff', 'celestial_staff', 'eternal_staff', 'novice_tome', 'arcane_tome', 'merlion_tome',
    ...['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon'].flatMap((m) => [`${m}_plateskirt`, `${m}_buckler`]),
    ...['med_helm', 'full_helm', 'chainbody', 'platebody', 'platelegs', 'plateskirt', 'sq_shield', 'kiteshield', 'buckler', 'gauntlets', 'boots'].map((p) => `jade_${p}`),
    // Batch 13: the Orichalcum, Starmetal and Celestial armour sets, and Jade and Celestial weapons.
    ...['orichalcum', 'starmetal', 'celestial'].flatMap((m) => ['med_helm', 'full_helm', 'chainbody', 'platebody', 'platelegs', 'plateskirt', 'sq_shield', 'kiteshield', 'buckler', 'gauntlets', 'boots'].map((p) => `${m}_${p}`)),
    ...['jade', 'celestial'].flatMap((m) => ['dagger', 'sword', 'scimitar', 'mace', 'longsword', 'battleaxe', 'warhammer', '2h_sword'].map((w) => `${m}_${w}`)),
    // Batch 14: Obsidian armour, Obsidian and Orichalcum weapons, and every katana.
    ...['med_helm', 'full_helm', 'chainbody', 'platebody', 'platelegs', 'plateskirt', 'sq_shield', 'kiteshield', 'buckler', 'gauntlets', 'boots'].map((p) => `obsidian_${p}`),
    ...['obsidian', 'orichalcum', 'starmetal'].flatMap((m) => ['dagger', 'sword', 'scimitar', 'mace', 'longsword', 'battleaxe', 'warhammer', '2h_sword'].map((w) => `${m}_${w}`)),
    ...['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal'].flatMap((m) => [`${m}_katana`, `${m}_spear`]),
    // Batch 15: life-skill goods (seeds, crops, potions, Hunter kit), raw fish, fishing gear, foods and trinkets.
    ...['chilli', 'kangkong', 'pandan_leaves', 'lemongrass', 'sweet_potato', 'sireh_leaf', 'tongkat_ali', 'misai_kucing', 'hempedu_bumi',
      'butterfly_pea', 'rambutan', 'ginseng', 'mangosteen', 'durian', 'lingzhi', 'snow_lotus', 'peach_of_immortality'].map((c) => `${c}_seed`),
    'kangkong', 'sweet_potato', 'sireh_leaf', 'tongkat_ali', 'misai_kucing', 'hempedu_bumi', 'butterfly_pea', 'rambutan', 'ginseng',
    'mangosteen', 'durian', 'lingzhi', 'snow_lotus', 'peach_of_immortality',
    'attack_potion', 'strength_potion', 'defence_potion', 'ranging_potion', 'magic_potion', 'healing_potion', 'super_attack',
    'super_strength', 'super_defence', 'super_ranging', 'super_magic', 'super_healing', 'elixir_of_temasek', 'immortal_elixir',
    'knife', 'hunting_snare', 'arrow_shaft', 'squirrel_pelt', 'lizard_skin', 'python_skin', 'croc_hide', 'raw_venison', 'venison',
    'raw_boar_meat', 'boar_steak', 'hornbill_casque', 'qilin_mane',
    ...['giant_trevally', 'diamond_trevally', 'hybrid_grouper', 'climbing_perch', 'ikan_keli', 'belida', 'arapaima', 'arowana',
      'milkfish', 'queenfish', 'threadfin', 'white_pomfret', 'coral_trout', 'cobia'].map((f) => `raw_${f}`),
    'fishing_rod', 'lobster_pot', 'harpoon', 'fishing_bait', 'pearl', 'birds_nest', 'satay', 'nasi_lemak',
    'merlion_amulet', 'amulet_of_glory', 'mark_of_grace',
  ]);
  // Weapons of the newer classes (pistols, shurikens, canes) and scout leather: painted stickers.
  ITEM_ART.add('hide_vest');
  ITEM_ART.add('upgrade_stone'); ITEM_ART.add('upgrade_ward');
  // Tinkering's cogs, parts, gadgets and repair kit: painted (IC-50 to IC-54).
  for (const id of TINKER_ITEM_IDS) ITEM_ART.add(id);
  for (const t of ['bronze', 'iron', 'steel', 'mithril', 'adamant', 'rune', 'dragon', 'obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal']) {
    for (const w of ['pistol', 'shuriken', 'cane', 'scout_hood', 'scout_jerkin', 'scout_breeches']) ITEM_ART.add(`${t}_${w}`);
    // Class weapons, quivers, Fisher tackle boxes, and scout, hide and mage gloves and boots.
    for (const w of ['orb', 'fan', 'rifle', 'quiver', 'tackle_box',
      'scout_gloves', 'scout_boots', 'hide_vambraces', 'hide_boots', 'mage_gloves', 'mage_boots']) ITEM_ART.add(`${t}_${w}`);
    // The Monk's monk knuckles and monk gloves and the Zealot's censers (art pack IC-2 to IC-4).
    for (const w of ['knuckles', 'monk_gloves', 'censer']) ITEM_ART.add(`${t}_${w}`);
  }
  // Art batch 1: endgame ores, bars, logs and ashes, the bone kinds, the refine
  // scroll, prayer trinkets and capes, and every boss signature weapon.
  for (const id of ['obsidian_shard', 'orichalcum_ore', 'raw_jade', 'starmetal_ore', 'celestial_crystal', 'eternal_ore',
    ...['obsidian', 'orichalcum', 'jade', 'starmetal', 'celestial', 'eternal'].map((m) => `${m}_bar`),
    'seraya_logs', 'meranti_logs', 'chengal_logs', 'starwood_logs', 'moonwood_logs', 'eternal_heartwood',
    'gelam_logs', 'sea_apple_logs',
    'fine_ash', 'ember_ash', 'star_ash', 'ghost_ash', 'eternal_ash',
    'big_bones', 'heavy_bones', 'ancient_bones', 'spirit_bones', 'champion_bones', 'titan_bones', 'dragon_bones', 'fiend_bones', 'legend_bones',
    'refine_scroll', 'pearl_ring', 'pearl_amulet', 'holy_beads', 'ring_of_devotion', 'pilgrim_cape', 'temple_pendant', 'ring_of_serenity',
    'lantern_cape', 'starlit_pendant']) ITEM_ART.add(id);
  // The bestiary expansion's bosses' weapons: those listed in SIG_ART have their own
  // stickers (art packs 08 and 09); any without one borrow one below.
  // (Extra drops, bossWeapons.js's ascended and late-class weapons, borrow one too until theirs arrive.)
  const NEW_SIG = new Set([...BESTIARY_BOSSES.map((b) => `sig_${b.id}`), ...Object.keys(ITEMS).filter((id) => ITEMS[id].signature && id !== `sig_${ITEMS[id].signature.boss}`)]);
  const SIG_ART = new Set(['toman_tyrant', 'ubin_quarry_python', 'kopitiam_roach_queen', 'bakau_mud_lobster', 'strangler_fig_mother',
    'kranji_bullfrog_emperor', 'sea_eagle_sovereign', 'slag_titan', 'arowana_emperor', 'toyol_kingpin',
    'atlas_moth_empress', 'jembalang_lord', 'krait_matriarch', 'duyung_queen', 'great_argus_monarch',
    'typhoon_mother', 'void_eel_leviathan', 'todak_king', 'jade_moon_hare', 'fenghuang',
    // The Monk's, Priest's and Zealot's ascended weapons (art pack IC-2 to IC-4).
    'spirit_of_badang_monk', 'jade_moon_hare_priest', 'eternal_wyrm_zealot',
    'harimau_jadian_monk', 'macaque_alpha_monk', 'punggol_lantern_spirit_priest', 'lion_of_light_priest', 'dragon_kiln_wyrm_zealot', 'nian_beast_zealot',
    // Their next three each have their own painted sticker (IC-60).
    'tuas_crane_colossus_monk', 'shadow_panther_monk', 'timah_drake_monk', 'drowned_admiral_priest', 'kusu_tortoise_priest', 'buaya_putih_priest',
    'rift_tyrant_zealot', 'hungry_ghost_king_zealot', 'molten_golem_zealot',
    // Dedicated ascended-weapon stickers from the IC-21 art return.
    'jade_dragon_sniper', 'jade_dragon_ranger', 'fenghuang_pistoler',
    'fenghuang_gladiator', 'celestial_garuda_merchant', 'celestial_garuda_corsair',
    'jade_moon_hare_samurai', 'spirit_of_badang_rogue', 'singa_of_temasek_swordsman',
    'todak_king_brawler', 'eternal_wyrm_berserker', 'jenglot_sovereign_halberdier'].map((b) => `sig_${b}`));
  // The new boss drops have their own inlaid weapon art (IC-62), as do the
  // champion rings, amulets and capes from the same art pack.
  for (const { id } of EXPANDED_SIGS) SIG_ART.add(id);
  for (const [id, it] of Object.entries(ITEMS)) {
    const profession = PROFESSIONS.find(({ weapon }) => weapon === it.equip?.weaponType);
    if (!profession) continue;
    // Job weapons with artFrom get their own stickers as they arrive in ITEM_ART.
    if (!it.artFrom) ITEM_ART.add(id);
    if (it.signature && PROFESSION_BY_ID[it.signature.classId]) SIG_ART.add(id);
    I[id] ||= I[profession.style === 'magic' ? 'staff' : profession.style === 'ranged' ? 'fishing_rod' : 'bronze_mace'];
  }
  for (const [id, it] of Object.entries(ITEMS)) if (it.signature && (!NEW_SIG.has(id) || SIG_ART.has(id))) ITEM_ART.add(id);
  for (const { id } of CHAMPION_GEAR) ITEM_ART.add(id);
  ITEM_ART.add(AWORTHY_CREST);
  I[AWORTHY_CREST] = I.merdeka_medallion;
  for (const { material, fallback } of HIGH_TIERS) {
    ITEM_ART.add(material);
    I[material] = I[fallback] || I.ruby;
  }
  for (const { id, base } of AWORTHY_EQUIPMENT) {
    ITEM_ART.add(id);
    I[id] = I[base] || I.coins;
    for (const tier of HIGH_TIERS) {
      const gear = highGearId(tier, id);
      ITEM_ART.add(gear);
      I[gear] ||= I[id];
    }
  }
  for (const id of TRADE_ITEM_ART) {
    ITEM_ART.add(id);
    if (/^(monsoon|lantern|christmas)_/.test(id)) repaintedItems.add(id);
    I[id] ||= ITEMS[id].heal ? I.bowl : ITEMS[id].potion ? I.vial : I.pandan_leaves;
  }
  const classGearFallback = {
    ...rewardFallback, hands: I.kampong_gauntlets, feet: I.bronze_boots,
  };
  for (const { id, slot } of CLASS_EQUIPMENT) {
    ITEM_ART.add(id);
    I[id] = classGearFallback[slot];
  }
  // Gameplay art pack: endgame fish and dishes, crops and seeds, brews, Hunter
  // catches and lures, jewellery, the casino chip and Pest Control's goods.
  for (const id of ['raw_dorado', 'grilled_dorado', 'raw_bluefin_tuna', 'tuna_sashimi', 'raw_sailfish', 'sambal_sailfish',
    'raw_moonfish', 'moonfish_curry', 'raw_rift_eel', 'rift_eel_claypot', 'raw_dragon_arowana', 'arowana_feast', 'boar_rendang', 'fish_head_curry',
    ...['torch_ginger', 'black_nutmeg', 'golden_durian', 'starbloom', 'moon_orchid', 'eternal_lotus'].flatMap((c) => [c, `${c}_seed`]),
    ...DURIAN_CULTIVARS.flatMap(([id]) => [id, `${id}_seed`]),
    'anglers_brew', 'trackers_brew', 'prospectors_brew', 'super_might_potion', 'super_haste_potion', 'tigers_focus',
    'garuda_draught', 'naga_elixir', 'phoenix_elixir', 'barbed_hooks', 'feather_lure', 'bamboo_decoy',
    'pangolin_scales', 'colugo_fur', 'tiger_whisker', 'garuda_plume', 'naga_scale', 'phoenix_ember', 'casino_chip',
    'obsidian_ring', 'orichalcum_amulet', 'jade_ring', 'star_amulet', 'celestial_ring', 'eternal_amulet',
    'pest_token', 'hunter_bait', 'forager_lamp', 'codex_quill', 'mosquito_net_cape']) ITEM_ART.add(id);
  // Every tier has separate short and long stickers, including special rounds.
  const ROUNDS = Object.keys(ITEMS).filter(id => ITEMS[id].roundKind);
  for (const id of ROUNDS) ITEM_ART.add(id);
  // Every gathering tool from iron to eternal has its own painted icon.
  for (const [id, it] of Object.entries(ITEMS)) if (it.toolTier > 0 && !it.artFrom) ITEM_ART.add(id);
  // New-skills art pack (IC-6 to IC-20): every Diving, Construction, Hawkering and
  // Archaeology item, encrusted relics included. Each wins over the sticker it borrowed (`artFrom`).
  for (const id of [
    'seashell', 'sea_glass', 'oyster_shell', 'coral_fragment', 'cowrie_shell', 'mother_of_pearl', 'sunken_trinket',
    'black_coral', 'dragon_coral', 'abyssal_nacre', 'moon_shell', 'star_coral', 'rift_coral', 'eternal_conch', 'snorkel',
    'dive_mask', 'swim_fins', 'wetsuit', 'air_tank', 'rebreather', 'obsidian_dive_helm', 'orichalcum_dive_suit', 'jade_fins',
    'starmetal_rebreather', 'celestial_dive_helm', 'eternal_dive_suit', 'seed_pearl', 'lustrous_pearl', 'golden_pearl',
    'perfect_pearl', 'lustrous_pearl_ring', 'lustrous_pearl_amulet', 'golden_pearl_ring', 'golden_pearl_amulet',
    'perfect_pearl_amulet', 'plank', 'oak_plank', 'teak_plank', 'mahogany_plank', 'yew_plank', 'magic_plank', 'seraya_plank',
    'meranti_plank', 'chengal_plank', 'starwood_plank', 'moonwood_plank', 'heartwood_plank', 'brick', 'bronze_nails',
    'iron_nails', 'steel_nails', 'mithril_nails', 'adamant_nails', 'rune_nails', 'obsidian_nails', 'orichalcum_nails',
    'jade_nails', 'starmetal_nails', 'celestial_nails', 'eternal_nails', 'wooden_stool', 'oak_chair', 'teak_table',
    'mahogany_cabinet', 'yew_bookcase', 'magic_wardrobe', 'seraya_daybed', 'meranti_screen', 'tok_panjang_table',
    'starwood_lantern_stand', 'moonwood_wayang_stage', 'heartwood_rocking_chair', 'bread', 'tea_leaves', 'condensed_milk',
    'flour', 'rice', 'kway_teow', 'teh_tarik', 'char_kway_teow', 'trowel', 'iron_trowel', 'steel_trowel', 'mithril_trowel',
    'adamant_trowel', 'rune_trowel', 'obsidian_trowel', 'orichalcum_trowel', 'jade_trowel', 'starmetal_trowel',
    'celestial_trowel', 'eternal_trowel', 'pottery_shard', 'old_coin', 'celadon_shard', 'porcelain_shard', 'bronze_fragment',
    'jade_bead', 'ship_nail', 'star_glass', 'rift_amber', 'gold_leaf', 'soft_brush', 'tiffin_carrier',
    'encrusted_tiffin_carrier', 'belanga_pot', 'encrusted_belanga_pot', 'coconut_scraper', 'encrusted_coconut_scraper',
    'clay_net_weight', 'encrusted_clay_net_weight', 'shell_bead_necklace', 'encrusted_shell_bead_necklace', 'rattan_fish_trap',
    'encrusted_rattan_fish_trap', 'brass_trade_weight', 'encrusted_brass_trade_weight', 'spice_tin', 'encrusted_spice_tin',
    'porcelain_teacup', 'encrusted_porcelain_teacup', 'batu_giling', 'encrusted_batu_giling', 'stonemason_chisel',
    'encrusted_stonemason_chisel', 'stone_lion', 'encrusted_stone_lion', 'gold_armlet', 'encrusted_gold_armlet',
    'celadon_bowl', 'encrusted_celadon_bowl', 'glass_bead_string', 'encrusted_glass_bead_string', 'kelong_lantern',
    'encrusted_kelong_lantern', 'carved_float', 'encrusted_carved_float', 'brass_ship_bell', 'encrusted_brass_ship_bell',
    'nutmeg_grater', 'encrusted_nutmeg_grater', 'gambier_pot', 'encrusted_gambier_pot', 'tally_stick', 'encrusted_tally_stick',
    'herb_mortar', 'encrusted_herb_mortar', 'bamboo_flute', 'encrusted_bamboo_flute', 'carved_walking_stick',
    'encrusted_carved_walking_stick', 'caulking_mallet', 'encrusted_caulking_mallet', 'prow_figure', 'encrusted_prow_figure',
    'brass_compass', 'encrusted_brass_compass', 'bronze_astrolabe', 'encrusted_bronze_astrolabe', 'star_chart_tile',
    'encrusted_star_chart_tile', 'bronze_sky_mirror', 'encrusted_bronze_sky_mirror', 'jade_hairpin', 'encrusted_jade_hairpin',
    'lacquer_box', 'encrusted_lacquer_box', 'bronze_wind_chime', 'encrusted_bronze_wind_chime', 'palace_seal',
    'encrusted_palace_seal', 'gold_hair_ornament', 'encrusted_gold_hair_ornament', 'temasek_coin_hoard',
        'changi_scale_pan', 'encrusted_changi_scale_pan', 'changi_enamel_cup', 'encrusted_changi_enamel_cup',
    'changi_stall_hook', 'encrusted_changi_stall_hook', 'mandai_kiln_peel', 'encrusted_mandai_kiln_peel',
    'mandai_clay_vent', 'encrusted_mandai_clay_vent', 'mandai_charcoal_basket', 'encrusted_mandai_charcoal_basket',
    'carved_net_shuttle', 'encrusted_carved_net_shuttle', 'celadon_mesh_gauge', 'encrusted_celadon_mesh_gauge',
    'slate_tide_board', 'encrusted_slate_tide_board', 'raw_crescent_grunter', 'raw_longfin_squid',
    'encrusted_temasek_coin_hoard', 'surveyors_rain_gauge', 'encrusted_surveyors_rain_gauge',
    'etched_cloud_atlas', 'encrusted_etched_cloud_atlas', 'empyrean_survey_lens', 'encrusted_empyrean_survey_lens',
  ]) ITEM_ART.add(id);
  // Orchid Breeding's sprays and seedlings: painted, each orchid its own (IC-55 to IC-58);
  // the moon orchid's vectors stay as their fallback.
  for (const o of ORCHIDS) { ITEM_ART.add(o.spray); ITEM_ART.add(o.seedling); I[o.spray] ||= I.moon_orchid; I[o.seedling] ||= I.moon_orchid_seed; }
  // Beekeeping (beekeeping.js): honeys, hive goods, dishes and brews, painted (IC-41, IC-42).
  for (const id of ['wildflower_honey', 'mangrove_honey', 'misai_kucing_honey', 'coconut_blossom_honey', 'butterfly_pea_honey', 'orchid_honey',
    'durian_blossom_honey', 'tualang_honey', 'torch_ginger_honey', 'starbloom_honey', 'moon_orchid_honey', 'eternal_lotus_honey',
    'beeswax', 'propolis', 'royal_jelly', 'hive_frame', 'bee_smoker', 'beeswax_candle', 'honey_kaya_toast', 'honey_ginger_tea',
    'honey_glazed_chicken', 'tualang_honey_cake', 'propolis_salve', 'royal_jelly_tonic']) ITEM_ART.add(id);
  // Kampong Keeping (kampongkeeping.js): produce, feed, dishes and woollens, painted (IC-43, IC-44).
  for (const id of ['duck_egg', 'goat_milk', 'koi', 'wool', 'fresh_milk', 'buffalo_milk', 'peacock_feather', 'angora_wool', 'argus_plume',
    'phoenix_down', 'cloud_fleece', 'kampong_feed', 'half_boiled_eggs', 'salted_egg_chicken', 'goat_milk_pudding', 'milk_tea', 'buffalo_curd',
    'woollen_blanket', 'angora_shawl', 'cloud_quilt']) ITEM_ART.add(id);
  // Wau Kite-making's kites: painted, each kite its own (IC-59); the vectors stay as fallbacks.
  for (const k of WAU_KITES) ITEM_ART.add(k.id);
  for (const id of [
    ...Object.keys(RECLAIM_ITEMS),
    'sailcloth_offcut', 'drift_bamboo', 'sea_salt_flakes', 'straits_spice',
    'prawn_bee_hoon', 'sea_grape_kerabu', 'spice_biryani', 'kombu_fish_soup',
    'sea_grapes', 'abalone_shell', 'kombu_frond', 'sea_sapphire', 'indigo_shard', 'kiln_sherd',
  ]) ITEM_ART.add(id);
  for (const id of ['indigo_moon_flask', 'swallow_sauce_dish', 'lotus_spice_box', 'dragon_handle_ewer', 'kiln_rooster', 'ash_glaze_planter']) {
    ITEM_ART.add(id);
    ITEM_ART.add(`encrusted_${id}`);
  }
  export function itemArtSrc(id) {
    id = itemArtId(id);
    const source = ITEM_ART.has(id) ? id : borrowedArt(id)?.file;
    return source ? `assets/icons/item-${source}.webp${itemArtRevision(source)}` : null;
  }
  const artSrc = (file, revision = '') => `assets/icons/${file}.webp${revision || artQuery(file)}`;
  const artImg = (file, size, cls, filter, revision) => `<img class="${cls || ''}" width="${size}" height="${size}" src="${artSrc(file, revision)}" alt="" style="display:block;object-fit:contain${filter ? `;filter:${filter}` : ''}" />`;
  /** An icon for a long grid (the bank's hundreds of slots): fetched only as its
   *  row nears the screen, and decoded off the main thread, so opening the
   *  window doesn't wait on every picture in it. Vector icons pass through. */
  export const lazyIcon = (html) => html.replace(/^(<span class="(?:aworthy-icon|rod-item-icon|fieldwork-item-icon)"[^>]*>)?<img /, '$1<img loading="lazy" decoding="async" ');
  /** Every picture in a hidden panel's markup (the Journal, Blessings): a lazy
   *  image in a closed tab is not fetched, so the tab costs nothing until it
   *  opens. On-screen HUD icons stay eager; don't pass them through this. */
  export const lazyIcons = (html) => html.replace(/<img (?![^>]*\bloading=)/g, '<img loading="lazy" decoding="async" ');
  // Metal-tier items without stickers of their own can borrow another sticker,
  // tinted towards their metal's colour (BORROW), and single items can borrow
  // one as-is (BORROW_ID) until their art arrives.
  const BORROW = {};
  const BORROW_ID = {};   // single items borrowing a sticker
  const BORROW_TINT = {};
  // A new boss's signature weapon borrows an older one made for the same class, turned to its own hue.
  for (const id of NEW_SIG) {
    if (ITEM_ART.has(id)) continue;   // its own sticker has arrived
    const it = ITEMS[id];
    const donor = it && Object.keys(ITEMS).find((d) => ITEM_ART.has(d) && ITEMS[d].signature?.classId === it.signature.classId);
    if (donor) { BORROW_ID[id] = donor; BORROW_TINT[id] = `hue-rotate(${it.signature.hue}deg) saturate(1.2)`; }
  }
  // Endgame ores, bars, logs and ashes have painted stickers (ITEM_ART); these
  // vectors stay as their fallback.
  for (const [m, ore] of [['obsidian', 'obsidian_shard'], ['orichalcum', 'orichalcum_ore'], ['jade', 'raw_jade'],
    ['starmetal', 'starmetal_ore'], ['celestial', 'celestial_crystal'], ['eternal', 'eternal_ore']]) {
    const [c, hi] = METAL_PAL[m];
    I[ore] = oreIcon(hi); I[`${m}_bar`] = barIcon(c, hi);
  }
  for (const [id, c, hi] of [
    ['seraya_logs', '#b88a5a', '#dcb488'], ['meranti_logs', '#9a4a32', '#c06a4a'], ['chengal_logs', '#7a5a2a', '#a07a40'],
    ['starwood_logs', '#4a5ac8', '#9aaaf0'], ['moonwood_logs', '#a8b0c8', '#e0e6f4'], ['eternal_heartwood', '#c8962a', '#f5c84a'],
  ]) I[id] = logIcon(c, hi);
  for (const [id, fleck] of [['fine_ash', '#c8c8c8'], ['ember_ash', '#ff8a3a'], ['star_ash', '#9aaaf0'], ['ghost_ash', '#eef2fa'], ['eternal_ash', '#f5c84a']]) I[id] = oreIcon(fleck);
  // Fishing catches and their dishes, endgame jewellery (Crafting
  // 100-300), the endgame Hunter catches, crops, seeds and brews, the casino chip
  // and Pest Control's goods have their own stickers (ITEM_ART, the gameplay art
  // pack); these vectors stay as their fallback.
  for (const [raw, dish, c, hi] of [
    ['raw_dorado', 'grilled_dorado', '#c8b02a', '#7ac04a'], ['raw_bluefin_tuna', 'tuna_sashimi', '#2a4a8a', '#7a9ad8'],
    ['raw_sailfish', 'sambal_sailfish', '#3a3a9a', '#8a8ae0'], ['raw_moonfish', 'moonfish_curry', '#b8c0d0', '#eef2fa'],
    ['raw_rift_eel', 'rift_eel_claypot', '#6a3a9a', '#b08ae0'], ['raw_dragon_arowana', 'arowana_feast', '#d8a02a', '#f5d070'],
    ['raw_glass_perchlet', 'crispy_perchlets', '#6baca8', '#bfe5dd'], ['raw_empyrean_voidfin', 'empyrean_voidfin_fillets', '#5349a4', '#7ee6dd'],
  ]) { I[raw] = rawFish(c, hi); I[dish] = cookedFish(c); }
  for (const { id, result } of NEW_FISH) {
    ITEM_ART.add(id);
    ITEM_ART.add(result);
    I[id] = rawFish('#218ea5', '#b6efd8');
    I[result] = cookedFish('#f3a34e');
  }
  I.raw_flower_crab = I.raw_lobster;
  I.chilli_flower_crab = bowlFood('#c04b32');
  I.sea_lettuce = herbIcon('#aed068');
  I.sea_lettuce_broth = bowlFood('#94ad57');
  I.empyrean_nacre = I.pearl;
  for (const [id, m] of [['obsidian_ring', 'obsidian'], ['orichalcum_amulet', 'orichalcum'], ['jade_ring', 'jade'],
    ['star_amulet', 'starmetal'], ['celestial_ring', 'celestial'], ['eternal_amulet', 'eternal']]) {
    const [c, hi] = METAL_PAL[m];
    I[id] = id.endsWith('_ring') ? ringIcon(c, hi) : I.amulet_of_power;
  }
  I.pangolin_scales = hideIcon('#a8743a'); I.colugo_fur = hideIcon('#9a9a8a'); I.naga_scale = hideIcon('#3ab08a');
  I.tiger_whisker = I.feather; I.garuda_plume = I.feather; I.phoenix_ember = I.hornbill_casque;
  // Hunter finds use their own painted stickers in the inventory and catalogue.
  for (const [id, fallback] of Object.entries({
    tailorbird_down: I.feather, dragonfly_wing: I.feather, flying_fox_tuft: I.colugo_fur,
    kingfisher_plume: I.feather, otter_whisker: I.tiger_whisker, fiddler_claw: I.hornbill_casque,
    weaver_fibre: I.feather, porcupine_quill: I.boar_tusk, owl_plume: I.feather,
    mantis_moult: I.pangolin_scales, cloud_leopard_fur: I.squirrel_pelt, moon_hare_fluff: I.colugo_fur,
  })) {
    ITEM_ART.add(id);
    I[id] = fallback;
  }
  I.casino_chip = I.coins;
  for (const [id, from] of [['pest_token', 'coins'], ['hunter_bait', 'fishing_bait'], ['forager_lamp', 'djinn_lamp'],
    ['codex_quill', 'feather'], ['mosquito_net_cape', 'pilgrim_cape']]) I[id] = I[from] || I.coins;
  // Gun rounds' vector fallback: their metal's bar (steel for the special rounds).
  for (const id of ROUNDS) I[id] ||= I[id.replace(/(?:_pistol)?_rounds$/, '_bar')] || I.steel_bar || I.coins;
  // Fieldwork fittings have their own paintings and keep the base vector as fallback.
  // The Marina nacre pendant and its fitting have no painting yet: they borrow
  // the pearl amulet's (artFrom, below) instead of asking for a missing file.
  const UNPAINTED_FITTINGS = new Set(['marina_nacre_pendant', 'fieldwork_marina_nacre_pendant_kit']);
  for (const [id, it] of Object.entries(ITEMS)) if ((it.sidegrade || it.fieldBase || it.tags?.includes('field_find')) && !UNPAINTED_FITTINGS.has(id)) {
    // Keep the local relic visible underneath the fieldwork seal. The
    // canvas and URL-only callers also resolve to the same painted base.
    if (it.raidTreasure && it.fieldBase) {
      BORROW_ID[id] = it.fieldBase;
      BORROW_TINT[id] = 'hue-rotate(12deg) saturate(1.15)';
      I[id] = I[it.fieldBase];
      continue;
    }
    ITEM_ART.add(id);
    if (it.monsoonBoss || it.lanternMarket || it.christmas) repaintedItems.add(id);
    I[id] ||= I[it.fieldBase] || (it.artFrom && I[it.artFrom[0]]) || I.coins;
  }
  for (const [id, it] of Object.entries(ITEMS)) if (it.artFrom) {
    if (!ITEM_ART.has(id)) { BORROW_ID[id] = it.artFrom[0]; BORROW_TINT[id] = it.artFrom[1]; }
    I[id] ||= I[it.artFrom[0]] || I.coins;
  }
  // Construction's goods borrow a sticker until their own arrive (their vectors,
  // drawn above, stay as the fallback): planks the arrow shafts' bundle of
  // sticks and furniture the woven lobster pot, both in their tier's wood; nails
  // the barbed hooks in their bar's metal; a brick the lump of clay, fired red.
  const woodTint = (hex) => { const { h, s: sat } = hueOf(hex); return `sepia(.7) hue-rotate(${Math.round(h - 38)}deg) saturate(${(1 + sat).toFixed(2)})`; };
  for (const t of CON_TIERS) {
    const tint = woodTint(CON_WOOD[t.plank][0]);
    if (!ITEM_ART.has(t.plank)) { BORROW_ID[t.plank] = 'arrow_shaft'; BORROW_TINT[t.plank] = tint; }
    if (!ITEM_ART.has(t.furniture)) { BORROW_ID[t.furniture] = t.furniture.endsWith('_lantern_stand') ? 'lantern' : 'lobster_pot'; BORROW_TINT[t.furniture] = tint; }
    const metal = t.nails.replace(/_nails$/, '');
    if (!ITEM_ART.has(t.nails) && METAL_PAL[metal]) { BORROW_ID[t.nails] = 'barbed_hooks'; BORROW_TINT[t.nails] = metalTint(metal); }
  }
  if (!ITEM_ART.has('brick')) { BORROW_ID.brick = 'clay'; BORROW_TINT.brick = 'hue-rotate(-14deg) saturate(1.6) brightness(.95)'; }
  // Tiered gathering tools (tooltiers.js) have their own stickers (ITEM_ART); their tier-1 tool's vector is the fallback.
  for (const [id, it] of Object.entries(ITEMS)) if (it.toolTier) I[id] ||= I[it.toolBase] || I.coins;
  // Boss signature weapons have painted stickers (ITEM_ART); their base weapon's vector is the fallback.
  for (const [id, it] of Object.entries(ITEMS)) if (it.signature && !I[id]) I[id] = I[it.signature.base];
  function hueOf(hex) {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (!d) return { h: 0, s: 0 };
    const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: d / (1 - Math.abs(mx + mn - 1) || 1) };
  }
  // Sepia starts near 38 degrees; rotate it to the metal's hue, greys stay grey.
  function metalTint(metal) {
    const { h, s } = hueOf(METAL_PAL[metal][0]);
    return s < 0.15 ? 'grayscale(.7) brightness(1.05)' : `sepia(.75) hue-rotate(${Math.round(h - 38)}deg) saturate(${(1 + s).toFixed(2)})`;
  }
  function borrowedArt(id) {
    if (BORROW_ID[id]) return { file: BORROW_ID[id], tint: BORROW_TINT[id] || 'sepia(.4) saturate(1.3)' };
    const m = /^([a-z]+)_(scout_[a-z]+)$/.exec(id);
    if (!m || !BORROW[m[2]] || !METAL_PAL[m[1]]) return null;
    return { file: BORROW[m[2]], tint: metalTint(m[1]) };
  }
  // Beekeeping: a kampong bee by a dripping honey pot (a stickered vector until its painted icon arrives).
  S.beekeeping = `<path d="M3 13 C3 10 5 9 8.5 9 C12 9 14 10 14 13 L13.3 20 C13.2 21 12.4 21.6 11.4 21.6 L5.6 21.6 C4.6 21.6 3.8 21 3.7 20 Z" fill="#f0b030" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M3.2 12.6 C5 13.8 12 13.8 13.8 12.6" stroke="#fff1c0" stroke-width="1.1" fill="none" stroke-linecap="round"/><path d="M6 13.6 L6 16.4 C6 17.2 7.2 17.2 7.2 16.4 L7.2 13.8" fill="#e08a1a" stroke="${OL}" stroke-width="0.7"/>
    <ellipse cx="15.6" cy="4.8" rx="2.4" ry="1.7" fill="#eaf6ff" stroke="${OL}" stroke-width="0.8" transform="rotate(-25 15.6 4.8)"/><ellipse cx="19" cy="4.6" rx="2.4" ry="1.7" fill="#eaf6ff" stroke="${OL}" stroke-width="0.8" transform="rotate(25 19 4.6)"/>
    <ellipse cx="17.4" cy="8.6" rx="4.2" ry="3" fill="#f5c84a" stroke="${OL}" stroke-width="1.1"/><path d="M16 5.9 L16 11.3 M18.8 5.9 L18.8 11.3" stroke="${OL}" stroke-width="1.3"/>
    <circle cx="21.2" cy="8.2" r="0.8" fill="${OL}"/>`;
  // Kampong Keeping: a kampong hen by a basket of eggs (a stickered vector until its painted icon arrives).
  S.kampong_keeping = `<path d="M3 17 C3 14 6 13 10 13 C14 13 16 14 16 17 L15 21 L4 21 Z" fill="#c8945a" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M4 16.6 L15 16.6 M5 19 L14 19" stroke="#a8743a" stroke-width="0.9"/>
    <ellipse cx="7.4" cy="13" rx="2" ry="2.5" fill="#fbf4e4" stroke="${OL}" stroke-width="0.9"/><ellipse cx="11.4" cy="12.8" rx="2" ry="2.5" fill="#f3e6c8" stroke="${OL}" stroke-width="0.9"/>
    <path d="M13 9 C13 5.5 15.5 4 18 4.6 C20.6 5.2 21.6 8 20.6 10.6 C19.6 13 16.6 13.6 14.6 12.6 C13.6 12 13 10.6 13 9 Z" fill="#fbf8f0" stroke="${OL}" stroke-width="1.1" stroke-linejoin="round"/>
    <path d="M17.4 4.8 C17 3.2 18 2.2 18.8 3 C19.4 2 20.6 2.8 20 4 C20.6 4.6 19.8 5.6 18.8 5.2" fill="#e8402a" stroke="${OL}" stroke-width="0.8" stroke-linejoin="round"/>
    <path d="M20.8 7.2 L22.8 7.8 L20.8 8.6 Z" fill="#f5a030" stroke="${OL}" stroke-width="0.7" stroke-linejoin="round"/>
    <circle cx="19.2" cy="7.2" r="0.7" fill="${OL}"/><path d="M14.6 9.6 C15.8 10.4 17 10.4 18 9.8" stroke="#d8c8a8" stroke-width="0.9" fill="none"/>`;
  S.sailing = `<path d="M3 17h18l-4 4H7zM12 3v12H5zM14 7l5 8h-5z" fill="#81caca" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`;
  S.photography = `<path d="M3 7h5l1-2h6l1 2h5v12H3z" fill="#d6a8b8" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="12" cy="13" r="4" fill="#9cd2dc" stroke="${OL}" stroke-width="1.2"/>`;
  S.textile_arts = `<path d="M4 3h16v18H4z" fill="#bd7389" stroke="${OL}" stroke-width="1.2"/><path d="m12 6 5 6-5 6-5-6z" fill="#f5d495" stroke="${OL}" stroke-width="1"/>`;
  S.music = `<path d="M10 16V6l9-2v11M10 9l9-2" fill="none" stroke="${OL}" stroke-width="1.5"/><ellipse cx="7.5" cy="17" rx="3.5" ry="2.4" fill="#ecc681" stroke="${OL}"/><ellipse cx="16.5" cy="15" rx="3.5" ry="2.4" fill="#ecc681" stroke="${OL}"/>`;
  // Reuse each trade's closest painted tool in both the Skills window and the HUD.
  export const skillArtAlias = { kopi_brewing: 'tea_blending', kueh_making: 'cooking' };
  export const skillArtTint = {
    kopi_brewing: 'sepia(.92) saturate(1.7) brightness(.84)',
    kueh_making: 'hue-rotate(-36deg) saturate(1.15) brightness(1.08)',
  };
  const SKILL_ART = new Set(['attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic', 'prayer', 'slayer',
    'woodcutting', 'mining', 'fishing', 'firemaking', 'cooking', 'smithing', 'crafting', 'thieving', 'agility',
    'farming', 'hunter', 'herblore', 'fletching', 'diving', 'construction', 'hawkering', 'archaeology', 'sailing', 'photography', 'textile_arts', 'music',
    // The seven island life skills (December batch 01, SK-3).
    'beekeeping', 'kampong_keeping', 'enchanting', 'tinkering', 'orchids', 'wau', 'songbirds',
    ...ISLAND_TRADES.filter(({ id }) => id !== 'freeganism').map(({ id }) => id)]);
  // Songbird Keeping's painted portraits (assets/icons/bird-<kind>.webp, CR-5); a kind without one keeps its vector.
  const BIRD_ART = new Set(['zebra_dove', 'white_eye', 'red_whiskered_bulbul', 'common_iora', 'magpie_robin', 'white_rumped_shama',
    'hill_myna', 'leafbird', 'moonlit_shama', 'starsong_lark', 'jade_warbler', 'rift_nightingale', 'eternal_songbird']);
  export const birdArt = () => new Set(BIRD_ART);
  /** A songbird kind's own little sticker (Songbird Keeping's window). */
  export const birdIconSVG = (kind, size = 30, cls) => (BIRD_ART.has(kind) ? artImg(`bird-${kind}`, size, cls) : svg(S[`bird-${kind}`] || S.songbirds, size, cls));
  export const skillIconSVG = (id, size = 20, cls) => SKILL_ART.has(id)
    ? artImg(`skill-${skillArtAlias[id] || id}`, size, cls, skillArtTint[id]) : svg(S[id] || S.attack, size, cls);

  // Both layers occupy the same box. Show the vector until the paint has
  // loaded, including when the request fails or is still decoding.
  const hudArt = (file, fallback, size, revision, marker = '', tint) => `<span class="hud-icon-plate" aria-hidden="true"${marker ? ' style="position:relative"' : ''}>${svg(fallback, size, 'hud-icon-fallback')}`
    + `<img class="hud-icon-paint" width="${size}" height="${size}" src="${artSrc(file, revision)}" alt="" draggable="false" decoding="async"`
    + (tint ? ` style="filter:${tint}"` : '')
    + ` onload="this.parentElement.classList.add('paint-ready')" onerror="this.remove()" />${marker}</span>`;

  export function hudSkillIcon(id, size) {
    if (!SKILL_ART.has(id)) return skillIconSVG(id, size);
    const donor = skillArtAlias[id] || id;
    return hudArt(`skill-${donor}`, S[donor] || T.skills, size, undefined, '', skillArtTint[id]);
  }
  /** Prayer and spell icons (assets/icons/prayer-<id>.webp, spell-<id>.webp). */
  export const prayerIconHTML = (id, size = 28, cls, tint) => artImg(`prayer-${id}`, size, cls, tint);
  export const spellIconHTML = (id, size = 28, cls) => (SPELL_SVG[id] ? svg(SPELL_SVG[id], size, cls) : artImg(`spell-${id}`, size, cls));
  // A spell still waiting on its painted medallion shows a stickered vector
  // listed here (its entry goes as the art file comes in: tests/render.test.mjs
  // keeps the two in step). The Priest's Light and the Zealot's Flame spells
  // have their painted medallions now (Dec-Batch-16), so none is waiting.
  export const SPELL_SVG = {};
  /** Combat-skill (action bar) icon: mascot artwork, or a stickered vector for
   *  any ability still waiting on artwork (listed in ABILITY_SVG). */
  const ABILITY_SVG = {};
  // Each ability has its own icon; an ability may borrow another's with `art`.
  function abilityPaint(id) {
    const ability = ABILITY_BY_ID[id];
    if (ability?.artFile) return { file: ability.artFile, revision: '' };
    const source = ability?.art || id;
    const revision = ABILITY_BY_ID[source]?.cls === 'civil_servant' ? briefcaseArtRevision : '';
    return { file: `ability-${source}`, revision };
  }
  // The mint plus identifies the extra class skill when it shares an icon.
  function techniqueMark(size) {
    const width = Math.max(8, Math.round(size * .39));
    return `<svg class="technique-mark" aria-hidden="true" viewBox="0 0 16 16" style="position:absolute;top:0;left:50%;transform:translateX(-50%);width:${width}px;height:${width}px;pointer-events:none">`
      + '<circle cx="8" cy="8" r="7" fill="#a9e7c0" stroke="#22304a" stroke-width="1.4"/>'
      + '<path d="M4.8 8h6.4M8 4.8v6.4" fill="none" stroke="#22304a" stroke-width="1.5" stroke-linecap="round"/></svg>';
  }
  export const abilityIconHTML = (id, size = 34, cls) => {
    const { file, revision } = abilityPaint(id);
    const icon = ABILITY_SVG[id] ? svg(ABILITY_SVG[id], size, cls) : artImg(file, size, cls, undefined, revision);
    if (!ABILITY_BY_ID[id]?.alternate) return icon;
    return `<span style="position:relative;display:inline-grid;vertical-align:middle">${icon}${techniqueMark(size)}</span>`;
  };
  export function hudAbilityIcon(id, size) {
    const ability = ABILITY_BY_ID[id];
    const { file, revision } = abilityPaint(id);
    const fallback = { guard: S.defence, heal: S.hitpoints, buff: S.prayer }[ability?.kind] || S.attack;
    return hudArt(file, ABILITY_SVG[id] || fallback, size, revision, ability?.alternate ? techniqueMark(size) : '');
  }
  // Side-panel tabs that have a real A-Worthy mascot icon use the artwork;
  // the rest keep their stickered vector until artwork exists.
  const TAB_ART = new Set(['inventory', 'equipment', 'skills', 'combat', 'prayer', 'quests', 'achievements', 'settings']);
  export const tabIconSVG = (id, size = 24, cls) => (TAB_ART.has(id) ? artImg(`tab-${id}`, size, cls) : svg(T[id] || T.inventory, size, cls));
  export const hasIcon = (id) => !!I[itemArtId(id)];

  // Rasterised <img> cache for drawing item icons onto the world canvas
  // (ground item drops). Returns an HTMLImageElement that may still be loading.
  const _imgCache = new ArtCache(192);
  export function itemIconImage(id) {
    id = itemArtId(id);
    const cached = _imgCache.get(id);
    if (cached !== undefined) return cached;
    if (typeof Image === 'undefined') return null;
    if (ITEM_ART.has(id)) {
      const img = new Image();
      img.src = itemArtSrc(id);
      return _imgCache.set(id, img);
    }
    if (borrowedArt(id)) {
      const img = new Image();
      img.src = itemArtSrc(id);
      img.tint = borrowedArt(id).tint;   // drawGroundItem applies it, so borrowed stickers keep their colour on the ground
      return _imgCache.set(id, img);
    }
    const inner = I[id];
    if (!inner) return _imgCache.set(id, null);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString(inner));
    return _imgCache.set(id, img);
  }

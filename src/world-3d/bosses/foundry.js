import {rig,red,gold,pearl,ice,cream,brass,pink,amethyst} from './forms.js';
import {giant} from './giants.js';
import {construct} from './smelter.js';
import {guardian} from './dockGuardian.js';
import {crane} from './dockside.js';
import {mirror} from './glass.js';
export const foundryBosses={
  bone_colossus:rig(giant,1.159,1.187,0xd9c295,pearl,gold),
  chainbreaker:rig(giant,1.173,1.244,0xf1dba9,0xa97356,red),
  molten_golem:rig(construct,1.116,1.023,0x523945,0xff5532,0xfd861f),
  rune_golem:rig(construct,1.141,1.147,0x266999,0x4288ae,ice),
  bukit_brown_revenant:rig(giant,1.137,1.082,0x878573,0x527532,0xbfd341),
  spirit_of_badang:rig(giant,1.31,1.117,0x3999db,0x657991,0xffb734),
  slag_titan:rig(construct,1.135,1.245,0x69413e,0xf27932,red),
  cinder_effigy:rig(construct,1.109,1.209,0x76412e,0xe56521,gold),
  obsidian_smith:rig(construct,1.252,1.133,0x382237,0xbf3f56,0xff6c50),
  quarry_king:rig(giant,1.329,1.08,0x998066,0xc16329,0xf7b86d),
  iron_rain:rig(construct,1.176,1.067,0x425072,0x8291ac,red),
  tuas_crane_colossus:rig(crane,1.232,1.233,0xffb228,0xa93232,gold),
  drydock_colossus:rig(guardian,1.123,1.104,0x844124,0xf6b547,red),
  railstorm:rig(crane,1.212,1.136,0xe76820,0x663c26,gold),
  titan_of_the_strait:rig(crane,1.243,1.17,0x334963,0xb54635,cream),
  beacon_keeper:rig(crane,1.02,1.202,0xe35042,brass,gold),
  midnight_mirror:rig(mirror,1.143,1.242,0x8540b7,0x5a2a74,pink),
  prism_keeper:rig(mirror,1.145,1.172,0x28a7c7,0x294a81,amethyst),
};

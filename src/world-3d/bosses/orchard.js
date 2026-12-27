import {fruit} from './husk.js';
import {critter} from './hare.js';
import {alpha} from './macaque.js';
import {hoof} from './herds.js';
import {rig,red,gold,moss,ice,cream} from './forms.js';

export const orchardBosses={
  boar_king:rig(hoof,.998,.999,0xb46539,0x643335,red),
  granite_tusker:rig(hoof,1.138,1.047,0x5c5463,0x875757,ice),
  sorghum_tusk:rig(hoof,1.014,1.03,0x985126,0xb15a25,ice),
  coney_behemoth:rig(hoof,1.124,1.038,0x975635,0x835733,moss),
  kranji_buffalo_king:rig(hoof,1.141,1.064,0x514241,0x895336,gold),
  sunwheel_stag:rig(hoof,1.152,1.327,0xce8649,0x81532d,gold),
  meranti_monarch:rig(hoof,1.117,1.335,0xb7764b,0x684026,0xede46d),
  parade_aurora:rig(hoof,1.143,1.326,0xffefdc,0x5b528a,0x34dab8),
  rain_tree_stag:rig(hoof,1.364,1.404,0x98b968,0x593625,cream),
  durian_behemoth:rig(fruit,1.188,1.204,0x639229,0xc8c83a,gold),
  jade_moon_hare:rig(critter,.871,1.267,0xfff5cd,0xc2eb9c,0x4a8941),
  harvest_moon:rig(critter,.897,1.249,0xffddb0,0xe79d52,0xd57134),
  ricecake_regent:rig(critter,.884,1.272,0xef9fad,0xbe78a6,0x87426f),
  datin_berang:rig(critter,.917,.994,0xad6744,0xd2884c),
  macaque_alpha:alpha,
};

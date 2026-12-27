import {serpent} from './snake.js';
import {dragon} from './drake.js';
import {mangroveHydra} from './mangrove.js';
import {rig,gold,gleam,pearl,cream,pink,ice,moss,red} from './forms.js';

export const serpentsBosses={
  my_jetty_serpent:rig(serpent,1.176,1.107,0x1b8043,0xb1d531,gold),
  id_songket_weaver:rig(dragon,1.351,1.391,0x159683,0xf9c447,cream),
  reservoir_serpent:rig(serpent,1.105,1.16,0x71b035,0xc1e34a,pink),
  mangrove_hydra:mangroveHydra,
  eclipse_hydra:rig(serpent,1.193,1.201,0x521d59,0x9755bc,pink),
  ubin_quarry_python:rig(serpent,1.161,1.089,0x837362,0xb5a68c,moss),
  krait_matriarch:rig(serpent,1.078,1.124,0x28263b,0xf4b925,gold),
  casuarina_coil:rig(serpent,1.088,1.165,0x588029,0x84714a,0x993da9),
  cable_devourer:rig(serpent,1.05,1.024,0x175679,0x2d83ae,ice),
  pepper_viper:rig(serpent,1.11,1.131,0x432638,0xd03322,0xff7717),
  moonvine_empress:rig(serpent,1.163,1.353,0xc58cdb,0xeee0ee,0xfb71bd),
  glasshouse_basilisk:rig(dragon,1.124,1.012,0x1c985f,0x298eae,0xc83a69),
  timah_drake:rig(dragon,1.162,1.068,0x4c8a28,0x8c732b,0xffb631),
  dragon_kiln_wyrm:rig(dragon,1.512,1.157,0xb62b21,0xf4741f,0xffed61),
  rift_tyrant:rig(dragon,1.271,1.069,0xdd64bd,0xf99be2,0xff7081),
  eternal_wyrm:rig(dragon,1.148,1.268,0x149478,0xff8c1c,gold),
  lair_jade_dragon:rig(dragon,1.182,1.293,0x42a37f,0xece4f3,0xf5b328),
  jade_dragon:rig(dragon,1.082,1.023,0x48ae70,0x92c34b,pearl),
  censer_wyrm:rig(dragon,1.131,1.262,0x368c8c,0xbe8046,red),
  zenith_long:rig(dragon,1.144,1.278,0x4265ae,0x94aadd,gleam),
  parade_midnight:rig(dragon,1.131,1.266,0x139087,0x794390,ice),
  dragon_of_first_light:rig(dragon,1.201,1.282,0xffebbd,0xf39c21,red),
  cinnabar_kiln:rig(dragon,1.206,1.184,0xc22d21,0xc56536,0xffa738),
};

import {crustacean} from './crab.js';
import {carapace} from './carapace.js';
import {flutter} from './silk.js';
import {rig,brass,red,ice,pearl,gleam,gold,moss,pink} from './forms.js';

export const armourBosses={
  my_slipway_lobster:rig(crustacean,1.527,1.061,0xef4025,0x56d3d5,gold),
  my_tidal_admiral:rig(crustacean,1.563,1.163,0x3b6097,0x92c4df,ice),
  id_ropecutter:rig(crustacean,1.605,1.16,0x2f9ba0,0x7ceba6,pink),
  chilli_crab:rig(crustacean,1.339,.826,0xec4821,0xff982a,0xffcc35),
  kelong_king_crab:rig(crustacean,1.363,.846,0xcd3b1d,0xf48a41,pearl),
  sand_scorpion_king:rig(crustacean,1.336,1.051,0xf0a51a,gleam,brass),
  bakau_mud_lobster:rig(crustacean,1.318,1.056,0xc04b24,0x9c562a,moss),
  sergeant_ketam:rig(crustacean,1.27,.879,0xf7a328,0xffce85,gold),
  porcelain_tide_queen:rig(crustacean,1.267,.909,0x3053ae,0xffdf71,0xffc549),
  pearl_pincer:rig(crustacean,1.236,.824,0xe65339,0x69b8bf,pearl),
  coral_outrigger:rig(crustacean,1.306,.941,0xcf3526,0xf39341,gold),
  kelp_cavalier:rig(crustacean,1.319,.811,0x22583c,0xa6c343,0xf1a936),
  brass_widow:rig(carapace,1.212,.908,0x8f5426,0xb97838,gold),
  spider_queen:rig(carapace,1.241,.889,0x572469,0x9641b3,0xec8efd),
  kopitiam_roach_queen:rig(carapace,1.047,.893,0xad4926,0xe68227,pearl),
  pinecone_knight:rig(carapace,1.128,.87,0x613068,0x9570b9,gold),
  canopy_lantern:rig(carapace,1.099,.897,0x895321,0xad7634,0xffdb49),
  needlewing_matriarch:rig(flutter,1.558,1.17,0xaa6d25,moss,gleam),
  atlas_moth_empress:rig(flutter,1.449,1.139,0xb63927,0xfac974,pearl),
  orchid_veil:rig(flutter,1.431,1.086,0x9e427f,pink,0x82ba46),
  orchid_mirage:rig(flutter,1.465,1.096,0xbd3d84,0xff799d,gold),
  sultan_of_figs:rig(flutter,1.29,1.054,0x652377,0xe3459d,gold),
  mangosteen_marshal:rig(flutter,1.255,1.018,0x7a3582,0x78ae42,gold),
};

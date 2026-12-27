import {rig,red,gold,pink,teal,cream,ice,pearl} from './forms.js';
import {phantom} from './phantoms.js';
import {spirit} from './lamps.js';
import {sovereign} from './tidecourt.js';
import {typhoon} from './gales.js';

export const folkloreBosses={
  demon_lord:rig(phantom,1.066,1.122,0xeb4757,0x74385f,gold),
  hungry_ghost_king:rig(phantom,.982,1.239,0xaddb83,0x78a669,0xffb731),
  changi_phantom:rig(phantom,1.022,1.158,0xb9d7f3,0x5d8ac5,ice),
  pulau_hantu_djinn:rig(spirit,1.062,1.347,0xa055bd,0x653388,gold),
  orang_minyak:rig(spirit,1.039,1.197,0x31243c,0x121637,gold),
  shadow_sovereign:rig(phantom,1.039,1.087,0xce5cb5,0x713064,red),
  punggol_lantern_spirit:rig(spirit,1.05,1.24,0xffd1a1,0x298dbd,gold),
  jenglot_sovereign:rig(spirit,1.061,1.146,0xae4131,0x542039,pearl),
  hantu_tinggi:rig(phantom,1.189,1.266,0x837da3,0x585485,pink),
  toyol_kingpin:rig(phantom,1.031,1.091,0x8bbe4d,0x623065,gold),
  jembalang_lord:rig(phantom,1.028,1.09,0xae5530,0xd47736,red),
  bunian_queen:rig(sovereign,.981,1.172,0x9cbd35,0x56823c,gold),
  langsuir_matriarch:rig(sovereign,1.001,1.102,pearl,0x332641,gold),
  duyung_queen:rig(sovereign,1.109,1.127,teal,0x20768b,ice),
  moonlit_siren:rig(sovereign,1.106,1.121,0x558eba,0x8349a8,cream),
  eclipse_archivist:rig(sovereign,1.036,1.281,0x8343aa,0x522372,gold),
  thousand_lamps:rig(sovereign,1.133,1.197,0xf8be34,0x9a4127,gold),
  pearl_diviner:rig(sovereign,1.077,1.17,0x328b9c,0xefc794,pink),
  typhoon_mother:rig(typhoon,1.033,1.134,0x2553a1,0x648edb,gold),
  hungry_typhoon:rig(typhoon,1.019,1.12,0x5e5477,0x706b91,red),
};

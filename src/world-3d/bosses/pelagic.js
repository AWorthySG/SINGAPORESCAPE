import {rig,gold,pink,pearl,slate,ice,red} from './forms.js';
import {reef} from './deeps.js';
import {tentacles} from './kraken.js';
import {ribbon} from './ribbons.js';

export const pelagicBosses={
  my_mural_kraken:rig(tentacles,1.357,1.243,0x3353bd,0x73dfed,pink),
  sentosa_kraken:rig(tentacles,1.169,1.209,0xe83c50,0xff9b8c,gold),
  ink_emperor:rig(tentacles,1.223,1.157,0x53215d,0xa55193,gold),
  coral_leviathan:rig(reef,1.302,1.033,0x48abda,pearl,pink),
  sentosa_megalodon:rig(reef,1.408,1.002,0x4e6387,0xc8d2e3,slate),
  lantern_maw:rig(reef,1.399,1.089,0x243c61,0x8eb1d9,0x32729f),
  toman_tyrant:rig(reef,1.319,1.031,0x657b36,0xe5d377,0x996722),
  arowana_emperor:rig(reef,1.328,1.061,0xf69822,0xffdf91,0xe64923),
  crown_of_currents:rig(reef,1.353,.973,0x1d8d72,0x7cdbba,0xffbd39),
  todak_king:rig(reef,1.57,1.031,0x3466b4,0xd6f2ff,0xffb226),
  sunken_sapphire:rig(reef,1.282,1.066,0x214898,0x4fb0cd,ice),
  monsoon_weaver:rig(ribbon,1.362,1.134,0x6241ac,0x604ab6,0x36d8ca),
  silk_of_night:rig(ribbon,.986,1.17,0xcbb9e7,pearl,0xa255ba),
  abyssal_oarfish:rig(ribbon,.958,1.146,0x448eb3,0xbcd0ec,red),
  void_jaws:rig(ribbon,.965,1.186,0x24205e,0x8442be,0x986fe9),
  void_eel_leviathan:rig(ribbon,.944,1.169,0x431457,0x9e3cd1,0xd767eb),
};

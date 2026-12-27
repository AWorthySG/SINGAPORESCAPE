import {monitor} from './reptile.js';
import {frog} from './pond.js';
import {tortoise} from './shell.js';
import {rig,gold,brass,pink,cream,pearl,moss} from './forms.js';

export const marshBosses={
  kusu_tortoise:rig(tortoise,1.217,.936,0x36b9a7,0x689c52,0xfac05c),
  breakwater_terrapin:rig(tortoise,1.121,.856,0x1e8980,0x236980,0xffaf69),
  lotus_ferryman:rig(tortoise,1.188,.917,0x357662,0x9b3565,0xffca65),
  saffron_reliquary:rig(tortoise,1.079,1.021,0xdea445,brass,gold),
  glass_tide:rig(tortoise,1.241,.837,0x54ad9a,0x398ab5,cream),
  ubin_stone_frog:rig(frog,.971,.858,0x959586,0x6d6867,moss),
  kranji_bullfrog_emperor:rig(frog,.978,.929,0x81a634,0x5d7539,pink),
  nipa_drummer:rig(frog,.993,.876,0x86a946,0x345d34,0xd09841),
  jade_bellkeeper:rig(frog,.976,.987,0x64ae89,0x307355,0xf7c35a),
  buaya_putih:rig(monitor,1.213,.813,0xf6e6c8,0xe2ac65,pearl),
  biawak_besar:rig(monitor,1.198,.843,0x2f6b58,0xf5be46,gold),
};

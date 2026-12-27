import {cat} from './pounce.js';
import {royalLions} from './regent.js';
import {safariTiger} from './safari.js';
import {waterfront} from './sentosa.js';
import {rig,gold,teal,ice} from './forms.js';

export const prideBosses={
  my_gambier_sultan:rig(cat,1.094,1.291,0xf38827,0x412b33,teal),
  my_cloud_leopard:rig(cat,1.143,1.15,0xf7c363,0x563041,ice),
  merlion:waterfront,
  equinox_merlion:rig(cat,1.176,1.266,0xffe9bc,0xffaa2f,0xa586ff),
  nian_beast:rig(cat,1.131,1.294,0xe15230,0xc12823,gold),
  ...royalLions,
  jasper_dharma:rig(cat,1.106,1.291,0xe48627,0xeb3e15,gold),
  parade_clockwork:rig(cat,1.043,1.238,0xe74524,0xe23636,teal),
  black_squall:rig(cat,1.041,1.023,0x282438,0x4889dd,ice),
  shadow_panther:rig(cat,1.079,1.042,0x392d43,0x9943ab,0xfd94ed),
  night_safari_tiger:safariTiger,
  ashen_huntsman:rig(cat,.99,1.019,0xf8e4e5,0x493455,0x9158b2),
  harimau_jadian:rig(cat,1,.997,0xf9982f,0x56292b,gold),
  rattan_matron:rig(cat,1,.996,0xc98246,0x683824,0x68d0eb),
  iron_dune_jackal:rig(cat,1,.996,0xac6a43,0x373348,0x8a8299),
};

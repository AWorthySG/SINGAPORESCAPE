import {firefly,kerisSpirit} from '../forms/firefly.js';
import {weather} from '../forms/weather.js';
import {tide} from '../forms/tideSpirits.js';
import {jinn,kuning} from '../forms/haze.js';
import {pocong,kumKum} from '../forms/veil.js';
import {bunian} from '../forms/groveSpirit.js';
import {duyung} from '../forms/shellSpirit.js';
import {pontianak,langsuir} from '../forms/nightSpirits.js';
import {riftThief} from '../forms/toyols.js';
import {polong,jembalang} from './familiars.js';
import {jenglot} from '../forms/jenglot.js';
import {tatters,whisper} from '../forms/haunts.js';
// Folklore spirits. Loops trail the body and catch up with each lunge.
// All accessories follow their owner's local frame, including from behind.
import {apparition} from '../forms/fireflight.js';
import {blackwater} from './blackwater.js';
import {lantern,mist,signal,syrup} from './folklore.js';
import {prowler} from './forest.js';
import {pelesit} from '../forms/bottles.js';

function phantom(m,p){
  const {t,hit}=p;
  m.group(0,(p.key==='minyak_shade'?.781:.644)+.078*Math.sin(t*4)-hit*.092,.306*hit,.081*Math.sin(t*3),
    ()=>apparition(m,p),1,.279*hit,.034*Math.sin(t*4));
}

const flames={
  kunang_kunang:firefly,keris_spirit:kerisSpirit,
  rainwindow_spirit:weather,thunderwindow_spirit:weather,typhoon_wisp:weather,puddle_wisp:weather,
  hantu_air:tide,hantu_laut:tide,penanggal:phantom,hantu_raya:phantom,minyak_shade:phantom,
  paper_lantern_wisp:lantern,mist_nozzle_sprite:mist,signal_box_ghost:signal,star_syrup_wisp:syrup,
};

export function flameSprite(m,p){
  return flames[p.key](m,p);
}

const spectres={blackwater_ghoul:blackwater,pontianak,langsuir,pocong,bunian,duyung,
  ruin_wraith:tatters,violet_whisper:whisper,jinn,mambang_kuning:kuning,hantu_kum_kum:kumKum};

export function spectre(m,p){
  return spectres[p.key](m,p);
}

export function imp(m,p) {
  const {key}=p;
  if(key==='rift_toyol')return riftThief(m,p);
  if(key==='pelesit')return pelesit(m,p);
  if(key==='bajang')return prowler(m,{...p,key:'bajang_fox',c:0x764071,k:0x9d5baf});
  if(key==='polong')polong(m,p);
  else if(key==='jembalang')jembalang(m,p);
  else jenglot(m,p);
}

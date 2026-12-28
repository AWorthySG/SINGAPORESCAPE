import { surface, finish } from '../../preview-3d/surfaces.js';
import { bead, gold, ink, pearl, sides, silver, stroke } from '../../preview-3d/models/figure.js';
import { shade } from '../creatures/shapes.js';

import {badgePin,bandana,crest,strawHat} from './headpieces.js';
import {headForm} from './likeness.js';
import {hair} from './hair.js';
import {headscarf} from './headscarves.js';
export function human(m,spec) {
  const {cap,trim,cloth,extra}=spec;
  headForm(m,spec);
  if (cap==='scarf'||extra==='scarf') {
    headscarf(m,spec);
    if (cap==='scarf') return;
  }else {
    hair(m,spec);
    if(cap==='curl'||cap==='grey'||cap==='bun')return;
  }
  if (cap==='straw'||cap==='sunhat'||cap==='conical') {
    strawHat(m,spec);
  } else if (cap==='braid'||cap==='band') {
    bandana(m,spec);
  } else if (cap==='plume'||cap==='hardhat'||cap==='cap') {
    const helm=cap==='plume', site=cap==='hardhat';
    const base=helm?silver:site?gold:trim;
    surface(m,helm?finish.metal:site?finish.matte:finish.cloth,()=>m.lathe([
      [1.281,.438,.371,ink],[1.297,.457,.389,helm?trim:shade(base,.74)],
      [1.315,.461,.394,shade(base,.87)],[1.338,.459,.393,base],
      [1.385,.446,.379,base],[1.454,.416,.358,base],[1.514,.362,.316,base],
      [1.568,.28,.246,shade(base,1.045)],[1.602,.183,.157,shade(base,1.09)],
      [1.62,.083,.074,shade(base,1.1)],[1.623,0,0]],27,true,true));
    if (helm) {
      for(const d of sides){
        stroke(m,[[0,1.621,0],[.246*d,1.555,.08],[.424*d,1.399,.049],[.455*d,1.318,.041]],.035,cloth,6);
        bead(m,.438*d,1.301,.049,.041,gold);
      }
      m.rod(0,1.326,.398,0,1.602,.126,.047,cloth);
      m.group(0,1.378,.401,0,()=>badgePin(m,spec,.106));
      crest(m,spec);
    } else {
      surface(m,site?finish.matte:finish.cloth,()=>{
        m.lathe([[1.289,.39,.26,shade(base,.71),.221],[1.303,.427,.309,shade(base,.84),.228],
          [1.317,.429,.307,base,.228],[1.333,.393,.273,base,.219],
          [1.347,.284,.201,base,.181],[1.349,0,0]],25,true);
        if(site) {
          if(!m.coarse){
            m.block(0,1.433,.369,.191,.099,.019,0xe8a42a,.015);
            m.block(0,1.435,.381,.171,.079,.009,0xffecb8,.011);
            for(const d of sides){
              m.rod(-.043*d,1.414,.387,0,1.456,.387,.009,0x944135,6);
              m.rod(.044*d,1.435,.387,.067*d,1.435,.387,.006,0x944135,5);
            }
          }
          // Raised impact ribs sweep over the crown and down the nape.
          for (const k of [-1,0,1]) {
            const x=k*.138,s=k?.934:1,t=k?.019:.031;
            m.curve([[x,1.351,.375*s,.012,shade(base,1.08)],
              [x,1.445,.357*s,t],[x,1.561,.25*s,t],[x,1.62-(1-s)*.326,0,t],
              [x,1.565,-.245*s,t],[x,1.456,-.351*s,t],[x,1.365,-.378*s,.014]],8);
          }
          for(const d of sides)for(let j=0;j<3;j++){
            const a=.217*j-.441;
            m.group(.427*d*Math.cos(a),1.428,.366*Math.sin(a),d*(Math.PI/2-a),()=>{
              m.ellipsoid(0,0,0,.025,.01,.008,0x8e451b,8,4);
            });
          }
        }else{
          bead(m,0,1.622,0,.033,shade(base,.86));
          for(const d of sides)m.curve([[.253*d,1.352,.333,.006,shade(base,.74)],
            [.208*d,1.486,.29,.009],[.128*d,1.575,.198,.008],[0,1.623,0,.007]],5);
        }
      });
    }
  } else {
    const tall=cap==='kopiah',band=cap==='goggles'||cap==='post'||cap==='fold';
    const fabric=cap==='kopiah'?ink:band?cloth:trim;
    m.lathe([[1.245,.436,.371,ink],[1.284,.444,.383,gold],[1.301,.448,.384,fabric],
      [tall?1.562:1.391,.444,.379,shade(fabric,1.18)],[tall?1.596:1.424,.406,.341,fabric],
      [tall?1.605:1.511,0,0]],14);
    if (cap==='fold'||cap==='post') {
      // The village watch folds the end of a tanjak up into a pointed crest.
      for (const d of sides) {
        const x=d*.511,y=cap==='fold'?1.63:1.551;
        const a=[d*.258,1.364,.291],b=[x,y,.137],p=[-.064,1.466,.327],back=[d*.287,1.389,.164];
        m.tri(a,b,p,cloth);m.tri(a,back,b,shade(cloth,.75));m.tri(p,b,back,trim);
        m.rod(...p,...b,.014,trim,5);
      }
      m.group(-.076,1.465,-.031,-.11,()=>{
        m.block(0,0,0,.783,.201,.607,cloth,.067);
        m.block(0,-.092,0,.8,.055,.628,trim,.02);
      },1,.04,.136);
    }
    if (cap==='goggles') {
      m.rod(-.293,1.393,.363,.293,1.392,.363,.037,0x724029,7);
      for(const d of sides){
        m.rod(.285*d,1.388,.362,.443*d,1.365,.057,.033,0x724029,6);
        m.block(.389*d,1.365,.201,.044,.104,.086,gold,.016);
      }
      for (const k of sides) {
        m.ellipsoid(k*.146,1.397,.382,.147,.12,.061,ink,9,5);
        m.ellipsoid(k*.146,1.407,.406,.116,.092,.048,0x709bd1,9,5);
        bead(m,k*.146-.03,1.441,.451,.029,pearl);
      }
    } else if (cap!=='kopiah') {
      m.group(-.252,1.341,.324,-.483,()=>badgePin(m,spec,.093));
      for(let j=-1;j<=3;j++){
        const a=j*.277;
        bead(m,.451*Math.sin(a),1.37,.389*Math.cos(a),.019,gold);
      }
    }
  }
  if (extra==='pencil') m.rod(-.44,1.133,.139,-.586,1.466,.045,.021,0xffb240,5);
}

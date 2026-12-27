import { townModel } from '../town/residents.js';
import { badge, gold, pea, border, porcelain } from './table.js';

export function hawkerGuest(m,s,t){
  const guest=townModel(s.npcId)||townModel('villager');
  if(!guest)return;
  const wave=s.urgent||s.selected;
  const h=s.vip?.782:.646;
  const trim=s.vip?gold:s.selected?pea:border;
  const bob=Math.sin(t*3.8)*.043;
  m.group(0,.014,-.11,.208*Math.sin(t*1.4),()=>{
    guest.draw(m,{t,swing:0,walk:0,step:0,hit:0,hurt:0,calling:wave,gesture:'greet'});
  });
  m.block(0,h-.337,.514,1.551,.666,.37,trim,.084);
  m.block(0,h,.501,1.639,.138,.445,porcelain,.057);
  if(s.vip)badge(m,-.617,1.609+bob,.179,.158,gold,5);
  s.bounds={r:.926,mid:1.093,h:1.462};
  s.edge=1.13;
}

import {CLASSES} from '../data/classRoster.js';
import {sailingPassage,steerPassage,sailingSides} from '../game/sailing.js';
import {key,option,el} from './library.js';
import {byKey} from './catalogue.js';
import {dress} from './outfits.js';

const members=CLASSES.map(c=>[c.id,c.name]).sort((a,b)=>a[1].localeCompare(b[1]));

export function skipper(api,lookFor,who){
  const s=api.s;
  s.pilot=api.pilot=who||api.pilot||api.classId;
  s.kit=dress({classId:s.pilot},lookFor(s.pilot)).kit;
}
export function logbook(root,api,lookFor){
  const {s,row,update,viewer}=api;
  const {passage:p}=s;
  const {entry}=row;
  const leg=p.legs[p.values.length];
  const again=(freight=p.freight)=>{
    s.serial++;
    s.passage=sailingPassage(entry,'gallery',s.serial%2?.389:.111,s.serial,{practice:!!entry.legs,freight});
    s.last=undefined;s.recover=false;
    viewer.reset();viewer.preview(1.123);update();
  };
  const guide=el(root,'div','card');
  guide.setAttribute('aria-live','polite');
  if(!leg){
    el(guide,'strong','',p.corrections?'Passage complete':'Clean passage');
    el(guide,'p','',p.legs.length+' markers passed · '+p.corrections+' corrections');
    key(guide,'Sail again',()=>again(),undefined,'accent wide');
  }else{
    el(guide,'strong','',leg.label+' · '+(p.values.length+1)+' / '+p.legs.length);
    el(guide,'p','',leg.reading);
    if(s.recover)el(guide,'p','stat','Off course. '+leg.guide);
    else el(guide,'p','',leg.guide);
    const bar=el(guide,'div','pillset');
    function choose(side){
      const outcome=steerPassage(p,side);
      s.last=side;
      s.recover=outcome==='recover';
      if(outcome==='arrived')p.finished=true;
      viewer.reset();viewer.preview(1.079);update();
    }
    sailingSides.forEach((side,i)=>key(bar,side,()=>choose(i)));
    el(root,'p','stat',p.tide+' tide · '+p.corrections+' corrections');
    key(root,'New conditions',()=>again(),undefined,'wide');
  }
  option(root,'Helm',members,s.pilot,id=>{skipper(api,lookFor,id);update();});
  if(entry.freight)key(root,'Carry freight',()=>{p.freight=!p.freight;update();},p.freight,'wide');
  const find=byKey.get('stock/'+entry.find);
  if(find)key(root,'Inspect '+find.name,()=>api.visit(find),undefined,'wide');
  el(root,'p','','Practice only. Port and starboard are relative to the bow. Choose Reset to look ahead. Sail from the dock in Adventure for XP and rewards.');
}

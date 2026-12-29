import {bird as original} from '../creatures/flight.js';
import {birdHead,breast} from '../creatures/birdForms.js';
import {hornbillBeak,casque} from '../creatures/hornbill.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {contour,marking,rosette} from '../creatures/contour.js';
import {iris,lock,shade,pearl,dark,sides} from '../creatures/shapes.js';
import {mantle} from '../creatures/primaries.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {soaring} from './soaring.js';

const ranks={
  // fan pattern, wing bias, tail lift, tail width, casque, gaze, dive, stroke offset
  ordinary:[0,.134,-.187,.217,.776,-.234,.078,.676],
  young:   [1,.046,.023,.184,.426,-.219,-.127,.147],
  wild:    [3,-.11,-.237,.296,.706,.105,.163,1.71],
  feral:   [2,-.218,.246,.139,.823,-.118,.349,2.473],
  elder:   [4,-.121,-.126,.339,.918,-.171,-.136,3.131],
  dire:    [5,-.149,.262,.388,1.145,-.248,.131,5.376],
  dawn:    [2,.036,.173,.39,1.192,.108,-.152,.126]
};

function train(m,p,b,horn,dawn,c,tip){
  const {stage,habitat,reach,fan}=p.form;
  const n=dawn?4:stage==='young'?2:stage==='elder'?5:3;
  const fork=stage==='feral'||stage==='dire';
  const spread=b[3]*fan;
  const yaw=habitat?-.188:0;
  m.group(0,-.002,horn?-.174:-.129,yaw,()=>{
    for(let i=-n;i<=n;i++){
      const u=i/n,k=Math.abs(u);
      const x=u*spread;
      const l=(dawn?.724:horn?.619:.319)*(.617+.383*reach)+(fork?.157*k:-.094*k);
      const drop=b[2]+.041*Math.sin(4.223*p.t+u);
      const offset=dawn?.338*k*k:habitat?.093*u:0;
      const rows=[];
      for(const [t,width] of [[0,.36],[.432,.841],[.69,.994],[.857,.928],[.983,.593],[1,.035]]){
        const dx=x*t+.021*u,w=width*(dawn?.061:horn?.083:.059);
        const y=t*drop+.051*Math.sin(t*3.36)+offset*t*t;
        rows.push([[dx-w,y-.011*u,-l*t],[dx+w,y+.011*u,-l*t]]);
      }
      const shadeC=i%2?c:shade(c,1.117);
      const at=vane(m,rows,shadeC,tip,{axis:[0,1,0],camber:.011});
      if(horn||dawn){
        for(const v of [.398,.501])m.sweep([[...at(v,.041,.009),.014,tip],
          [...at(v+.023,.499,.009),.029,tip],[...at(v,.958,.009),.014,tip]],5);
      }
      if(dawn&&k===1){
        const start=at(.84,.49,.004);
        m.curve([[...start,.027,0xe6c161],[x*1.24,drop+.347,-l-.201,.024,tip],
          [x*1.351,drop+.44,-l-.349,.012,0xffad33],[x*1.296,drop+.581,-l-.43,.001,pearl]],6);
      }
    }
  });
}

function dawnBill(m,p,c){
  surface(m,finish.horn,()=>{
    contour(m,[[.088,0,.024,.024],[.146,.074,-.054,.075],[.206,.086,-.044,.092],
      [.277,.069,-.021,.087],[.368,.055,-.029,.034],[.483,.037,-.118,-.043],
      [.516,.024,-.161,-.115],[.533,0,-.242,-.242]],0xf1ad38,
      {n:12,back:pearl,belly:0x813937});
    m.group(0,-.054,.093,0,()=>{
      m.curve([[0,0,0,.037,c],[0,.004,.141,.044,0xffda63],[0,-.017,.251,.033,0xda852c],
        [0,-.089,.352,.017,0x873626],[0,-.129,.384,.002,dark]],9);
    },1,p.hit*.498);
    for(const d of sides){
      const x=d*.048;
      vaneTip(m,[x,.018,.126],[x,.106,.184],[d*.091,.246,.278],
        [.018*d,.007,-.076],0xffb735,pearl,[d,.1,0]);
    }
  });
}

function head(m,p,b,c,tip,horn,dawn){
  const {stage,habitat,mane,reach}=p.form;
  const blue=!horn&&!dawn;
  const skin=birdHead(m,c,pearl,horn?.178:.154,.192,horn?.168:.149);
  for(const d of sides){
    marking(m,skin,[[-.15,d*1.886,.001],[-.089,d*1.827,.034],[-.011,d*1.796,.047],
      [.096,d*1.681,.039],[.15,d*1.528,.002]],pearl);
    const [x,y,z]=skin(.103,1.341*d,.004);
    rosette(m,skin,.078,1.327*d,.057,.32,blue?0xff8d18:dawn?0xe69d26:0x8f3d32);
    m.group(x,y,z,.87*d,()=>iris(m,0,0,.005,blue?.039:.036,blue?0x1c365c:0xa34821,pearl,.932));
    if(horn){
      for(let j=0;j<3;j++)lock(m,.073*d,-.073+.041*j,-.016,
        .064*d,-.123,-.092-.023*j,.038,c,pearl);
    }
  }
  if(dawn){
    dawnBill(m,p,c);
    for(let j=-3;j<=3;j++){
      const x=j*.051;
      vaneTip(m,[x*.532,.077,-.023],[x*.86,.216,-.19],
        [x*1.317,.363-.021*j*j,-.377],[.047,.006*j,0],j%2?tip:c,0xffc739);
    }
  }else if(horn){
    m.group(0,-.01,.119,0,()=>hornbillBeak(m,.021+.276*p.hit,false),stage==='young'?.638:.847*reach);
    m.group(0,-.037,.027,0,()=>casque(m,!habitat,stage==='dire'),b[4]*.904,stage==='wild'?-.027:.062);
    if(stage==='elder'||habitat)for(const d of sides)for(let i=0;i<3;i++){
      vaneTip(m,[.071*d,.069,-.074],[d*(.093+.037*i),.135,-.188],
        [d*(.134+.036*i),.196-.071*i,-.318*reach],[.032,.011,.019],c,tip);
    }
  }else{
    const qty=stage==='young'?2:habitat||stage==='dire'?4:3;
    for(let j=-qty;j<=qty;j++){
      const k=j/qty,x=.121*k;
      const a=stage==='feral'?.031:stage==='dire'?.192:.087;
      const end=.117+a*mane-.09*Math.abs(k);
      vaneTip(m,[x*.73,.081,.031],[x,end,-.133],[x*(habitat?1.717:1.209),
        end-.051-.086*k*k,-.299*reach],[.039,.036*k,.003],j%2?c:tip,0x0b3762);
    }
    const span=(stage==='young'?.226:stage==='dire'?.419:.312)*(.562+.438*reach);
    for(const d of sides){
      m.group(0,-.013,.118,0,()=>{
        const y=.022*d;
        contour(m,[[0,0,0,0],[.033,.052,y-.032,y+.022],[span*.466,.031,y*.591-.015,y*.594+.016],
          [span,0,-.011,-.011]],d>0?dark:0xbe4525,{n:10,back:d>0?0x696580:0xf98238});
      },1,d>0?-.013:.014+.367*p.hit);
    }
  }
}

export function bird(m,p){
  const {stage,habitat,fan=1}=p.form||{};
  const dawn=p.key==='dawncarver',horn=p.key==='hornbill';
  if(!p.form||(!dawn&&!stage&&!habitat))return original(m,p);
  const b=ranks[dawn?'dawn':stage]||ranks.ordinary;
  const c=horn?0x251f37:dawn?p.c:0x1b82bc;
  const tip=horn?pearl:dawn?0xffc537:0x2bcfdb;
  const belly=horn?pearl:dawn?0xffeda7:0xf39324;
  const phase=(horn?8.13:13.74)*p.t+b[7]+(habitat?1.57:0);
  // Flare out of the dive before the long casque touches the surface.
  const flare=stage==='feral'||stage==='dire';
  const h=.586+.058*Math.sin(phase-.548)-(flare?.028:.122)*p.hit;
  const lift=habitat?-.174:0;
  const bank=(habitat?-.175:.091)+.033*Math.sin(p.t*3);
  m.group(0,h,.146*p.hit,0,()=>{
    const len=horn?.38:.311,depth=horn?.172:.143;
    breast(m,c,belly,horn?.181:.149,depth,len);
    mantle(m,0,.166,depth,len,c,tip);
    train(m,p,b,horn,dawn,c,tip);
    soaring(m,p,0,{profile:b[0],wing:fan,train:b[2],extra:b[4]>.957,
      incline:b[1]+lift,beat:b[7]+(habitat?1.57:0)},c,tip);
    for(const d of sides){
      const x=d*.069,z=-.134+.217*p.hit+.016*p.step*d;
      m.curve([[x,-.074,-.012,.034,belly],[x,-.181,-.041,.017,0xde721f],
        [x,-.216,z,.019,0xf6b931]],7);
      for(let j=-1;j<=1;j++)m.curve([[x,-.214,z,.013,0xff9925],[x+.021*j,-.212,z+.053,.01,dark],
        [x+.025*j,-.239,z+.069,.007,dark],[x+.029*j,-.262,z+.051,.001,dark]],5);
    }
    const y=.111-.094*p.hit;
    const z=(horn?.243:.209)+.126*p.hit;
    m.curve([[0,.031,.136,.12,c],[0,.047,.19,.147,c],[0,y,z,.089,pearl]],12);
    m.group(0,y,z,(habitat?-b[5]:b[5])*(1-p.hit),()=>head(m,p,b,c,tip,horn,dawn),
      stage==='young'?1.071:1,b[6]+(flare?.093:.212)*p.hit);
  },1,(flare?.028:.141)*p.hit+.181*b[6],bank);
}

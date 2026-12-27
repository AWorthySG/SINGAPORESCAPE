import { townModel } from '../town/residents.js';
import { rigid, band, bead, badge, copper, jade, gold, slate, teak, pearl } from './craft.js';
import { coastal } from './coast.js';
import { tools } from './tools.js';
import { regalia } from './regalia.js';
import { ceramics } from './vessels.js';

const art={...coastal,...tools,...regalia,...ceramics};
const forest=0x184c47,blue=0x1f4553,cream=0xffedc4,walnut=0x693e32;
const centres=[-1.678,0,1.678];
export function exhibit(m,id,t=0){
  const draw=art[id];
  if(!draw)return false;
  if(id==='bronze_wind_chime')draw(m,t);
  else rigid(m,'relic/'+id,draw);
  return true;
}
function gallery(m){
  m.block(0,-.142,0,6.22,.303,2.572,teak,.101);
  m.block(0,-.053,0,6.25,.047,2.609,copper,.021);
  for(let i=-4;i<=4;i++)for(let j=-1;j<=1;j++){
    m.box(i*.666,.027,j*.686,.652,.036,.668,(i+j)%2?0xc06d41:0xdf9657);
    m.group(i*.666,.047,j*.686,.785,()=>m.box(0,0,0,.193,.007,.193,(i+j)%2?sand:0x944631),1,0,0);
  }
  m.block(0,1.307,-1.039,6.107,2.681,.231,forest,.107);
  for(const d of [-1,1]) {
    m.box(2.884*d,1.329,-.913,.203,2.678,.31,walnut);
    for(let j=0;j<2;j++)m.box(d*2.88,.383+1.783*j,-.902,.266,.066,.36,gold);
    m.block(2.889*d,1.287,-.838,.112,2.417,.254,copper,.032);
  }
  m.block(0,.164,-.879,6.139,.233,.11,copper,.051);
  m.block(0,2.633,-1.022,6.284,.167,.307,copper,.064);
  for(const x of centres){
    m.block(x,1.053,-.848,1.606,1.932,.162,blue,.036);
    m.group(x,1.736,-.849,0,()=>m.frustum(0,0,0,.797,.797,.166,blue,27),1,1.571);
    for(const d of [-1,1]){
      m.rod(x+d*.778,.323,-.743,x+d*.778,1.767,-.743,.021,gold,6);
      for(let i=0;i<4;i++)bead(m,x+d*.709,.755+.214*i,-.74,.025,copper);
    }
    const arc=[];
    for(let i=0;i<=18;i++){
      const a=i*Math.PI/18;
      arc.push([x+.783*Math.cos(a),1.769+.761*Math.sin(a),-.74,.022,gold]);
    }
    m.sweep(arc,6);
    badge(m,x,2.291,-.745,.122,0xffc74c,6);
    for(const d of [-1,1])badge(m,x+.229*d,2.243,-.742,.05,cream,4);
    m.group(x,.061,0,0,()=>{
      m.block(0,.065,0,1.447,.126,1.188,teak,.043);
      m.block(0,.301,0,1.289,.418,1.097,forest,.037);
      m.block(0,.52,0,1.432,.102,1.19,walnut,.024);
      m.block(0,.594,0,1.462,.062,1.223,cream,.019);
      m.block(0,.308,.563,.677,.255,.058,copper,.026);
      for(let i=0;i<3;i++)m.box(0,.235+.065*i,.595,i===2?.388:.536,.023,.019,teak);
    });
  }
}
const sand=0xe6ae6c;
function plinth(m,c,active){
  band(m,.057,.592,c,.093,20);
  band(m,.113,.57,active?gold:pearl,.038,20);
  band(m,.156,.564,c,.052,20);
  if(active)for(const d of [-1,1]){
    m.rod(.523*d,.112,.661,.367*d,.111,.661,.019,gold,6);
    m.rod(.523*d,.112,.661,.523*d,.112,.512,.019,gold,6);
  }
}

export function tour(m,s,time,yaw,tilt,width,height){
  const t=time;
  const x=centres[s.focus];
  if(s.close){
    plinth(m,forest,true);s.floor=m.count;
    m.group(0,.188,0,yaw,()=>exhibit(m,s.items[s.focus],t));
  }else{
    rigid(m,'gallery:room',gallery);
    for(let i=0;i<3;i++){
      const col=s.given[i]?jade:s.carried[i]?copper:slate;
      m.group(centres[i],.681,0,0,()=>plinth(m,col,i===s.focus));
    }
    s.floor=m.count;
    for(let i=0;i<3;i++){
      const active=i===s.focus,id=s.items[i];
      const c=s.given[i]?0x8aedbb:s.carried[i]?gold:0xb6c3d2;
      const hue=active?yaw:-(i-1)*.36-.165;
      m.group(centres[i],.871,0,hue,()=>exhibit(m,id,t),active?1.047:.786);
      bead(m,centres[i],.398,.621,.092,c);
      if(active)badge(m,x,.402,.718,.171,gold,5);
    }
    const curator=townModel('museum_curator');
    if(curator){
      const side=s.focus===0?1:-1;
      m.group(side*2.588,.054,.754,-side*.483,()=>{
        curator.draw(m,{t,gesture:'greet',hit:0,hurt:0,walk:0,step:0,swing:0,calling:false});
      },.836);
    }
  }
  s.actorsEnd=m.count;
  s.edge=s.close?1.176:1.014;
  const a=s.close?tilt:.193,c=Math.cos(a),v=Math.sin(a);
  const focal=s.close?Math.min(width/2.127,height/2.023):Math.min(width/6.474,height/3.217);
  const centre=s.close?.807:1.252;
  s.hit=(u,w)=>{
    if(s.close)return s.focus;
    const local=(u-.5)*width/focal;
    if(Math.abs(local)>2.507||w<.093||w>.861)return null;
    return Math.round(local/1.678)+1;
  };
  return {parallelView:true,width,height,focal,eye:[0,c*centre+v*10,c*10-v*centre],
    right:[1,0,0],up:[0,c,-v],forward:[0,-v,-c]};
}

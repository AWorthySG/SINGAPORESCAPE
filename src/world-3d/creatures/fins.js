import {streamer} from '../forms/koi.js';
import {sides,shade,pearl} from './shapes.js';
import {tailFin} from './foils.js';
import {vane,vaneTip} from './vanes.js';

// The tail hinge follows the last body ring. A dolphin or dugong lifts
// both lobes together. The fish flex the peduncle from side to side.
export function tail(m,p,spec,tx,ty,s,mode=0){
  const [,,,,base,span,fork,back,,,trim]=spec,c=spec[9];
  const {stock=p.key,fan=1,reach=1,rays=3}=p.form||{};
  const koi=stock.endsWith('koi'),dugong=stock==='dugong';
  const rounded=fork<=.062;
  const shape=rounded?[.17,.556,.791,.949,1,.924,.692,.018]:
      koi?[.23,.605,.849,1,.913,.842,.755,.669]:[.183,.417,.604,.762,.896,.987,1,1.016];
  if(dugong){
    m.group(tx,ty,-.458,0,()=>{
      for(const d of sides)tailFin(m,d,span*(.72+.28*fan),c,back,false);
    },.804+.196*reach,s*.279,1.571);
    return;
  }
  m.group(tx,ty,-.469,.178*s,()=>{
    for(const d of sides){
      const height=(.699+.301*fan)*span*(stock==='mudskipper'&&d<0?.702:stock==='sunstripe_halfbeak'&&d<0?1.42:1);
      const rows=shape.map((v,i)=>{
        const t=i/(shape.length-1),fall=.024*Math.sin(t*4+p.t*4.7);
        const len=(koi?.301:rounded?.214:.277)*(.721+.279*reach);
        const y=base*(1-t),x=fall*t+(koi?.063:.014)*s*t;
        const low=rounded?-.022:Math.min(1,Math.max(0,(t-.113)/.887))**1.12;
        const top=v*height+y;
        const lower=rounded?low*height:height*low*(.814+.72*fork)-.012*(1-t);
        const rear=rounded?-len*t:-len*t-.091*(1-t)*(.527+2*fork);
        return [[x,d*lower,rear],[x-.009,d*top,-len*t+.048*(1-t)+.051*Math.sin(t*3.141)]];
      });
      const fin=vane(m,rows,c,back,{axis:[1,0,0],vein:shade(c,1.25)});
      const branches=m.coarse?2:3+Math.min(rays,5);
      for(let k=0;k<branches;k++){
        const u=k/(branches-1);
        m.sweep([[...fin(.034,.458,.005),.009,c],[...fin(.478,.095+.79*u,.006),.006,trim],
          [...fin(.889,.083+.848*u,.004),.001,trim]],4,true);
      }
      if(koi)streamer(m,p,d,fin(.38,.676),mode);
    }
  });
}

export function dorsal(m,p,body,spec,s){
  const mode=(p.form?.stage==='elder'?1:p.form?.stage==='ancient'?2:0)+(p.form?.habitat?3:0);
  const {stock=p.key,fan=1,reach=1,rays=3}=p.form||{},c=spec[9],edge=spec[7],trim=spec[10];
  const [fore,aft,h,trail,lobes]={
    mudskipper:[.178,-.361,.132,.012,2],toman_snakehead:[.167,-.44,.063,.029,1],
    archerfish:[.126,-.371,.109,.045,1],wild_arowana:[-.173,-.431,.096,.04,1],
    todak:[.189,-.394,.305,.142,1],cloud_koi:[.151,-.404,.108,.083,2],
    sunstripe_halfbeak:[-.184,-.367,.116,.087,1],harbour_scat:[.196,-.368,.087,.041,1],
    pandan_gourami:[.157,-.361,.092,.079,1],coral_bannerfish:[.19,-.341,.154,.262,1],
    shipwake_trevally:[.147,-.387,.117,.081,1],shard_lancer:[.209,-.381,.264,.181,3],
    solstice_koi:[.147,-.364,.168,.132,2],
  }[stock]||[.17,-.369,.132,.139,1];
  const banner=stock==='coral_bannerfish',scat=stock==='harbour_scat',sail=stock==='todak';
  const n=m.coarse?8:10+Math.min(rays,7);
  const rows=[];
  for(let i=0;i<=n;i++){
    const u=i/n,z=fore*(1-u)+aft*u;
    const anchor=body(z,0,-.015).slice(0,3);
    const number=lobes+[0,1,0,0,1,2][mode];
    const shape=[1,1.182,.852+u,.618+1.562*u,1.397,1.607][mode];
    const l=Math.sin(Math.PI*u)**.68*(number>1?.452+.659*Math.abs(Math.sin(u*Math.PI*number)):1);
    const trevally=stock==='shipwake_trevally',low=stock==='toman_snakehead';
    const area=trevally?(u<.378?.016+1.981*Math.sin(u*Math.PI*2.645)**.6:.381*l):
      l*(sail?1.21-.487*u:low?.847+.66*u:1.48-1.095*u);
    const top=h*shape*Math.max(.033,area)*(i%2||!scat?1:.623)*(.692+.308*fan);
    rows.push([anchor,[anchor[0]+s*.021,anchor[1]+top,z-(trail+mode*.011)*(.06+.944*l)*reach]]);
  }
  const at=vane(m,rows,c,edge,{axis:[1,0,0],camber:.01,vein:shade(c,1.331)});
  for(let j=1;j<n;j+=m.coarse?3:1){
    const a=j/n;
    m.sweep([[...at(a,.003,.004),.007,c],[...at(a,.451,.006),.005,j%2?trim:edge],
      [...at(a,.999,.003),.002,trim]],5,true);
  }
  if(banner){
    m.curve([[0,.198,.176,.058,edge],[.011,.367,-.034,.041,trim],[s*.054,.403,-.31,.028,c],
      [s*.081,.341,-.55,.009],[s*.039,.26,-.666,.001]],8);
    vaneTip(m,[0,-.172,.139],[0,-.312,-.081],[.043*s,-.396,-.512],
      [0,.067,-.029],edge,trim,[1,0,0]);
  }
}

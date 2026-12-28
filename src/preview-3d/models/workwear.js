// Fittings at the scale of a little Worthling. The cap, shell and strap
// are separate surfaces so a turn reveals the visor lining and side joints.
import {piping,sheet,tint} from '../modelling.js';
import {finish,surface,tailoring} from '../surfaces.js';
import {badge,bead,brass,gleam,gold,ink,leather,pearl,sides,silver,steel,tau} from './figure.js';

export function safetyShell(m,fire){
  const amber=fire?0xc97910:0xdc8e15,high=fire?0xffcb20:0xffae18;
  const trim=fire?0xfff683:0xddfc8d;
  const dome=(a,v,gap=0)=>{
    const t=v*Math.PI*.5,s=Math.sin(a),c=Math.cos(a);
    const seam=Math.cos(a*6)**6*.014;
    const r=(.398+gap+seam)*Math.cos(t);
    return [r*s,1.313+.339*Math.sin(t)+.041*c*(1-v),r*c*.934];
  };
  const lip=(u,v)=>{
    const a=u*tau,c=Math.cos(a),back=Math.max(0,-c);
    const reach=(fire?.112:.044)+(fire?.106*back:.164*Math.max(c,0)**3);
    const x=.381+v*reach;
    const y=1.325+(fire?.021:.036)*c-(fire?.101:.028)*back*v*v;
    return [Math.sin(a)*x,y-.026*v+.009*Math.sin(v*3.14),c*(x-.03)];
  };
  surface(m,finish.matte,()=>{
    sheet(m,(u,v)=>dome(tau*u,v),40,10,(u,v)=>tint(high,.91+.062*Math.sin(u*tau*5)+.118*v));
    sheet(m,lip,42,5,high);
    sheet(m,(u,v)=>lip(u,v).map((q,j)=>j===1?q-.023:q),42,3,fire?ink:amber,true);
    piping(m,t=>lip(t,1),42,.019,fire?ink:amber);
    for(const v of [.102,.176])piping(m,t=>dome(tau*t,v,.005),36,.014,v<.11?amber:trim);
    for(const i of [-1,0,1]){
      const seam=t=>{
        const a=(t<.5?.003:Math.PI)+i*(t<.5?.526:-.526);
        const v=.199+.801*(1-2*Math.abs(.5-t));
        const [x,y,z]=dome(a,v,.017);
        return [x+.086*i*v,y+.021*v,z];
      };
      piping(m,seam,20,.035,amber,8);
      piping(m,t=>seam(t).map((x,j)=>j===1?x+.012:x),20,.031,high,8);
    }
  },tailoring);
  if(fire) {
    // Leather front shield with a raised flame and a cloth neck shroud.
    sheet(m,(u,v)=>{
      const a=1.344+3.595*u,r=.396+.071*v+.015*Math.cos(a*8);
      return [r*Math.sin(a),1.318-v*(.413+.044*Math.cos(a)),r*Math.cos(a)];
    },32,4,(u,v)=>v>.92?trim:0x253448);
    m.group(0,1.457,.401,0,()=>{
      const shield=[[0,-.113],[.104,-.067],[.126,.059],[.067,.088],[0,.131],[-.067,.088],[-.126,.059],[-.104,-.067]];
      for(let i=0;i<8;i++){
        const a=shield[i],b=shield[(i+1)%8];
        m.tri([...a,.002],[...b,.002],[0,0,.032],0x9d1930);
        m.rod(...a,.011,...b,.011,.012,gleam,5);
      }
      m.curve([[-.019,-.074,.036,.008,0xf56718],[0,-.032,.04,.049,gold],
        [.011,.016,.039,.046,high],[-.02,.077,.035,0,gleam]],8);
      m.curve([[.015,-.064,.062,.008,gold],[.011,-.024,.078,.026,gleam],[.03,.032,.065,0,pearl]],7);
    },1,-.235);
  }else{
    m.group(0,1.423,.389,0,()=>{
      m.rod(0,0,-.044,0,0,.039,.079,ink,14);
      m.rod(0,0,.024,0,0,.047,.069,steel,14);
      m.rod(0,0,.043,0,0,.052,.054,silver,14);
      m.ellipsoid(0,.004,.054,.041,.041,.019,pearl,12,5);
    },1,-.161);
  }
  for(const d of sides) {
    if(fire)m.curve([[.389*d,1.366,.037,.022,ink],[.399*d,1.094,.048,.02,leather],
      [.382*d,.919,.008,.022,ink],[.305*d,.805,-.093,.012,ink]],7);
    m.rod(.365*d,1.36,.011,.419*d,1.36,.011,.035,steel,9);
    bead(m,.417*d,1.36,.011,.022,pearl);
  }
}

export function fieldGlasses(m){
  for (const d of sides) {
    const band=t=>{
      const a=.617+t*2.537;
      return [d*.352*Math.sin(a),1.346-.125*t,.323*Math.cos(a)];
    };
    piping(m,band,19,.027,ink);
    piping(m,t=>band(t).map((a,i)=>i===1?a+.016:a),18,.008,steel);
    m.group(d*.131,1.382,.279,d*.4,()=>{
      m.block(0,0,0,.258,.181,.076,ink,.036);
      m.block(0,.006,.032,.224,.15,.067,steel,.032);
      m.block(0,.004,.051,.206,.133,.049,0x164568,.023);
      m.ellipsoid(0,.011,.072,.093,.049,.016,0x3d9bcc,12,6);
      m.curve([[-.069,-.013,.088,.003,0x95e7f2],[-.035,.029,.089,.012,0xaffbff],
        [.036,.045,.084,.002,pearl]],5);
      bead(m,d*.102,.004,.052,.014,silver);
    },1,-.425,d*.112);
  }
}

export function teaVisor(m){
  // A satin tie beneath a tilted, open-crown tennis visor.
  for(const d of sides){
    m.ellipsoid(d*.312,1.25,-.01,.104,.126,.136,0x9d4b26);
    m.curve([[d*.267,1.328,.095,.064,0xbf6533],[d*.332,1.217,.096,.041,0x84321a],
      [d*.342,1.186,.07,0,leather]],7);
  }
  const rim=(t,v)=>{
    const a=t*tau,r=.376-.076*v;
    return [r*Math.sin(a),1.253+.129*Math.cos(a)+.141*v,.933*r*Math.cos(a)];
  };
  sheet(m,rim,32,4,(u,v)=>v>.89?0xd4f050:0x7ba729);
  piping(m,u=>rim(u,0),32,.019,0x44641a);
  const bill=(t,v)=>{
    const a=(t-.5)*2.557,base=rim(a/tau,0),p=1-(t*2-1)**2;
    return [base[0]*(1+.141*v),base[1]-.052*p*v+.036*v,base[2]+p*v*.231];
  };
  sheet(m,bill,22,5,0xb9d945);
  piping(m,t=>bill(t,1),22,.016,0x4d771b);
  piping(m,t=>bill(t,.94),22,.009,0xf8fc88);
  m.group(.217,1.412,.257,.701,()=>{
    m.ellipsoid(0,0,0,.07,.063,.023,0x477321);
    badge(m,0,0,.017,.061,pearl,5);
    bead(m,0,0,.037,.019,gold);
  });
}

export function capInsignia(m,id){
  const police=id==='policeman',train=id==='mrt_controller';
  const thread=police?silver:train?gold:pearl;
  for(const d of sides){
    const side=t=>{
      const a=(.29+1.271*t)*d;
      return [.421*Math.sin(a),1.434+.061*Math.cos(a)-.044*Math.sin(Math.PI*t),.398*Math.cos(a)];
    };
    piping(m,side,14,.013,ink);
    piping(m,t=>side(t).map((x,k)=>k===1?x+.009:x),14,.0086,thread);
    bead(m,...side(1),.027,thread);
    if(train){
      for(const k of [0,1]){
        m.curve([[.046*d,1.499-k*.025,.414,.013,brass],[.099*d,1.49-k*.016,.411,.017,gold],
          [d*(.19-k*.029),1.548-k*.035,.367,0,gleam]],7);
      }
    }
  }
  if(!police&&!train){
    const trim=t=>[.429*Math.sin(t*tau),1.432+.076*Math.cos(t*tau),.393*Math.cos(t*tau)];
    piping(m,trim,34,.023,pearl);
    m.block(0,1.522,.412,.168,.128,.032,0x192e46,.014);
    m.block(-.035,1.519,.436,.022,.086,.014,pearl,.006);
    m.block(.004,1.538,.436,.078,.05,.015,pearl,.007);
    m.block(.006,1.538,.449,.039,.022,.008,ink,.003);
  }
}

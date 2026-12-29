import {undyed} from '../paint/palette.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {sheet} from '../../preview-3d/modelling.js';
import {vane} from '../creatures/vanes.js';
import {mantle,robe} from '../creatures/drapery.js';
import {sides,pearl,gold,shade} from '../creatures/shapes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {guise,blossomClip,fingers} from './nightSpirits.js';
import {phase} from './smallFolk.js';

const wrap=0xffe7ca,seam=0xb9825f,fold=0xe7b993,pink=0xf27a9a,plum=0x73364d;
const pinkSilk=0xf6a1bf,light=0xffeae8,wood=0x76452b;

// Crossed strips on either side of the central knot. The cloth is
// pleated at the loose end and changes its pitch as the spirit hops.
function knot(m,p,rank,d){
  const h=[.168,.073,.117,.309,.214][rank];
  const w=[.187,.287,.312,.137,.278][rank];
  const f=p.form?.habitat;
  const a=(f?.144:.111)*d;
  const flutter=.034*Math.sin(p.t*4.7+d);
  for(let j=0;j<3;j++){
    const u=(j-1)*.044;
    const x=d*(w+u);
    const y=h-u+flutter;
    const z=u*1.7-.119;
    const rows=[[[0,0,u],[0,.016,u+.02]],[[a*.48,.031,u],[a*.19,.069,u+.022]],
      [[x*.641,h*.242,u-.034],[x*.277,h*.687,u+.017]],
      [[x*.91,y*.45,z+.04],[x*.58,y*1.09,z+.052]],[[x,y*.829,z],[x*.684,y*1.039,z]]];
    vane(m,rows,j===1?pearl:wrap,j===2?seam:fold,{camber:.023});
  }
  if(rank>1||f){
    const reach=rank===3?.136:rank===2?.351:.257;
    const x=d*(f?[.339,.452,.424,.548,.488][rank]:rank===4?.403:.283);
    const y=f?-(rank===1?.107:rank===3?.238:rank===4?.047:.163):-.014;
    const ribbon=vane(m,[[[0,0,0],[0,.031,.024]],[[a,.082,-.061],[a,.101,-.049]],
      [[x*.85,y-.073,-.14],[x*.782,y+.047,-.161]],
      [[x+flutter,y-.108,-.231],[x-.043*d+flutter,y-.012,-.245]],
      [[x*.984,y-.061,-reach-.077],[x-.023*d,y+.034,-reach-.077]]],wrap,seam);
    if(!m.coarse)m.curve([.131,.436,.753,1].map(t=>[...ribbon(t,.673,.005),.007,pearl]),5);
  }
}

export function pocong(m,p){
  const {rank=0,habitat}=p.form||{};
  const wind=Math.sin(p.t*5.2),hop=Math.abs(p.step);
  m.group(0,.682+.092*hop+.024*wind,.253*p.hit,0,()=>{
    // Each gathered section rotates around the neck of the previous
    // one. Bands alternate sides all the way down to the toe knot.
    for(let j=0;j<3;j++){
      const w=(.173-.031*j)*(rank===1?.91:1);
      const tie=w*.49,h=.105-.014*j;
      const shift=(1-j)*.018+(rank===1?.057:rank===3&&habitat?-.052:0)*j*(1-p.hit);
      m.group(shift,-.259-.146*j,-j*.054-.033*p.hit*j,0,()=>{
        m.lathe([[-h*1.18,0,0,seam],[-h*1.087,tie,tie,seam],[-h*.912,w*.734,w*.671,fold],
          [-h*.577,w*.965,w*.871,wrap],[-.006,w,w*.951,wrap],[h*.633,w*.93,w*.912,pearl],
          [h*.986,w*.643,w*.717,fold],[h*1.126,tie,tie,seam],[h*1.269,0,0,seam]],16,true,true);
        for(let i=-1;i<=1;i++){
          const c=i===0?fold:shade(wrap,.895);
          m.group(0,.031*i,0,0,()=>{
            m.lathe([[-.034,w*.987,w*.936,c],[-.014,w*1.031,w*.966,pearl],
              [.016,w*1.04,w*.971,wrap],[.024,w*.991,w*.921,c]],14,true,true);
          },1,.122,(j%2?-.437:.54));
        }
        m.frustum(0,-h*1.025,0,tie+.014,tie+.023,.026,seam,10);
      },1,.173*wind-.164*p.hit,.097*Math.sin(j*1.3+p.t*4));
    }
    mantle(m,p,wrap,seam,{wrap:true,tip:.015});
    guise(m,0xb47b54,0x663743);
    for(const d of sides){
      m.curve([[d*.069,.217,-.069,.044,wrap],[d*.166,.166,.124,.041,pearl],
        [d*.236,.041,.131,.034,wrap],[d*.211,-.082,.091,.031,fold],
        [d*.077,-.207,.114,.029,pearl]],8);
      m.group(0,.249,-.038,0,()=>knot(m,p,rank,d),1,.153*p.hit,(habitat?(rank===1?.187:-.274):.07)*d);
    }
    m.frustum(0,.261,-.033,.086,.069,.038,seam,10);
    m.frustum(0,.29,-.033,.077,.063,.023,wrap,10);
    if(rank===3||rank===4)for(const d of sides){
      const y=rank===3?-.348:-.297;
      const u=rank===3?.291:.347;
      vane(m,[[[.076*d,-.331,0],[.076*d,-.281,.037]],
        [[.167*d,y-.064,.011],[.171*d,y+.047,.007]],
        [[u*d,y-.081,-.021],[u*d,y+.021,-.038]],
        [[(u+.098)*d,y+.057,-.1],[(u+.054)*d,y+.107,-.083]]],wrap,seam);
    }
    if(habitat||rank===4)for(const d of sides){
      m.curve([[0,-.247,.134,.019,seam],[d*.139,-.232,.137,.031,fold],
        [d*.213,-.281,.079,.028,wrap],[d*.184,-.337,.007,.006,wrap]],7);
    }
  },1,.14+.238*p.hit,.142*wind+(habitat?-.198:rank===1?-.213:rank===3?.142:0)*(1-p.hit));
}

function lanternCane(m,p){
  const h=.611+.037*Math.cos(p.t*3.77)-.067*p.hit;
  m.curve([[0,-.365+.089*p.hit,0,.019,wood],[0,-.139,0,.025,wood],[0,0,0,.029,wood],
    [.056,.191,0,.023,wood],[.034,h-.193,.017,.031,wood],[.087,h-.014,.011,.023,wood],
    [.178,h+.066,0,.024,wood],[.269,h+.024,.014,.019,wood],[.271,h-.066,0,.012,gold]],9);
  undyed(m,()=>m.group(.271,h-.066,0,0,()=>{
    loop(m,0,-.026,0,.019,.031,.008,gold,8);
    surface(m,illuminated.lamp,()=>m.lathe([[-.299,.061,.056,plum],
      [-.251,.117,.116,0xff6c36],[-.184,.132,.126,0xffdc60],[-.117,.119,.114,0xff6a2e],
      [-.069,.057,.059,0xbd2442]],13,true,true));
    surface(m,finish.bronze,()=>{
      m.frustum(0,-.063,0,.102,.053,.048,gold,10);
      m.frustum(0,-.301,0,.061,.094,.034,gold,10);
      for(let j=0;j<6;j++){
        const x=Math.cos(j*1.047),z=Math.sin(j*1.047);
        m.curve([[.069*x,-.074,.072*z,.008,plum],[.133*x,-.172,.128*z,.01,plum],
          [.123*x,-.24,.12*z,.009,plum],[.063*x,-.306,.065*z,.008,plum]],6);
      }
    });
    for(let j=-1;j<=1;j++)m.sweep([[0,-.311,0,.017,wood],[.022*j,-.36,.012,.023,plum],
      [.034*j,-.45+.02*j,.024,.002,0xe53446]],6,true);
  },1,.364*Math.sin(p.t*4)+.303*p.hit,-.189*p.step));
}

function bellCane(m,p,i){
  if(i===4)return lanternCane(m,p);
  const n=i===2||i===4||i===3?2:1;
  const arch=[[0,-.39+.088*p.hit,-.027,.018,wood],[0,-.316+.036*p.hit,-.005,.023,wood],[.024,-.251,.019,.019,wood],
    [0,-.139,0,.021,wood],[0,-.012,0,.028,wood],[.034,.087,.015,.029,wood],
    [.093,.112,.019,.025,wood],[.149,.087,.023,.023,wood],[.142,.024,.033,.018,wood]];
  m.curve(arch,8);
  for(let j=0;j<n;j++){
    const x=j?.069:.142;
    const y=j?.086:.025;
    m.group(x,y,.035,0,()=>{
      loop(m,0,-.027,.001,.014,.028,.008,gold,8);
      m.lathe([[-.166,0,0,plum],[-.147,.068,.067,plum],[-.139,.073,.073,gold],
        [-.123,.055,.054,gold],[-.083,.042,.041,0xc37e29],[-.058,.033,.031,gold],[-.043,0,0,gold]],11,true);
      bead(m,0,-.167,0,.015,wood);
    },j?.688:1,.319*Math.sin(p.t*6+j)-.378*p.hit,.16*j-.247*p.step);
  }
}

export function kumKum(m,p){
  const i=phase(p),{t,hit,step}=p;
  const side=i>=3?-1:1;
  const skin=0xffcfcb;
  const y=.625+.031*Math.abs(step)-.073*hit;
  for(const d of sides){
    const z=d*step*.151,b=.044+.078*Math.max(0,d*step);
    m.curve([[.084*d,.358,0,.062,plum],[.104*d,.153,.066+z,.051,plum],[d*.107,b,z,.041,wood]],7);
    m.ellipsoid(.109*d,b,z+.037,.065,.044,.106,plum,10,6);
    bead(m,.122*d,b+.027,z+.119,.021,gold);
  }
  m.group(0,y,.126*hit,0,()=>{
    robe(m,p,plum,gold,{width:.248,length:.532,wind:.041,pleats:10,flare:.084});
    robe(m,p,pink,pinkSilk,{width:.249,length:.438,wind:.02,pleats:7,flare:.049});
    const len=[.51,.546,.669,.492,.602,.632][i];
    const count=m.coarse?5:8;
    // Long ivory curls underneath the embroidered veil.
    for(let j=0;j<count;j++){
      const a=1.202+j*3.87/(count-1),x=.212*Math.sin(a);
      const wind=.058*Math.sin(p.t*3.329+j);
      const k=.033*Math.cos(a*4);
      m.curve([[x*.756,.091,-.074,.073,light],[x,.031,.101*Math.cos(a),.057,pearl],
        [x*1.057,-.133,-.113,.067,light],[x*1.095+wind*.521,-.289,-.191,.071,0xdebbd3],
        [x*1.269,-len*.8,-.288+k,.068,light],[x*1.329,-len*.871,-.396+k,.06,pearl],
        [x*1.184,-len*.771,-.478+k,.044,0xe3c6dd],[x*1.111,-len*.817,-.539+k,.028,pearl],
        [x*1.136,-len*.887,-.522+k,0,light]],8);
    }
    // A single arc across the nape. Its scalloped hem falls over the
    // curls, with one row of embroidery pinned to the same vertices.
    const cape=(u,v)=>{
      const a=(u-.5)*3.34,b=Math.sin(a),c=Math.cos(a);
      const k=v*v,f=Math.cos(u*Math.PI*18);
      const r=.238+v*[.132,.161,.119,.083,.198,.246][i]+.016*f*v;
      const y=.176-.061*b*b-v*(.201+len*.573)+k*.021*f;
      return [b*r,y,-.011-r*c-k*[.174,.276,.117,.178,.314,.216][i]];
    };
    const samples=m.coarse?16:36;
    sheet(m,cape,samples,7,(u,v)=>v>.962?light:shade(pink,.898+.132*Math.cos(u*56.548)));
    sheet(m,(u,v)=>{const [x,y,z]=cape(u,v);return [x*.992,y,z+.005];},
      samples,7,pinkSilk,true);
    if(!m.coarse){
      const trim=Array.from({length:samples+1},(_,j)=>[...cape(j/samples,1),.015,light]);
      m.sweep(trim,6);
      for(let j=1;j<18;j+=4){
        const [x,y,z]=cape(j/18,.879);
        m.group(x,y,z,Math.PI-(j/18-.5)*2.91,()=>blossomClip(m,0,0,.017,light,.042));
      }
    }
    const wrist=[side*[.253,.323,.401,.418,.371,.313][i],(i===3?-.044:-.215)+.046*hit,.218+.163*hit];
    m.group(...wrist,side===1?0:Math.PI,()=>bellCane(m,p,i),1,.133*side+.062*step,-.042);
    for(const d of sides){
      const stick=d===side;
      const reach=[.326,.471,.291,.224,.352,.486][i];
      const raise=[0,.169,.071,.228,.014,.139][i];
      const at=stick?wrist:[d*(reach*(1-hit)+.293*hit),-.246+raise*(1-hit)+.126*hit+.042*step,.159+.281*hit];
      m.curve([[.127*d,-.167,0,.061,pink],[.237*d,-.266,.046,.068,pinkSilk],
        [at[0],at[1]-.016,at[2]-.051,.084,pink],[...at,.061,light]],9);
      fingers(m,p,d,at,skin);
    }
    m.group(0,-.021,.112,0,()=>{
      if(i===1||i===4){
        // A fan of pleated silk pinned to the opposite temple.
        const rows=[];
        for(let j=0;j<=10;j++){
          const a=.717+j*.132;
          const r=(j%2?.344:.393)+.017*Math.cos(t*3.71+j);
          rows.push([[-side*.147,.121,.033],[-side*(.093+Math.sin(a)*r),.113+r*Math.cos(a),-.034-(j%2)*.052]]);
          if(j%2===0){
            const [x,y,z]=rows[j][1];
            m.rod(...rows[j][0],x,y,z,.009,gold,5);
            bead(m,x,y,z,.021,pearl);
          }
        }
        vane(m,rows,pink,plum,{camber:.019,vein:light});
        blossomClip(m,-side*.194,.156,.129,light,.091);
      }
      if(i===3){
        // A matching flower on the veil sits at the centre of the comb.
        for(let j=-2;j<=2;j++){
          const x=j*.058,h=.431-j*j*.024;
          m.curve([[x*.537,.135,.059,.021,plum],[x,.24,.025,.017,gold],
            [x*1.229,h,.046,.008,gold]],7);
          bead(m,x*1.229,h,.046,.022,pearl);
        }
        blossomClip(m,0,.289,.159,light,.101);
      }
      if(i===1||i===2||i===4||i===5){
        const high=i===2||i===5;
        const x=high?-.106:.187;
        const y=high?.297:.213;
        m.ellipsoid(x*side,y-.053,-.136,.139,.125,.132,pink,13,7);
        m.group(x*side,y+.031,-.129,0,()=>m.frustum(0,0,0,.115,.094,.028,gold,10));
        blossomClip(m,side*x,y-.028,.05,light,.091);
        for(const d of sides){
          const k=side*d;
          m.curve([[side*x,y,-.028,.014,gold],[x*side+.179*k,y+.037,-.047,.012,gold],
            [x*side+.233*k,y+.086,-.082,.008,gold]],6);
          bead(m,x*side+.229*k,y+.079,-.081,.033,pearl);
        }
      }
      mantle(m,p,pink,pinkSilk,{veil:true,wrap:true,tip:.047*side});
      guise(m,skin,plum,true);
      for(const d of sides){
        m.curve([[0,.172,.082,.048,pearl],[.127*d,.144,.139,.048,light],
          [.181*d,.098,.117,.036,pearl],[.205*d,.047,.059,.011,light]],7);
        const n=i===0?2:i===2||i===5?4:3;
        for(let j=0;j<n;j++){
          const a=.234+1.66*j/n;
          blossomClip(m,.242*Math.sin(a)*d,.251*Math.cos(a),.211,light,j%2?.037:.051,j*.71);
        }
      }
    },1,.184+.096*hit,.062*side);
  },1,.073+.111*hit);
}

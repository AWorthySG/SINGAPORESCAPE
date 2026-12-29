import {sides,shade,gold,pearl,dark,lock} from './shapes.js';
import {bead,loop} from '../../preview-3d/models/figure.js';
import {vaneTip} from './vanes.js';
import {ear} from './fiends.js';
import {blade} from './foliage.js';
import {gaze,laugh,digits,steps,phase,foot} from '../forms/smallFolk.js';
import {undyed} from '../paint/palette.js';

const leaf=0x4c8629,leather=0x663223,ivory=0xf7c27c;
const peach=0xf15880,berry=0xbd2859,ink=0x3d2532;
function vial(m,p,mode,side){
  const tint=side<0?0xc95932:mode>=3?0x22936e:0x87ad31;
  const h=[.139,.146,.092,.117,.153,.146][mode];
  const w=[.137,.133,.109,.158,.112,.116][mode];
  m.lathe([[-.137,0,0,0x3d5329],[-.125,w*.691,w*.632,0x466126],[-.069,w,w,tint],
    [.029,w,w,shade(tint,1.083)],[.078,w*.553,w*.541,tint],[h,.049,.051,shade(tint,1.273)],
    [h+.029,.064,.061,ivory],[h+.051,.057,.056,gold],[h+.081,.047,.043,leather],
    [h+.094,.044,.039,0x9e5732],[h+.094,0,0,gold]],15,true,true);
  for(let i=0;i<3;i++)bead(m,.032-.024*i,.023+.019*i,w-.013,i?.009:.02,pearl);
  if(mode){
    m.frustum(0,h+.008,0,.057,.057,.031,leather,10);
    m.curve([[0,h,.041,.011,leather],[.04,h-.012,.06,.012,leather],[.066,-.014,w,.006,gold]],6);
    bead(m,.066,-.014,w,.025,0xc7313b);
  }
}

export function polong(m,p){
  const mode=phase(p);
  const {t,step,hit}=p;
  const flasks=mode===2||mode===5,field=mode>=3;
  const wave=Math.sin(t*4.31+mode);
  const y=.258+.027*wave+.054*Math.abs(step);
  const turn=[.031,-.316,.183,.227,-.146,-.281][mode];
  steps(m,p,y,berry,.119,.106,.026,false);
  m.group(0,y,.101*hit,turn*(1-hit),()=>{
    m.lathe([[-.111,0,0,berry],[-.061,.157,.136,berry],[.062,.206,.184,peach],
      [.173,.176,.153,peach],[.246,.093,.095,berry],[.274,0,0,berry]],17,true,true);
    // A heart-shaped tip on the flexible, counterbalancing tail.
    const d=field?-1:1;
    const x=[.436,.566,.39,.582,.473,.637][mode]*d;
    const high=[.127,.187,.323,.153,.226,.299][mode]+.073*wave;
    m.curve([[0,.026,-.153,.037,berry],[x*.419,-.09,-.291,.039,peach],
      [x*.921,-.053,-.328,.033,peach],[x*1.087,.036,-.241,.026,berry],
      [x,high,-.173,.019,peach]],8);
    m.group(x,high,-.173,.037,()=>{
      for(const b of sides)m.curve([[0,.097,0,.019,berry],[b*.038,.029,0,.054,peach],
        [b*.062,-.021,0,.032,peach],[b*.086,-.047,0,.002,berry]],7);
    },field?.914:1,-.173,-.434*d);
    for(const side of sides){
      const y=.066+.012*side*wave+.071*hit;
      const hand=[side*(flasks?.273:.139),y,.239+hit*.151];
      m.curve([[side*.173,.137,-.038,.071,peach],[side*(.272-.03*hit),.019+.068*hit,.115+.063*hit,.067,berry],
        [hand[0]+side*.053,hand[1],hand[2]-.081,.062,peach],[...hand,.051,peach]],9);
      m.group(...hand,-side*.573,()=>{
        digits(m,side,peach,.796);
        for(let j=-1;j<=1;j++){
          const h=.031*j;
          m.curve([[0,h,.027,.021,peach],[side*.017,h,.098,.021,peach],
            [-side*.012,h+.002,.127,.016,shade(peach,1.12)]],6);
        }
      });
      if(flasks||side>0)m.group(flasks?hand[0]*.645:0,.073+.071*hit,hand[2]+.027,
        0,()=>vial(m,p,mode,side),flasks?.863:1,(mode===1||mode===4?.138:0)+.421*hit,-.209*side-.119*wave);
    }
    m.group(0,.437,.018,-turn*.413,()=>{
      m.lathe([[-.215,0,0,berry],[-.192,.141,.148,peach,.034],[-.112,.239,.221,peach,.019],
        [-.017,.272,.237,peach],[.102,.238,.203,peach],[.179,.174,.139,shade(peach,1.147)],
        [.21,.091,.096,peach],[.226,0,0,berry]],18,true,true);
      for(const side of sides){
        m.group(side*.208,-.058,0,.418*side,()=>{
          ear(m,side,.174,peach,berry,.267);
          if(mode>0)loop(m,.089*side,-.061,.023,.055,.058,.011,gold,10);
        },[.636,.846,.831,.666,.942,.741][mode]);
        m.group(.128*side,-.026,.207,side*.438,()=>gaze(m,side,.038,peach,dark,true));
      }
      m.group(0,-.102,.234,0,()=>laugh(m,p,.058));
      const n=[2,3,1,2,4,3][mode];
      for(let j=0;j<n;j++){
        const u=(j-(n-1)*.5),s=j%2?1:-1;
        const h=.029*mode+.184-.033*Math.abs(u);
        m.curve([[u*.057,.138,-.049,.06,peach],[u*.086,.222,-.018,.067,peach],
          [u*.093+.038*s,.174+h*.62,-.004,.057,shade(peach,1.182)],
          [u*.087+.103*s,.194+h*.689,-.031,.043,peach],
          [u*.106+.139*s,.142+h*.641+.026*wave,-.081,.024,berry],
          [u*.116+.086*s,.114+h*.601+.022*wave,-.118,.002,peach]],8);
      }
    },1,-.084+.114*hit,.113*wave);
  },1,-.028+.133*hit);
}

function horn(m,p,d,mode){
  const length=[.181,.246,.29,.203,.34,.243][mode];
  const w=[.086,.173,.106,.178,.162,.263][mode];
  const at=u=>[d*(.106+w*Math.sin(2.184*u)),.154+u*length,-.013-.092*Math.sin(u*2.639)];
  const rows=[];
  for(let i=0;i<=9;i++){
    const t=i/9;
    rows.push([...at(t),.072*(1-t**1.287)*(i%2?.96:1)+.002,i%2?ivory:pearl]);
  }
  m.sweep(rows,9,true);
  if(mode===2||mode===4)for(let j=0;j<mode-1;j++){
    const [x,y,z]=at(.309+.161*j);
    m.curve([[x,y,z,.028,ivory],[x+.096*d,y+.061,z-.061,.023,ivory],
      [x+.12*d,y+.118,z-.077,.002,pearl]],7);
  }
}

function rootArm(m,p,mode,d,y){
  const stretch=d<0?p.hit:p.hit*.29;
  const bearing=d>0;
  const shoulder=[d*.185,y+.153,-.041];
  const elbow=[d*(.323+.04*Math.sin(p.t*3.53)),y+.032+.051*stretch,.071+.112*stretch];
  const wrist=[d*(.264-.105*stretch),bearing?y+.132:.137+.156*stretch,.224+.272*stretch];
  m.curve([[...shoulder,.122,leather],[...elbow,.112,0xa9582b],[...wrist,.081,0xad6427]],9);
  for(let j=0;j<4;j++){
    const z=-.04+.039*j,y0=.043-.018*j;
    m.curve([[shoulder[0],y+.232,z,.025,leather],
      [elbow[0]+.068*d,y+.156+y0,z-.039,.033,ivory],
      [elbow[0]+.094*d,elbow[1]+y0,z+.044,.022,0x985325],
      [wrist[0]+.049*d,wrist[1],wrist[2]-.071,.007,leather]],7);
  }
  m.group(...wrist,bearing?-.272:.132,()=>digits(m,d,0xb76731,1.39,true),1.054,bearing?-.427:.252);
  if(bearing)m.group(wrist[0],wrist[1]+.122,wrist[2]+.026,0,()=>{
    m.lathe([[-.102,0,0,leather],[-.051,.083,.081,ochre],[.014,.081,.077,ochre],
      [.073,.036,.048,0x9c4a26],[.112,0,0,leaf]],10,true);
    for(const b of sides)m.group(0,.071,0,b*1.227,()=>blade(m,.11,.051,.102,leaf),1,-.781);
  },.956+.047*mode);
}
const ochre=0xc77732;
export function jembalang(m,p){
  const mode=phase(p),n=[3,4,6,3,5,7][mode];
  const h=.264+.028*Math.sin(p.t*4+mode)+.044*Math.abs(p.step);
  const c=0xb56331;
  for(const d of sides){
    const z=.107+p.step*d*.108,y=.091+.062*Math.max(0,d*p.step);
    m.curve([[.134*d,h,0,.118,leather],[.203*d,.174,z,.117,c],[.165*d,y,z,.087,c]],9);
    m.group(.166*d,y,z,d*.291,()=>foot(m,c),1.234);
    rootArm(m,p,mode,d,h);
  }
  m.group(0,h,.093*p.hit,.137*Math.sin(mode*1.473)*(1-p.hit),()=>{
    m.lathe([[-.133,0,0,leather],[-.089,.17,.182,c],[0,.231,.197,c],[.117,.246,.184,ochre],
      [.22,.167,.151,leather],[.267,0,0,c]],17,true,true);
    for(let j=0;j<n;j++){
      const a=1.397+3.417*j/(n-1);
      m.group(0,.076,0,a,()=>{
        const y=.319+.079*Math.cos(j*3.362)+mode*.031;
        const z=(.483-.113*Math.sin(j*2.376))*(1-.219*Math.cos(mode*1.33));
        const x=.052*Math.sin(p.t*4+j);
        m.curve([[0,0,.051,.063,leather],[0,.094,.188,.066,c],[x,.062,z*.641,.043,leather],
          [x,y*.64,z,.021,ochre],[x,y,z-.051,.009,leaf]],8);
        for(const d of sides)m.group(x,y,z-.051,d*1.481,()=>blade(m,.151,.069,.281,
          j%2?leaf:0x78a62d,d*.013,true),1,-.797);
      });
    }
    m.group(0,.318,.069,-.139+p.hit*.312,()=>{
      m.lathe([[-.174,0,0,leather],[-.131,.174,.156,c],[-.029,.227,.184,c],
        [.063,.229,.214,ochre],[.173,.166,.144,c],[.214,.09,.077,c],[.221,0,0,c]],16,true,true);
      for(const d of sides){
        horn(m,p,d,mode);
        m.group(.174*d,-.031,.012,.542*d,()=>ear(m,d,.183,c,leather,-.121),.734);
        m.group(.096*d,.031,.178,d*.422,()=>gaze(m,d,.039,c,gold,true));
      }
      m.ellipsoid(0,-.072,.179,.102,.049,.045,ink,13,6);
      undyed(m,()=>{
        for(let j=-2;j<=2;j++){
          const f=.019*j*j/4;
          m.ellipsoid(.033*j,-.064+f,.219-f,.019,.021,.018,pearl,8,5);
        }
      });
      for(const d of sides)m.curve([[.118*d,-.079,.174,.024,ivory],
        [.148*d,-.032,.197,.019,pearl],[.128*d,.007,.21,.002,pearl]],6);
    },1.084,.221*p.hit,.052*Math.cos(p.t*4.147));
  },1,.164*p.hit);
}

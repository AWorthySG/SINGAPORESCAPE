// Local axes for the stone bearers. The elbow moves out under the load
// and the fingers wrap up the far side of the rock.
import {crag} from '../creatures/masonry.js';
import {contour} from '../creatures/contour.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {shade,sides,pearl,slate} from './forms.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

export function boulder(m,p,blue){
  surface(m,finish.stone,()=>{
    const stone=blue?0x906244:0x786056;
    const r=blue?.349:.241,top=shade(stone,1.491);
    crag(m,0,.012,0,r,.188,.211,stone,.416);
    crag(m,.063,.121,.017,r*.681,.103,.162,top,-.161);
    for(let j=0;j<5;j++){
      const t=1.276*j,x=.705*r*Math.sin(t);
      crag(m,x,.043*Math.sin(j*3.622),.144*Math.cos(t),r*.376,.118,.103,
        shade(stone,1+.278*Math.cos(2.72*j)),t);
    }
    if(!m.coarse)for(const d of sides)m.curve([[.06*d,.181,.076,.009,slate],
      [.041*d,.146,.173,.006,0x4c3436],[.093*d,.083,.204,.009,slate],
      [.067*d,.016,.211,.002,slate]],5);
  });
}

export function breast(m,c,blue,chip){
  const shade1=shade(c,.843);
  m.lathe([[-.22,0,0,shade1],[-.171,.189,.156,shade1,-.014],[-.104,.173,.146,c],
    [-.024,.19,.156,c],[.06,.239,.179,c],[.126,.276,.164,c,-.013],
    [.172,.224,.142,c,-.022],[.199,.126,.093,shade1,-.029],[.233,0,0,c]],15,true,true);
  for(const d of sides){
    const t=chip&&d<0?shade1:c;
    m.group(.106*d,.051,.094,.216*d,()=>{
      contour(m,[[-.162,0,.032,.032],[-.053,.161,-.071,.119],[.022,.149,-.087,.114],
        [.088,.124,-.068,.076],[.119,.083,-.046,.041],[.13,0,-.006,-.006]],t,{n:14,belly:shade1});
    },1,0,.104*d);
    m.curve([[0,.136,-.074,.071,c],[.177*d,.126,-.033,.103,c],
      [.249*d,.116,-.016,blue?.129:.137,c],[.302*d,.083,-.008,.108,c],[.328*d,.05,0,.054,c]],9);
  }
}

export function stance(m,w,h,z,y,d,c,blue){
  const low=shade(c,.812);
  const a=y-.103-h;
  const row=(t,r,s,f,hint=0,tone=c)=>[h+t*a,r,s,tone,
    z*(1-f)+hint*.063,0,w*(1-.441*f)+.038*d*hint];
  m.lathe([row(-.12,.007,.007,0),row(.003,.074,.07,0,0,low),
    row(.201,.067,.069,.01,.13),row(.33,.079,.101,.022,.011),
    row(.422,.091,.103,.016,.461),row(.509,.083,.082,.057,.94,low),
    row(.571,.079,.089,.08,1.04),row(.66,.099,.117,.173,.74),
    row(.847,.121,.137,.476,.415),row(1.032,.116,.122,.79,.142),
    row(1.138,.079,.089,1),row(1.224,.001,.001,1)],12,true,true);
  // Bound calf and a seam over the loaded knee.
  if(!blue)m.curve([[w+.114*d,h+.587*a,z+.041,.013,low],
    [w+.081*d,h+.533*a,z+.112,.022,low],[w-.039*d,h+.46*a,z+.123,.013,low]],7);
}

export function waist(m,blue,tunic){
  surface(m,finish.cloth,()=>{
    const edge=blue?0xf6ad32:0xf0ddad;
    m.lathe([[-.226,.104,.133,tunic],[-.212,.236,.184,tunic],
      [-.173,.259,.197,tunic],[-.139,.224,.185,edge],
      [-.106,.212,.167,tunic],[-.082,.203,.156,edge]],16,true,true);
    for(const d of sides)vane(m,[
      [[.017*d,-.131,.217],[.093*d,-.104,.167]],
      [[.057*d,-.192,.202],[.201*d,-.124,.126]],
      [[.149*d,-.251,.159],[.274*d,-.181,.062]],
      [[.201*d,-.257,.081],[.282*d,-.212,.037]]],tunic,edge,{camber:.036});
    vane(m,[[[-.018,-.089,.203],[.098,-.097,.192]],
      [[-.054,-.17,.236],[.094,-.189,.207]],
      [[-.116,-.281,.212],[.044,-.276,.242]],
      [[-.123,-.355,.268],[.033,-.327,.263]],
      [[-.081,-.403,.243],[.008,-.361,.262]]],tunic,edge,{camber:.05});
  });
}

export function limb(m,a,b,d,c,kind,thickness){
  const end=kind==='calf'||kind==='wrist';
  // Bone joins are paired. The radius ends just inside the thumb and
  // the ulna reaches the point of the elbow.
  const bone=kind==='bone'||kind==='pair';
  const widths=bone?[.637,1.059,.578,.493,.722,1.023,.512]:
    end?[.705,.967,1.053,.919,.735,.702,.636]:[.841,.988,1.074,1.106,.934,.89,.81];
  const position=(f,x,y,z)=>[a[0]*(1-f)+b[0]*f+x,a[1]*(1-f)+b[1]*f+y,a[2]*(1-f)+b[2]*f+z];
  for(const k of kind==='pair'?[-1,1]:[0]){
    const r=k?.72*thickness:thickness;
    const pts=widths.map((s,i)=>{
      const f=i/6,u=Math.sin(f*Math.PI);
      const spread=k*(.034+.014*u),x=d*(spread+.018*u);
      const z=k?.016*k:bone?-.014*u:kind==='calf'?-.031*u:.022*u;
      return [...position(f,x,0,z),s*r,shade(c,i===3?1.077:i>4?.864:1)];
    });
    const cap=(i,j)=>[...pts[i].slice(0,3).map((x,k)=>x+.244*(x-pts[j][k])),.001,c];
    m.curve([cap(0,1),...pts,cap(6,5)],m.coarse?7:10);
  }
}

export function giantFoot(m,d,w,h,z,c,bone,grave,blue){
  m.group(w,h,z,d*(blue?.211:.122),()=>{
    if(grave){
      crag(m,0,.009,.044,.129,.096,.161,c,d*.158);
      for(let i=-1;i<=1;i++)crag(m,i*.077,-.018,.149,.048,.064,.069,shade(c,1.166),i*.326);
      return;
    }
    const n=bone?4:5;
    const low=shade(c,.861);
    contour(m,[[-.117,0,.018,.018],[-.079,.086,-.077,.101],[-.016,.094,-.067,.114],
      [.062,.104,-.061,.071],[.131,.113,-.068,.019],[.184,0,-.039,-.039]],c,{n:12,belly:low});
    for(let i=0;i<n;i++){
      const x=(i-(n-1)*.5)*d*(bone?.054:.044),tip=.204-.0029*i*i;
      const w=(bone?.027:.025)*(i===0?1.23:1);
      m.curve([[.76*x,.019,.019,w*1.361,c],[x,-.016,.115,w*1.163,c],
        [x,-.039,.151,w*.851,low],[x*1.076,-.041,tip,w,c],
        [x*1.074,-.048,tip+.017,w*.553,bone?pearl:shade(c,1.182)]],7);
    }
  });
}

export function fingers(m,p,d,chip,bone,grave,ox,lift){
  const c=bone||grave?p.c:p.key==='spirit_of_badang'?0x48acf0:0xb86c44;
  if(grave){
    crag(m,0,0,0,.132,.119,.114,c,.264*d);
    if(!chip)for(let j=-1;j<=1;j++){
      crag(m,j*.076,.014,.084,.049,.067,.061,c,.072*j);
      m.curve([[j*.076,.033,.087,.034,c],[j*.076,-.037,.143,.034,c],
        [j*.069,-.118,.183,.018,pearl],[j*.06,-.143,.162,.003,pearl]],7);
    }
    return;
  }
  const back=shade(c,.843);
  contour(m,[[-.129,0,0,0],[-.071,.103,-.094,.083],[.004,.131,-.113,.098],
    [.069,.123,-.083,.089],[.106,0,.004,.004]],c,{n:12,belly:back});
  if(chip)return;
  for(let i=0;i<4;i++){
    const j=i-1.5,x=j*.059*d,l=.18-.013*j*j,w=i===3?.027:.033;
    const tip=bone&& !ox?pearl:shade(c,1.134);
    if(lift){
      m.curve([[x,.031,.039,w,c],[x,.043,.122,w+.006,c],
        [x*1.13,.068,.165,w,c],[x*1.14,.128,.182,w*.826,c],
        [x*1.019,l,.161,w*.661,tip],[x*1.015,l+.012,.139,.007,c]],7);
    }else if(bone&&!ox){
      const hinge=[x*1.169,-.063,.158],last=[x*1.188,-l*.796,.131];
      m.sweep([[x,.041,.073,.026,back],[x*1.119,.002,.134,.038,c],
        [x*1.141,-.019,.142,.019,back],[...hinge,.034,pearl],
        [x*1.193,-.092,.154,.021,back],[...last,.033,c],
        [x*1.109,-l*.902,.09,.019,back],[x*.932,-l*.91,.047,.029,pearl],
        [x*.879,-l*.897,.014,.005,c]],9,true);
    }else{
      m.curve([[x,.069,.011,w*.681,back],[x,.057,.081,w+.006,c],
        [x,.036,.116,w+.003,tip],[x,-.033,.125,w,c],
        [x,-.072,.086,w*.84,c],[x*.856,-.056,.049,w*.567,back]],8);
    }
  }
  m.sweep([[-.067*d,.033,-.061,.043,c],[-.121*d,.029,.007,.049,c],
    [-.147*d,.007,.063,.043,c],[-.117*d,lift?.069:-.031,.117,.038,c],
    [-.072*d,lift?.086:-.028,.123,.019,shade(c,1.171)]],8,true);
}

export function lichen(m,x,y,z,c,dir){
  crag(m,x,y,z,.069,.042,.072,c,.314*dir);
  if(m.coarse)return;
  for(let i=-1;i<=1;i++){
    vaneTip(m,[x+.009*i,y-.012,z+.018],[x+.026*i,y+.016,z+.059],
      [x+.059*i,y-.042-i*i*.03,z+.072],[.024,.003,.004],
      c,shade(c,.56),[0,.533,1]);
  }
}

import {sides,gold,leather,pearl,ink,skin,bead,rigid} from './figure.js';
import {finish,surface} from '../surfaces.js';
import {lock,shade} from '../../world-3d/creatures/shapes.js';
import {tuft} from '../../world-3d/creatures/tufts.js';
import {sheet,piping} from '../modelling.js';

const summer=0xffedc4,tan=0xf6c993;
function cover(m,d,c){
  m.ellipsoid(0,-.042,-.053,.093,.117,.186,tan,10,6);
  for(let j=0;j<5;j++){
    const y=.052-j*.042,z=.014-j*.012,x=.043*d,w=.278-j*.012;
    m.curve([[x*.41,y,.022,.045,tan],[x,y+.008,z-.047,.056,c],
      [x*1.264,y+.026,-w*.596,.044,c],[x*1.19,y+.039,-w*.812,.032,summer],
      [x,y+.086,-w,.004,tan]],8);
  }
  for(let j=0;j<(m.coarse?2:4);j++){
    m.curve([[d*.071,.025-.018*j,.034,.035,c],[.091*d,.019-.036*j,-.019,.039,pearl],
      [d*.101,.013-.034*j,-.053,.034,c],[.086*d,.029-.033*j,-.126,.003,tan]],7);
  }
}
export function henWing(m,d,c){
  if(m.coarse)cover(m,d,c);else rigid(m,'hen/wing/'+d+'/'+c,q=>cover(q,d,c));
}
export function fan(m,c,form){
  const {stage,habitat,fan=1,reach=1,rays=3,mane=1}=form||{};
  const rooster=stage==='dire'||stage==='wild',young=stage==='young';
  const tips=rooster?0x234053:stage==='feral'?0x744031:habitat?0xa96928:c;
  const n=young?3:rays+2;
  for(let j=0;j<n;j++){
    const i=j/(n-1)*4-2;
    const elder=stage==='elder'&&habitat;
    const h=(young?.192:(elder?.439:.357)-.027*i*i)*mane;
    const x=i*fan*(elder?1.61:stage==='wild'&&habitat?.711:1);
    const L=(elder?.307:stage==='wild'&&habitat?.46:.371)*reach;
    const parts=[[0,.003,-.161,.044,tan],[i*.036,.071,-.236,.066,tan],
      [.056*x,h*.604,-L*.837,.061,c],[x*.069,.806*h,-L*.942,.047,j%2?pearl:tips]];
    if(rooster||stage==='elder')parts.push([x*.077,h,-L-.071,.042,tips],
      [x*.092,h*.914,-L-.17,.027,tips],[x*.103,h*.567,-L-.214,.001,shade(tips,.69)]);
    else parts.push([x*.077,h,-L,.007,tips]);
    m.curve(parts,8);
    if(!m.coarse)m.curve([[.047*i,.092,-.193,.009,tan],[.058*i,.15,-.246,.013,c],
      [.07*x,h*.816,-L*.804,.002,tan]],6);
  }
}
export function ruff(m,c,form){
  if(form?.stage==='elder'||form?.habitat)for(const d of sides){
    for(let j=0;j<3;j++)lock(m,d*.104,.237-.027*j,.138,
      d*(.134+.024*j),.017-.051*j,-.09,.037,c,j%2?pearl:tan);
  }
  for(let j=-2;j<=2;j++){
    const x=.066*j,z=.242-.016*j*j;
    m.curve([[x*.66,.162,.144,.041,c],[x*.915,.127,z-.039,.044,summer],
      [x,.069,z,.037,c],[x,.041,z+.019,.003,tan]],7);
  }
}
export function beak(m){
  m.ellipsoid(0,.203,.267,.076,.019,.083,0xb65626,10,5);
  m.curve([[0,.229,.207,.064,gold],[0,.232,.282,.051,0xffb931],
    [0,.219,.336,.026,0xf69516],[0,.192,.361,.003,leather]],8);
  m.curve([[0,.191,.233,.047,0xf29b24],[0,.177,.296,.033,gold],[0,.196,.35,.004,leather]],7);
  bead(m,-.017,.274,.296,.011,summer);
}
export function bristles(m,c,mane,flank,form){
  const young=form?.stage==='young',heft=young?.423:form?.mane??1;
  const warm=shade(c,1.163),root=shade(mane,.797);
  for(let j=0;j<8;j++){
    const z=.299-j*.102;
    const [x,y]=flank(z,0);
    const length=(.226-.009*j)*(.457+.543*heft);
    const h=(.111-.007*j)*heft;
    tuft(m,x,y-.047,z,.034*Math.sin(3.53*j),h+(m.coarse===2?.011:.036),-length,
      young?.061:.097,root,mane,[0,1,0],.651);
    if(young||m.coarse===2)continue;
    for(const d of sides)for(let i=0;i<(m.coarse?1:3);i++){
      const [u,v]=flank(z,d*(.353+i*.355));
      const off=.027*Math.sin(j*5.7+2.9*i);
      const tone=i===0?mane:i===1?shade(c,.84):c;
      const side=.093-.018*i;
      tuft(m,u*.813,v-.019,z,d*side,.097-i*.053+off,-length*.889,
        .063-i*.006,tone,i===2?warm:c,[d*(.32+i*.277),1-.298*i,0],.453);
      if(!m.coarse&&i<2)tuft(m,u*.892,v-.011,z-.047,.062*d,
        .109-i*.078+off,-length*.804,.022,tone,warm,[d*.51,.878,0]);
    }
  }
}

export function snout(m,fur,mane,form){
  const tusk=form?.stage==='young'?.313:form?.reach??1;
  for(const d of sides){
    const n=m.coarse?3:6;
    const flax=shade(fur,1.177);
    m.sweep([[d*.087,-.133,.209,.048,flax],[d*.139,-.117,.137,.105,flax],
      [d*.185,-.103,.061,.112,fur],[d*.211,-.131,-.071,.055,mane],
      [d*.206,-.165,-.106,.001,mane]],8,true);
    for(let j=0;j<n;j++){
      const u=j/(n-1);
      const tone=u>.68?0xd58a4d:u>.43?fur:mane;
      tuft(m,d*(.157-.071*u*u),.091-.228*u,.093+.094*u,
        d*(.167+.024*Math.cos(j*4.31)),-.038-.127*u,-.188+.08*u,
        m.coarse?.084:.065,tone,u>.49?0xffd58b:flax,[.673*d,.104,.884],.621);
    }
    // Pale, combed jowls grow out from below the jaw and turn back
    // towards the chest. They stay attached during the charge.
    tuft(m,d*.037,-.152,.287,d*.154,-.139,-.207,.074,0xe9a65d,0xffdc99,[0,-1,0]);
    if(!m.coarse)m.group(d*.182,-.039,.177,.74*d,()=>{
      m.ellipsoid(0,0,0,.051,.035,.009,0xe77764,9,5);
      for(const q of [-1,0,1])m.rod(.018*q-.006,-.013,.01,.018*q+.007,.015,.01,.004,0xffb97f,4);
    });
    m.curve([[.014*d,-.178,.393,.004,ink],[d*.107,-.167,.303,.006,ink],
      [d*.142,-.124,.211,.001,ink]],6);
    const v=.663+.337*tusk;
    surface(m,finish.horn,()=>m.curve([[d*.081,-.159,.263,.032,leather],
      [d*.139,-.179,.319,.041*v,skin],[d*(.139+.048*tusk),-.179+.025*tusk,.35,.036*v,0xffe4a4],
      [d*(.139+.082*tusk),-.179+.112*tusk,.334,.019*v,pearl],
      [d*(.139+.065*tusk),-.179+.188*tusk,.309,.001,pearl]],10));
  }
  m.group(0,-.034,.077,0,()=>{
    surface(m,finish.skin,()=>m.ellipsoid(0,-.079,.414,.178,.13,.097,0xf08b77,18,9));
    surface(m,finish.wet,()=>{
      for(const d of sides){
        if(m.coarse){m.ellipsoid(.069*d,-.087,.499,.031,.052,.017,0x672436,9,6);continue;}
        const nostril=(u,v)=>{
          const a=u*Math.PI*2,r=.57+.57*v;
          const x=d*(.067+.033*r*Math.cos(a)+.006*Math.sin(a)),y=-.087+.052*r*Math.sin(a);
          return [x,y,.516-.017*v+.014*Math.sin(v*Math.PI)-.21*x*x-1.37*(y+.083)**2];
        };
        sheet(m,nostril,16,5,(_,v)=>v<.37?0x86332d:v<.7?0xffb388:0xe66a59,d>0);
        m.ellipsoid(.067*d,-.087,.508,.027,.048,.009,0x4a1921,14,7);
        for(let j=0;j<3;j++){
          const h=-.126-.019*j;
          piping(m,u=>[d*(.118+.067*u),h+.014*u,.479-.071*u-.012*j],5,
            u=>.0027*(1-u*.951),0xffd8b0,5);
        }
      }
    });
  },.831);
}

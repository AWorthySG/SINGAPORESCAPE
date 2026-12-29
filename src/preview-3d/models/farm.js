import {sides,gold,leather,pearl,ink,skin,bead,rigid} from './figure.js';
import {finish,surface} from '../surfaces.js';
import {lock,shade} from '../../world-3d/creatures/shapes.js';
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
  const warm=shade(mane,1.124);
  for(let j=0;j<8;j++){
    const z=.291-j*.102;
    const [x,y]=flank(z,0);
    const length=(.191-.007*j)*(.457+.543*heft);
    lock(m,x,y-.043,z,0,(.117-.008*j)*heft,-length,young?.031:.057,mane,warm);
    if(m.coarse||young)continue;
    for(const d of sides)for(let i=0;i<3;i++){
      const [u,h]=flank(z,d*(.297+i*.324));
      const tuft=.019*Math.sin(j*5.7+2.9*i);
      lock(m,u*.842,h-.019,z,.041*d,.073-i*.067+tuft,-length,.031,i===0?mane:c,i===0?warm:c);
      if(i<2)for(let s=0;s<3;s++){
        const quill=.024*Math.cos(s*4.17+1.83*j);
        m.sweep([[u*.91,h-.006,z,.006,mane],[u+.023*d,h+.023-i*.031,z-.071+quill,.004,warm],
          [u+.037*d,h+.073-.063*i+quill,z-length+tuft,.001,c]],4,true);
      }
    }
  }
}

export function snout(m,fur,mane,form){
  const tusk=form?.stage==='young'?.313:form?.reach??1;
  for(const d of sides){
    for(let j=0;j<4;j++){
      const y=.091-.059*j;
      lock(m,.182*d,y,.059,.084*d,-.031-.027*j,-.145,.042,j%2?mane:fur,shade(fur,1.139));
    }
    m.curve([[.014*d,-.178,.393,.004,ink],[d*.107,-.167,.303,.006,ink],
      [d*.142,-.124,.211,.001,ink]],6);
    const v=.663+.337*tusk;
    surface(m,finish.horn,()=>m.curve([[d*.081,-.159,.263,.032,leather],
      [d*.139,-.179,.319,.041*v,skin],[d*(.139+.048*tusk),-.179+.025*tusk,.35,.036*v,0xffe4a4],
      [d*(.139+.082*tusk),-.179+.112*tusk,.334,.019*v,pearl],
      [d*(.139+.065*tusk),-.179+.188*tusk,.309,.001,pearl]],10));
  }
  m.group(0,-.046,.118,0,()=>{
    surface(m,finish.skin,()=>m.ellipsoid(0,-.079,.414,.178,.13,.097,0xd37868,18,9));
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
  },.719);
}

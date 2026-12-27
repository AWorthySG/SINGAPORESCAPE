import {tone,shade,bead,leaf,seedOf,sides,tau,badge,stroke,gold,teak,pearl,jade,pine,glass} from './materials.js';

function fan(m,c,rough){
  const n=rough?13:18;
  const p=(i,r,back)=>{
    const a=(i/n-.5)*2.309;
    const f=i%2===0;
    const l=r*(rough?.961+.066*Math.sin(i*4):f?.965:1);
    const arch=.186*Math.sin(r*2.73)*(f?.923:1.031);
    return [Math.sin(a)*l*.472,.094+.741*Math.cos(a)*l,
      (arch+.024*Math.cos(i*2.311)*r*(rough?1:0))*(back?-1:1)-.013*l];
  };
  for(let i=0;i<n;i++){
    for(const back of [false,true])for(let j=0;j<3;j++){
      const a=[0,.309,.831,1][j],b=[.309,.831,1][j];
      const tint=shade(c,(back?.798:1)+(i%2?.119:-.06));
      m.quad(p(i,a,back),p(i,b,back),p(i+1,b,back),p(i+1,a,back),j===2?shade(tint,1.377):tint);
    }
    m.quad(p(i,1,true),p(i,1,false),p(i+1,1,false),p(i+1,1,true),pearl);
    if(!rough&&i%2===1)stroke(m,[p(i,0),p(i,.309),p(i,.831),p(i,1)],.013,shade(c,1.429),5);
    if(rough&&i%3===2)bead(m,...p(i,.83),.028,teak);
  }
  for(const j of [0,n])m.quad(p(j,0),p(j,.309),p(j,1),p(j,.309,true),shade(c,.716));
  m.block(0,.087,0,.371,.113,.197,shade(c,.782));
}
function spiral(m,c,thorn){
  const end=thorn?3.639:1.161;
  const path=[];
  for(let i=0;i<34;i++){
    const f=i/33,a=f*13.831+end;
    const r=.026+.232*f,w=.024+.134*f;
    const pt=[r*Math.cos(a),r*Math.sin(a),.128*(1-f),w,shade(c,i%5===3?.808:1+.113*(i%3))];
    path.push(pt);
    if(i>17&&thorn&&i%2===1)m.sweep([[pt[0],pt[1],pt[2],.051,c],
      [Math.cos(a)*(r+w*1.155),Math.sin(a)*(r+w*1.155),.024,.046],
      [Math.cos(a-.074)*(r+w*1.588),Math.sin(a-.074)*(r+w*1.588),.077,.002,pearl]],6);
  }
  m.sweep(path,10);
  const [x,y,z]=path.at(-1);
  m.group(x,y,z,0,()=>{
    m.frustum(0,0,0,.135,.161,.061,pearl,11);
    m.frustum(0,.039,0,.139,.14,.036,shade(c,.576),11);
  },1,.386,13.831+end);
}
export function shell(m,id,c=tone(id,0xf1906e),chip=false){
  const s=seedOf(id);
  if(/conch|moon_shell|nautilus|snail/.test(id)){
    m.group(0,.457,0,-.33,()=>spiral(m,c,id.includes('conch')),.978,.313,-.541);
  }else if(id.includes('cowrie')){
    m.ellipsoid(0,.46,0,.273,.406,.209,0xe9bc7c,12,7);
    m.ellipsoid(0,.48,.195,.078,.351,.055,0x80372c,10,6);
    for(let j=-4;j<=4;j++)for(const d of sides){
      m.ellipsoid(.109*d,.471+j*.066,.203-.004*j*j,.081,.033,.068,pearl,7,4);
      m.ellipsoid(.237*d-.006*d*j*j,.472+j*.067,.071,.033,.032,.027,teak,6,3);
    }
  }else if(/nacre|mother_of|abalone/.test(id)){
    const abalone=id.includes('abalone');
    const deep=id.includes('abyssal');
    const precious=id.includes('empyrean');
    const polished=abalone?0x388f81:deep?0x423d88:precious?0xca9238:0xb57766;
    const n=abalone?14:deep?6:precious?8:11;
    const count=chip||deep?3:precious?2:1;
    for(let k=0;k<count;k++)m.group((k-(count-1)*.5)*.226,.264+k*.093,0,k*1.117,()=>{
      const p=(i,r,z)=>{
        const a=i*tau/n;
        const radius=deep?(i%2?.747:1):precious?1.044:1;
        return [Math.sin(a)*r*.424*radius,z,Math.cos(a)*r*(abalone?.256:.323)*radius];
      };
      for(let i=0;i<n;i++){
        const a=i*tau/n;
        const light=[pearl,0xc1eede,0x9accf6,0xf9d0fe,0x98dfed][(s+i)%5];
        m.quad(p(i,1,.214),p(i+1,1,.214),p(i+1,.68,.057),p(i,.68,.057),light);
        m.tri(p(i,.68,.057),p(i+1,.68,.057),p(0,0,.052),shade(light,1.067));
        m.tri(p(i,1,.214),p(i+1,1,.214),p(0,0,-.098),shade(polished,.823+i%3*.143));
        m.rod(...p(i,1,.214),...p(i+1,1,.214),.022,pearl,5);
        if(abalone&&i<6)m.ellipsoid(.393*Math.sin(a),.207,.247*Math.cos(a),.035,.027,.033,pine,7,3);
      }
      if(precious)badge(m,0,.157,.192,.1,gold,5);
      if(abalone)for(let j=0;j<3;j++)bead(m,-.122+.104*j,.145,.091,.067,pearl);
    },count===3?.607:precious?.804:1,abalone?.449:.927,-.19);
  }else {
    m.group(0,.039,0,-.281,()=>fan(m,id.includes('oyster')?0x9d8574:c,id.includes('oyster')),1,-.112,.168);
  }
}
export function beads(m,id,c=tone(id,0xf0ddea),chip=false){
  const s=seedOf(id);
  const n=id.includes('perfect')?2:id.includes('seed')?7:chip?2+s%4:1;
  for(let i=0;i<n;i++){
    const a=i*tau/n;
    const r=n>2?.124+.022*((s+i)%4):n===2?.202:.319;
    const x=n===1?0:Math.cos(a)*.235;
    const z=n===1?0:Math.sin(a)*.201;
    const y=r*(1+.055*(i%3))+.057;
    m.ellipsoid(x,y,z,r,r*(id.includes('lustrous')?1.27:1.024),r*.96,c,11,7);
    m.ellipsoid(x-.332*r,y+.468*r,z+.786*r,r*.182,r*.229,r*.095,pearl,7,4);
    bead(m,x-.19*r,y+.188*r,z+.947*r,r*.079,pearl);
  }
  if(!chip&&id!=='seed_pearl')badge(m,-.117,.656,.144,.109,0xfffafd,4);
}
export function coral(m,id,c=tone(id,0xff6e56),broken=false){
  const s=seedOf(id),fan=/black/.test(id);
  if(id==='coral_fragment'){broken=true;c=0xee8a74;}
  m.ellipsoid(0,.082,0,.308,.12,.193,shade(c,.523),9,4);
  const branches=broken?3:fan?7:/dragon/.test(id)?4:5;
  for(let j=0;j<branches;j++){
    const x=(j/(branches-1)-.5)*.668;
    const h=(.906-.323*Math.abs(x*2)-.026*((s+j)%5))*(broken?.762:1);
    const z=fan?.042*Math.sin(j*2.23):.164*Math.sin(j*2.23);
    const dye=shade(c,.78+.12*j);
    m.curve([[x*.591,.074,0,.076,dye],[x*.83,h*.467,z*.622,.064],
      [x,h*.73,z,.037],[x*.87,h,z+.028,.024]],6);
    bead(m,x*.87,h,z+.028,.036,id.includes('star')?gold:shade(c,1.313));
    for(let i=0;i<(fan?4:2);i++){
      const d=(i+j)%2?1:-1;
      const y=h*(.26+i*(fan?.164:.272));
      const v=z+d*(fan?.018:.091);
      m.curve([[x*.838,y,z*.761,.042,dye],[x+.082*d,y+.053,v,.036],
        [x+.123*d,y+.139,v+.021,.029],[x+.116*d,y+.214,v+.037,.021,shade(dye,1.378)]],6);
      bead(m,x+.116*d,y+.214,v+.037,.029,shade(c,1.422));
    }
  }
  if(id.includes('star'))for(let j=0;j<3;j++)badge(m,.212*(j-1),.532-j*.073,.194,.081,pearl,5);
}
export function weed(m,id,c=jade){
  const grapes=id.includes('grape'),frond=id.includes('kombu');
  if(grapes)c=0x67ab36;
  if(frond)c=0x216350;
  for(let i=0;i<5;i++)m.group(0,0,0,2.4*i,()=>{
    const n=frond?7:4;
    const w=.053+.019*(i%3);
    const p=(j,d)=>[d*w*Math.sin(.587+2.342*j/n),.039+j*.774/n,.049*Math.cos(6.453*j/n)+.198*j/n];
    for(let j=0;j<n;j++){
      m.quad(p(j,-1),p(j,1),p(j+1,1),p(j+1,-1),shade(c,.714+i*.11));
      m.rod(...p(j,0),...p(j+1,0),.016,shade(c,1.179),5);
      if(grapes)for(const d of sides)bead(m,...p(j+1,d),.061,shade(c,1.041+.274*d));
      else if(!frond)leaf(m,...p(j,0),j*2.24,.197,jade,.593,.322);
    }
  },.779+.071*i,.207+i*.099);
  m.ellipsoid(0,.059,0,.202,.062,.183,pine,8,3);
}
export function glassPieces(m,id,c=glass){
  const s=seedOf(id);
  const n=3+s%4;
  for(let j=0;j<n;j++){
    m.group(.192*Math.cos(j*2.111),.083+.032*j,.202*Math.sin(j*2.111),1.863*j,()=>{
      const t=shade(c,.789+.087*j);
      m.ellipsoid(0,0,0,.167,.09,.213,t,5+(j%3),4);
      m.ellipsoid(.033,.057,.064,.09,.037,.053,shade(c,1.378),6,4);
    },1,j*.285);
  }
  badge(m,-.087,.413,.062,.084,pearl);
}

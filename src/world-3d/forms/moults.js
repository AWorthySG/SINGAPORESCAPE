import {sides,shade,gold,pearl} from '../creatures/shapes.js';
import {plate} from '../creatures/contour.js';
import {blade} from '../creatures/foliage.js';
import {vane,vaneTip} from '../creatures/vanes.js';

const lofty=new Set(['mythic','eternal','celestial','divine']);

// A crest grows out of the brow, not the ground plane. The lower jaws
// and tongues remain free to move even on a fully flared hood.
export function browScales(m,p,c,k,water=false){
  const {stage,habitat,fan,reach,mane,rays}=p.form||{};
  if((!stage&&!habitat)||stage==='young')return;
  const croc=p.key==='saltwater_crocodile',heavy=p.key==='komodo_dragon';
  const ground=croc||heavy||p.key==='water_monitor'||p.key==='monitor_lizard';
  const old=stage==='elder'||stage==='primordial'||stage==='ancient';
  const savage=stage==='dire'||stage==='feral';
  const rim=old?shade(c,.628):lofty.has(stage)?gold:k;
  for(const d of sides){
    if(old||habitat){
      const n=old?Math.min(rays,m.coarse?3:5):2;
      for(let j=0;j<n;j++){
        const f=j/n,x=d*(.093+.054*(1-f));
        m.sweep([[.088*d,.023-.034*f,.026,.026,rim],[x,.046-.079*f,.011,.033,c],
          [x*1.159,.066-.139*f,-.051,.024,c],[x*(1+.431*fan),.043-.148*f,-.133*mane,.002,rim]],6,true);
      }
    }
    if((water&&stage!=='wild')||lofty.has(stage)&&!croc&&stage!=='eternal'){
      const fin=[];
      for(let j=0;j<=rays;j++){
        const t=j/rays,u=Math.sin(3.142*t);
        const l=(.019+u*((water?.076:heavy?.052:.103)+.043*(j%2)))*fan;
        const y=.089-.159*t;
        const z=.056-.116*t;
        const a=[.087*d,y*.859,z],b=[d*(.123+l),y*(water?1.389:1.527)*reach,z-.046-.124*reach*u];
        fin.push([a,b]);
        if(j%2&&!m.coarse)m.sweep([[...a,.014,rim],[...b,.004,rim]],5);
      }
      vane(m,fin,c,rim,{camber:.021,vein:shade(k,1.14)});
    }
    if(savage||stage==='wild'||stage==='divine'||stage==='primordial'||stage==='celestial'){
      const H=(savage?.124:stage==='wild'?.079:.192)*mane*(croc?.529:heavy?.737:1);
      m.curve([[d*.082,.033,.036,.045,c],[d*.099,.089,.063,.034,rim],
        [d*.131*fan,.064+H*.607,.019,.024,k],[d*.129*fan,.057+H,-(croc?.164:.064)*reach,.002,pearl]],8);
      if(stage==='divine'||stage==='celestial')for(let j=0;j<2;j++)
        m.curve([[d*(.087+.026*j)*fan,.056+H*(.257+.28*j),.044-.021*j,.026,gold],
          [d*.153*fan,.056+H*(.4+.28*j),.018-.062*j,.014,k],
          [d*.184*fan,.064+H*(.519+.319*j),.01-.091*j,.002,pearl]],6);
    }
    if(lofty.has(stage)&&!ground){
      const l=reach*(stage==='eternal'?.217:.123);
      m.curve([[d*.065,-.027,.152,.014,rim],[d*.124,-.047,.21,.013,k],
        [d*.156*fan,.022,.236,.011,rim],[d*.211*fan,.029,.223,.01,rim],
        [d*.247*fan,-.028,.193,.009,k],[d*.256*fan,-l*.683,.119,.008,k],
        [d*.301*fan,-l,.074+.036*Math.sin(p.t*4),.003,pearl]],6);
    }
  }
}

// The ridge follows the dorsal line of the actual coil, including its
// changes in thickness, curvature and position on a strike.
export function dorsalScales(m,p,path,c,k){
  const {stage,habitat,rays,fan,mane,reach}=p.form||{};
  if((!stage&&!habitat)||stage==='young')return;
  const n=m.coarse?6:4+rays;
  const sea=p.key==='sea_snake',old=stage==='elder'||stage==='ancient';
  const rows=[];
  for(let j=0;j<n;j++){
    const [x,y,z,r]=path[Math.round((.168+.615*j/n)*(path.length-1))];
    const height=(.036+.046*(j%2))*mane;
    const a=[x,y+r*.777,z];
    const b=[x*(1+.201*fan),y+r+height,z*.983-.036*reach];
    if(sea||stage==='mythic'||stage==='divine')rows.push([a,b]);
    if(old||habitat||stage==='wild'){
      m.ellipsoid(x,y+r*.936,z,.534*r,.26*r,.54*r,j%2?shade(c,1.127):k,7,4);
    }else if(!sea||!(j%2))m.sweep([[...a,r*.362,shade(c,.731)],
      [(x+b[0])*.5,y+r+.319*height,(z+b[2])*.5,r*.243,c],[...b,.001,k]],6,true);
  }
  if(rows.length)vane(m,rows,c,shade(k,1.209),{camber:.011,axis:[1,0,.5]});
}

export function carapaceAge(m,p,skin){
  const {stage,rays,habitat,fan,mane}=p.form||{};
  if(!stage&&!habitat)return;
  // A juvenile carries a little drift sprig. The older offshore animals
  // have a rug of sea fans or a ridge of worn shell teeth.
  if(stage==='young'&&habitat){
    const [x,y,z]=skin(-.171,1.071);
    for(let j=0;j<5;j++)m.group(x,y,z,1.257*j,()=>blade(m,.312,.071,.241,
      j%2?0x93c844:0x679443,.013,true),1,-.81-j*.122);
  }
  if(stage==='dire'||stage==='feral'){
    const dire=stage==='dire';
    for(let j=0;j<5;j++){
      const z=.272-.14*j,[x,y]=skin(z,0);
      const rise=(dire?.211:habitat?.093:.157)*(.728+.297*Math.sin(.801*j));
      const w=(dire?.072:.046);
      m.sweep([[x,y-.029,z,w,0x874218],[x,y+.04,z-.044,w,0xc76422],
        [x,y+rise*.664,z-.081,.041,0xffaa38],[x,y+rise,z-.145,.001,pearl]],7,false);
    }
  }
  for(const d of sides){
    if(habitat&&stage==='elder'){
      const [x,y,z]=skin(-.174,d*.717);
      for(let j=-1;j<=1;j++){
        const h=.322-.081*j*j,col=j?0xf7a660:0xfe754f;
        const tip=x+d*(.079+j*.139);
        m.curve([[x,y-.057,z,.032,col],[x+d*.081,y+.074,z-.047,.027,col],
          [tip,y+h*.677,z-.113,.018,col],[tip+.071*d,y+h,z-.141,.011,0xffd3a7]],6);
        for(const side of sides)m.curve([[tip,y+h*.686,z-.112,.016,col],
          [tip+side*.063,y+h*.714,z-.117,.011,col],
          [tip+side*.074,y+h*.887,z-.098,.006,pearl]],6);
      }
    }
    for(let i=0;i<rays;i++){
      const u=i/rays,z=.276-.579*u,angle=d*(.818+.43*Math.sin(u*3.6));
      const [x,y,b,nx,ny]=skin(z,angle);
      if(stage==='elder'||habitat){
        m.group(x,y-.014,b,.57*d,()=>{
          const r=(i%2?.038:.061)*mane;
          m.lathe([[-.016,r,r,0x784738],[.017,r*1.056,r,0xc88d56],
            [.057,r*.659,r*.68,0xf5d2a5],[.061,r*.53,r*.512,0xe4a380],[.034,0,0,0x643826]],7);
        },1,.058,-d*.528);
      }
      if(stage==='dire'||stage==='feral'){
        vaneTip(m,[x-.04*nx,y-.027*ny,b],[x+.044*nx,y+.094*ny,b-.027],
          [x+.106*fan*nx,y+.181*ny,b-.177],[.067*d,-.036,.007],0xb55f2c,0xf4b653,[.3*d,.1,1]);
      }
    }
    if(stage==='wild'||stage==='elder'){
      const [x,y,z]=skin(-.161,.599*d);
      for(let j=0;j<(stage==='elder'?4:2);j++)m.group(x,y,z,(j*.389+.379)*d+3.14159,
        ()=>blade(m,.212+.061*j,.035,.26,j%2?0x28754e:0x61a53c,.011),1,-.457-.027*j);
    }
  }
}

export function backRidge(m,p,skin,c,k,croc,heavy){
  const {stage,habitat,fan,mane,rays,reach}=p.form||{};
  if(!stage&&!habitat)return;
  const high=lofty.has(stage)||stage==='dire'||stage==='primordial';
  const n=m.coarse?5:rays+3;
  for(const d of sides){
    const rows=[];
    for(let j=0;j<n;j++){
      const u=j/(n-1),z=.32-.711*u;
      const angle=(croc?.723:heavy?.46:.183)*d;
      const [x,y,h,nx,ny]=skin(z,angle);
      const H=(high?(heavy?.131:croc?.094:.137):stage==='young'?.018:croc?.067:.091)*mane*(.639+.361*Math.sin(u*3.14));
      const a=[x,y-.021,h],b=[x+nx*H*fan,y+ny*H,z-.067*reach];
      if(croc||heavy||habitat){
        plate(m,skin,z,angle,.072,.382,j%2?k:c,H*.514);
        if(!high&&stage!=='feral')continue;
      }
      if(!croc&&!heavy||lofty.has(stage))rows.push([a,b]);
      m.sweep([[...a,.034,c],[(x+b[0])*.5,y+.537*ny*H,z-.029,.023,k],
        [...b,.002,lofty.has(stage)?gold:shade(c,1.31)]],6,true);
    }
    if(rows.length)vane(m,rows,c,shade(k,1.173),{axis:[d,0,0],camber:.014});
  }
}

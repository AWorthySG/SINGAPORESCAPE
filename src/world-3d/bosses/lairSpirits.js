import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {sides,wood,brass,red,gold,gem,gleam,cream,ice,pearl} from './forms.js';
import {sculpture,ink} from './finish.js';

function eighth(m){
  const edge=(t,r,h)=>[Math.sin(t)*r,h,Math.cos(t)*r];
  const skins=[];
  const bone=[];
  for(let i=0;i<=6;i++){
    const u=i/6,t=u*.7854;
    const curve=.076*Math.sin(u*Math.PI);
    skins.push([edge(t,.046,.489),edge(t,.46,.302-curve)]);
    bone.push([...edge(t,.46,.302-curve),.009,brass]);
  }
  vane(m,skins,red,0x90162f,{camber:.029,vein:gold});
  m.sweep(bone,6);
  m.curve([[0,.469,.038,.026,brass],[0,.336,.281,.021,wood],
    [0,.303,.455,.017,gold],[0,.339,.493,.014,brass],[0,.394,.513,.004,cream]],7);
}
function roof(m){
  for(let i=0;i<8;i++)m.group(0,0,0,i*.7854,()=>eighth(m));
  m.lathe([[.448,.11,.099,brass],[.47,.115,.11,gold],[.487,.061,.057,brass],
    [.514,.044,.041,red],[.592,0,0,gleam]],10);
}
export function pavilion(m,p){
  if(p.arm)return;
  m.group(0,.037,-.029,.058*p.beat,()=>{
    sculpture(m,'punggol/gable',roof);
    for(const d of sides)for(let i=0;i<2;i++){
      const a=d*(1.571+i*.785);
      m.group(.437*Math.sin(a),.306,.446*Math.cos(a),a,()=>{
        m.rod(0,0,0,0,-.067,0,.006,gold,6);
        m.frustum(0,-.083,0,.044,.034,.023,brass,8);
        surface(m,illuminated.lamp,()=>m.lathe([[-.193,0,0,red],[-.177,.033,.033,red],
          [-.139,.052,.052,0xffc865],[-.089,.034,.034,red]],8,true,true));
        m.frustum(0,-.19,0,.021,.039,.023,gold,7);
        m.frustum(0,-.225,0,.021,.006,.056,red,7);
      },1,.37*p.drive,d*.19*p.beat);
    }
  },1,-.117*p.prep);
}
function smokeCurls(m,p,d){
  const cast=.22*p.drive;
  const curl=[];
  for(let j=0;j<=19;j++){
    const a=j*.279-.919,r=.245-.0109*j;
    curl.push([(Math.cos(a)*r+.395)*d,.151+Math.sin(a)*r+.054*p.beat,
      -.074+.024*Math.sin(a*2)+cast,.07-.0034*j,j<6?p.k:j<14?p.c:0xfc9659]);
  }
  curl.unshift([.138*d,-.125,-.11,.081,p.k],[.364*d,-.103,-.123+cast,.074,p.c]);
  m.curve(curl,9);
  for(let j=0;j<3;j++){
    const [x,y,z]=curl[8+j*3];
    vaneTip(m,[x,y,z],[x+.097*d,y+.141,z-.053],
      [x+.059*d,y+.23-.031*j,z-.091],[.058,0,.021],p.c,0xffc745);
  }
}
function mantis(m,d){
  const tooth=0xf3cb97;
  for(let j=0;j<3;j++){
    const x=d*(.136-.041*j),h=.594+.132*j;
    m.curve([[d*.149,.178,-.24,.054,wood],[d*.318,.461,-.296,.058,0x8c5631],
      [x+.094*d,h-.084,-.239,.069,tooth],[x,h,-.202,.048,cream],
      [x+.033*d,h+.096,-.143,.021,tooth],[x+.104*d,h+.089,-.088,.002,cream]],9);
    m.group(x,h-.006,-.163,0,()=>gem(m,0,0,0,.041,j%2?gold:red));
  }
  for(let j=0;j<4;j++){
    const t=j*.078;
    const x=d*(.569-.066*j);
    m.curve([[.072*d,.051,-.104,.063,ink],[.324*d,.117+t,-.133,.057,0x834c36],
      [x,.325+t,-.101,.049,tooth],[x-.026*d,.467+1.33*t,-.066,.028,cream],
      [x-.123*d,.404+1.33*t,.021,.003,pearl]],8);
    m.curve([[x,.308+t,-.101,.024,wood],[x,.242+t,-.019,.017,cream],
      [x-.107*d,.211+t,.049,.001,tooth]],6);
  }
}
export function invocation(m,p,s){
  if(s.oil){
    if(p.spent)return;
    surface(m,finish.wet,()=>{
      for(const d of sides){
        // Two independent puddles draw up into hooked claws as it lunges.
        const a=d*(.069*p.beat+.12*p.prep);
        const x=d*.416,y=-.157+a;
        m.ellipsoid(d*.279,-.493-.037*p.beat+.064*p.prep,-.043,.301,.021,.227,ink,14,5);
        m.curve([[.236*d,-.485,-.109,.021,p.k],[.398*d,-.43,-.104,.062,p.k],
          [d*.578,-.298+a,.013,.037,p.c],[d*.504,y,.112,.062,p.c],
          [x,y-.006,.19,.047,p.k]],8);
        for(let j=-1;j<=1;j++){
          const z=.337+.231*p.drive-.03*j*j;
          m.sweep([[x,y,.182,.033,p.k],[x+.061*j,y+.061,.272,.026,p.c],
            [x+.074*j,y+.041,z,.013,0x474068],[x+.081*j,y-.012,z+.034,.002,0xb57bb8]],6);
        }
      }
    });
  }else if(s.bone){
    if(!p.arm)for(const d of sides)m.group(0,0,0,d*.117*p.prep,()=>
      sculpture(m,'jenglot/ribs/'+d,q=>mantis(q,d)),1,.088*p.beat,-.19*d*p.drive);
  }else if(!p.arm){
    for(const d of sides)smokeCurls(m,p,d);
    if(!p.spent)gem(m,0,-.011,.156,.091,gold);
  }
}
export function squall(m,p){
  for(const d of sides){
    if(!p.arm){
      // Two spiral bands stream towards the eye. Viewed from the
      // overhead play camera they merge into a single rotating storm.
      const path=[];
      for(let i=0;i<=22;i++){
        const t=i/22,a=2.873*t+.32*p.t;
        const r=.193+.461*t*t;
        const x=d*r*Math.sin(a),z=d*r*Math.cos(a)-.034;
        const y=.422-.264*t*t+.064*Math.sin(p.t*3.121+d)-.056*p.drive;
        const radius=.004+(.063+.022*Math.cos(i*2.071))*(1-t**3);
        path.push([x,y,z,radius,i%5<3?p.k:p.c]);
      }
      // Fade the near side up over the brow as the band rotates.
      for(const pt of path)pt[1]+=.336*Math.max(0,pt[2]+.06);
      m.sweep(path,8);
      for(let j=2;j<21;j+=3){
        const [x,y,z,r]=path[j];
        m.ellipsoid(x,y,z,r*1.432,r*1.324,r*1.369,p.k,9,6);
        m.curve([[x,y,z,.027,p.k],[x+d*r*.521,y+r*.633,z+.039,.025,p.c],
          [x+d*r*1.338,y-.007,z+.061,.016,p.k],
          [x+d*r*.673,y-r*.519,z+.059,.006,ice]],6);
      }
    }
    if(p.maim)continue;
    const zap=.08*p.beat*d;
    const col=p.drive>.59?cream:gleam;
    m.sweep([[.408*d,.138,-.057,.031,col],[.537*d,.076+zap,0,.026,gold],
      [.472*d,-.086+zap,.067,.022,gleam],[.656*d,-.066+zap,.163,.016,col],
      [.547*d,-.342+zap,.209,.004,gold]],5);
    for(let i=0;i<4;i++){
      const u=(i*.25+p.t*.83+d*.069)%1;
      const x=d*(.461-.065*u+.061*(i%3));
      const y=.086-.513*u,z=.013+.041*i;
      m.sweep([[x,y+.06,z,.001,ice],[x-.028*d,y-.03,z,.021,ice],
        [x-.032*d,y-.054,z,.005,pearl]],6);
    }
  }
}

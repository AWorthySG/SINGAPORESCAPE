import {surface,finish} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {vaneTip} from '../creatures/vanes.js';
import {streamer} from '../creatures/vapours.js';
import {contour} from '../creatures/contour.js';
import {ear} from '../creatures/fiends.js';
import {crag} from '../creatures/masonry.js';
import {shade,cream,gold,slate,sides} from './forms.js';

const tau=Math.PI*2;
export function veil(m,p,s,chip){
  const {c,k}=p;
  const curling=s.shroud&&!p.form?.lair;
  const n=curling?8:s.shroud?11:s.hungry?7:9;
  const rim=s.shroud?0xffd5ec:s.hungry?0xd5f691:0x9acfff;
  const taper=s.hungry?.133:s.sailor?.172:.326;
  const height=s.shroud?(p.form?.lair?.562:.427):s.hungry?.273:s.sailor&&!p.form?.lair?.378:.323;
  // Cloth hung from the brow drifts laterally as the body rushes
  // forward. Rolls around the hem are continuations of those folds.
  const form=(t,u)=>{
    const a=t*tau;
    const wave=Math.sin(n*a+.44*Math.cos(p.t*3-u));
    const w=Math.cos(a*3+p.t*2.117);
    const r=curling?.201+.157*u**3:s.shroud?.201+.168*u*u:s.hungry?.193+.123*u-.156*u**4:.239+.062*u;
    const width=r+(.052*u*u+.009*u)*wave-(s.sailor?.047*Math.sin(u*Math.PI):0);
    const h=taper-(taper+height)*u+.028*u*u*(wave+w);
    const drift=(s.sailor?.082:s.shroud?.027:.058)*u*u;
    return [width*Math.sin(a)+.043*w*u,h,
      width*(s.sailor?.873:.811)*Math.cos(a)-drift-.119*u*u*p.drive];
  };
  surface(m,finish.cloth,()=>{
    if(s.shroud)m.lathe([[.183,.197,.173,k],[.314,.221,.176,c],
      [.399,.179,.162,c],[.446,.111,.121,c],[.47,0,0,c]],18,true,true);
    sheet(m,form,n*(m.coarse?2:5),m.coarse?4:9,(a,u)=>u>.94?rim:shade(c,.943+.08*Math.cos(n*tau*a+.7)),true);
    if(!m.coarse)piping(m,u=>form(u,1),n*4,.007,rim);
    const shape=(a,t)=>form(a,1).map((x,i)=>i===1?x+.079*t:x*(1-t));
    sheet(m,shape,n*3,1,shade(c,.631));
  });
  for(let i=0;i<n;i++){
    if(chip&&i>=n*.58&&i<n*.92)continue;
    const a=(i+.25)*tau/n,d=Math.sin(a),z=Math.cos(a);
    const [x,h,v]=form((i+.25)/n,.841);
    if(curling){
      // Turn the drape back under itself into a scalloped, rolled hem.
      m.group(x,h,v,a,()=>{
        const pts=[];
        for(let j=0;j<=14;j++){
          const u=j/14,q=1.95*Math.PI*u+.243,r=.127*(1-.741*u);
          pts.push([-.043+r*Math.sin(q),-.064+r*Math.cos(q),
            .101*u-.029*(1-u),.091-.051*u,j>9?0xb6a7d2:c]);
        }
        m.curve(pts,8);
      },1.061,0,.35*Math.sin(i+p.t*2));
      continue;
    }
    const length=(s.sailor?.273:s.hungry?.176:.128)+.072*Math.sin(i*2.481);
    const lean=d*.083+.027*Math.sin(i*2.39);
    streamer(m,p,[[x,h+.061,v,.078],[x+.035*d,h-.043,v+.021*z,.089],
      [x+lean,h-.084,v-length*.286,.061],
      [x+lean*1.36,h-.031,v-length*.693,.036],
      [x+lean*1.61,h+.079,v-length,.003]],i%2?c:shade(c,.916),rim,i,[d,.366,z]);
  }
  if(s.shroud)for(const d of sides)m.curve([
    [0,.406,.093,.017,k],[.146*d,.336,.144,.023,0xf4c3e5],
    [.194*d,.173,.121,.032,0xceb1d6],[.193*d,.038,.13,.028,0xb3a5d9],
    [.221*d,-.157,.143,.022,0xeeacd6],[.278*d,-.331,.166,.007,0xeebdef]],8);
}

export function faceShape(m,p,s){
  const {c,k}=p;
  const w=s.shroud?.217:s.earth?.243:s.toy?.25:s.demon?.273:s.shade?.298:.271;
  const h=s.shroud?.191:s.toy?.251:s.hungry?.244:.254;
  m.lathe([[-.018,0,0,c,.013],[.042,w*.72,h*.714,c,.023],
    [.11,w*.932,h*.904,c,.018],[.173,w,h,c],
    [.263,w*.957,h*.947,c,-.006],[.353,w*.724,h*.732,c,-.013],
    [.401,w*.481,h*.466,c,-.032],[.428,0,0,c,-.049]],18,true,true);
  if(s.toy)for(const d of sides){
    m.group(.204*d,.211,0,.387*d,()=>ear(m,d,.238,c,0xd5924e,-.142),.934);
    m.curve([[.013*d,.231,.229,.017,k],[.077*d,.261,.211,.031,k],[.161*d,.286,.163,.024,k],[.22*d,.321,.079,.002,k]],7);
  }
  if(s.earth)for(const d of sides)for(let j=0;j<4;j++){
    const x=.121*d,y=.198-.047*j;
    vaneTip(m,[x,y,.127],[.167*d,y-.059,.199],
      [d*(.246-.014*j),y-.16,.119],[.043*d,.019,.009],j%2?0x883727:0x682825,0x491c23);
  }
  if(s.demon||s.shade)for(const d of sides){
    m.group(d*.218,.23,-.031,d*.491,()=>ear(m,d,.171,c,k,-.622),.818);
    if(s.demon)m.curve([[.026*d,.241,.24,.011,k],[.104*d,.277,.19,.032,0x862634],[.221*d,.321,.04,.003,c]],8);
  }
}

export function impTorso(m,p,s){
  const {c}=p;
  const stock=s.earth||s.demon;
  const hip=s.shade?.257:stock?.244:.266;
  m.lathe([[-.331,0,0,c],[-.269,hip,.186,c],[-.166,.289,.232,c],
    [-.08,stock?.273:.299,.247,c,.013],[.042,stock?.304:.241,.203,c],
    [.131,.192,.127,c],[.164,0,0,c]],15,true,true);
  if(s.demon||s.shade){
    // Grade the belly from chin to hip. A radial underside on the end
    // of a forward-facing contour leaves a dark notch at its centre.
    const light=s.shade?0xef90db:0xffad79,turn=s.shade?0xd16cbd:0xe87b53;
    m.lathe([[-.239,0,0,shade(turn,.76),.154],[-.221,.091,.084,turn,.161],
      [-.184,.151,.119,turn,.157],[-.132,.186,.141,light,.151],
      [-.071,.193,.151,light,.151],[-.017,.184,.151,light,.144],
      [.038,.147,.117,turn,.141],[.064,.076,.058,turn,.137],
      [.073,0,0,turn,.134]],18,true,true);
  }
}

export function impFoot(m,p,s,d,y,z){
  const c=p.c,x=d*(s.earth?.207:s.demon?.191:.16);
  const n=s.shade?2:3;
  m.curve([[x*.61,.251,0,.069,c],[x*.948,.164,.067,.12,c],[x,y,z,.078,c]],9);
  m.group(x,y,z,.166*d,()=>{
    contour(m,[[-.157,0,.031,.031],[-.084,.084,-.052,.116],[.041,.112,-.076,.081],
      [.117,.106,-.071,.031],[.18,0,-.031,-.031]],c,{n:11,belly:shade(c,.72)});
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*(s.shade?.088:.073);
      if(s.shade){
        m.ellipsoid(u,-.013,.114,.064,.062,.073,c,14,9);
        continue;
      }
      m.curve([[u*.742,.024,.029,.049,c],[u,-.017,.108,.052,c],
        [u*1.079,-.04,.163,.031,s.demon?0xffb053:c],
          [u*1.141,-.046,.214,.002,s.earth||s.demon?cream:c]],8);
    }
  });
}
export function ram(m,p,chip){
  const {c,k}=p;
  for(let j=1;j<9;j++){
    if(chip&&j>4)continue;
    const a=j*tau/9;
    m.group(0,0,0,a,()=>{
      crag(m,0,.112,.193,.146,.189,.121,j%2?0x77513a:k,a);
      crag(m,0,.247,.18,.146,.146,.157,0x675553,a);
      for(let i=-1;i<=1;i++)vaneTip(m,[.059*i,.302,.203],[.113*i,.358,.273],
        [.167*i,.301+i*.052,.341],[.036,.017,.006],j%2?0x92a624:0x61942a,0x374529);
    });
  }
  for(const d of sides){
    m.curve([[d*.161,.289,.04,.067,0xa56a37],[.236*d,.361,.127,.079,gold],
      [.34*d,.332,.129,.083,0xffc164],[.361*d,.237,.149,.069,0x9e5228],
      [.306*d,.177,.216,.048,gold],[.264*d,.214,.241,.029,cream],[.28*d,.26,.238,.003,cream]],10);
    for(let i=0;i<4;i++)vaneTip(m,[d*.112,.311,-.041],[d*(.152+i*.039),.424,-.052],
      [d*(.212+.041*i),.433-.037*i,-.053*i],[.049,.019,.008],i%2?0x9abb2a:0x7a9b37,0x45651f);
  }
}

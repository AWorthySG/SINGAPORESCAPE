import {bead,rigid} from '../../preview-3d/models/figure.js';
import {vaneTip} from '../creatures/vanes.js';
import {cheek,dark,pearl,gold,sides,shade,lock} from '../creatures/shapes.js';
import {marking,rosette} from '../creatures/contour.js';

export function raptorCrown(m,p,f,skull,tint,tip){
  const key=p.form?.stock||p.key;
  const garuda=key==='garuda_fledgling',fire=key==='zenith_firebird';
  const gull=key==='saltglass_tern',gale=key==='galecrest_tern';
  const kite=key==='copper_kite',eagle=key==='white_bellied_sea_eagle';
  const sun=key.includes('sunbird');
  const red=key==='crimson_sunbird';
  for(const d of sides){
    if(gale||gull){
      marking(m,skull,[[.112,d*.393,.005],[.068,d*.635,.021],[.026,d*.927,.036],
        [-.019,d*1.114,.026],[-.068,d*1.472,.006]],gale?0xe3e1ff:0x173d62);
      if(gull){
        rosette(m,skull,.072,d*1.44,.049,.416,0x233a4e);
        lock(m,.083*d,.078,-.023,.026*d,.014,-.181,.047,0x305169,0x1b2549);
      }else{
        for(let i=0;i<4;i++){
          const z=-.266-i*.046,x=.034+.023*i;
          const h=(.361-.063*i)*(f.profile?.749:1);
          vaneTip(m,[d*x*.53,.084-.014*i,.038],[d*x,h*.781,-.143],
            [d*x*1.53,h,z],[.038*d,.028,.012],i%2?pearl:0xadacec,0x694f98);
        }
      }
    }else if(sun){
      const mask=red?0x9e1927:0x5f151f;
      rosette(m,skull,.064,d*1.453,.043,.421,mask);
      if(!red||f.profile){
        const n=red?f.profile+1:4;
        for(let i=0;i<n;i++){
          const z=-.181-.024*i;
          const x=.056*d;
          vaneTip(m,[x,.057,-.031],[x*1.091,.137-.011*i,-.102],
            [d*(.08+.033*i),.183-.034*i,z],[.023*d,.029,.005],
            red?tint:gold,mask);
        }
      }
    }else if(kite){
      for(let i=0;i<3;i++)vaneTip(m,[.025*d,.067-i*.023,.063],
        [d*(.115+.02*i),.131-.019*i,-.011],[d*(.213-.013*i),.064+.104*i,-.221],
        [.035,.017*d,.014],i%2?tip:tint,0xc4693d);
    }else if(eagle||garuda||fire){
      const base=garuda?0xdd7c21:eagle?0xc9d7de:0xf4a71f;
      const count=(garuda?6:eagle?4:5)+(f.extra?2:0);
      for(let j=0;j<count;j++){
        const u=j/(count-1),x=d*(.037+.063*u);
        const height=(fire?.352:garuda?.222:eagle&&f.extra?.127:.079)-.114*u;
        const back=(garuda?.274:fire?.342:.225)*f.mane;
        lock(m,x,.096-.117*u,-.008,d*(.047+.042*u),height-.103*u,
          -back+.035*u,.048,j%2?base:tint,eagle?pearl:tip);
      }
      m.curve([[.023*d,.046,.117,.013,base],[.067*d,.058,.087,.023,pearl],
        [.129*d,.088,.019,.017,pearl],[.151*d,.091,-.077,.001,base]],7);
      if(garuda||eagle)cheek(m,.105*d,-.029,.059,.021);
    }else{
      // The petrel's pale eye stripe follows the cheek and turns out
      // behind the temple into a dark wind-swept plume.
      marking(m,skull,[[.119,1.112*d,.007],[.057,d*1.683,.029],[-.039,d*1.859,.031],
        [-.102,d*1.78,.002]],pearl);
      lock(m,.084*d,.044,-.024,.029*d,.096,-.214,.049,tint,tip);
    }
  }
  if(fire||garuda){
    const n=fire?5:3;
    for(let i=-n;i<=n;i++){
      const x=i/n;
      const h=(fire?.441:.279)-.114*x*x;
      vaneTip(m,[x*.073,.068,-.066],[x*.108,h*.831,-.119],
        [x*(fire?.302:.182),h,-.317],[.049,.006*x,.002],i%2?tip:gold,0xe66a28);
    }
  }
}

function catchFish(m){
  const ice=0xb6f5ff,blue=0x318dcf;
  m.curve([[-.236,.003,0,.013,ice],[-.155,.018,.008,.067,blue],
    [-.036,.006,.003,.067,blue],[.088,0,0,.033,ice],[.159,.019,0,.013,blue]],9);
  m.ellipsoid(-.061,-.022,.02,.124,.04,.037,pearl,10,5);
  for(const d of sides){
    bead(m,-.158,.026,.059*d,.016,dark);
    vaneTip(m,[.117,.009,0],[.211,.054*d,0],[.272,.127*d,.004],[.047,.024,0],blue,ice);
  }
}

export function claws(m,p,f,h,k){
  const eagle=p.key==='white_bellied_sea_eagle';
  const hunting=eagle&&(f.profile===0||f.profile===4);
  const lift=h-.244-(hunting?0:.106*p.hit);
  const z=hunting?.126+.112*p.hit:-.111+.279*p.hit;
  const leg=0xffb737;
  for(const d of sides){
    const x=.078*d;
    m.curve([[x,h-.036,0,.066,k],[x,h-.134,-.061,.054,k],
      [x,lift+.053,z-.057,.025,leg],[x,lift,z,.024,leg]],8);
    for(let j=-1;j<=1;j++){
      const xx=x+.042*j;
      m.curve([[x,lift,z,.019,leg],[xx,lift-.014,z+.058,.016,leg],
        [xx,lift-.045,z+.086,.011,dark],[xx,lift-.086,z+.064,.002,dark]],6);
    }
    m.curve([[x,lift,z,.019,leg],[x,lift-.036,z-.072,.015,leg],
      [x,lift-.077,z-.054,.003,dark]],6);
  }
  if(hunting)m.group(0,lift-.067,z+.004,0,()=>rigid(m,'sea-eagle/prey',catchFish,m.coarse),1.059,-.18,.071);
  if(p.key==='garuda_fledgling')for(const d of sides)for(let j=0;j<5;j++){
    const c=j%2?gold:pearl;
    lock(m,d*(.031+.026*j),h+.054-j*.014,.213-j*.009,
      d*(.022+.011*j),-.193-.014*j,-.048,.044,c,shade(c,.803));
  }
}

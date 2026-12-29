import {contour,marking,plate} from './contour.js';
import {shade,pearl,dark,sides,iris,gold} from './shapes.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {vane,vaneTip} from './vanes.js';
import {ruff} from './detail.js';
import {surface,finish} from '../../preview-3d/surfaces.js';

// A high scapula in the bovids, an arched loin on the tapir, a low
// mobile shoulder beneath the pangolin's plate rows.
export function barrel(m,p,s,chip=false){
  const {c,k}=p;
  const {tapir,bull,ant,rhino,ore,elephant,serow}=s;
  const w=serow?.232:ore?.377:elephant?.318:tapir?.341:ant?.288:.333;
  const h=serow?.193:ant?.207:ore?.204:.263;
  const crest=bull?.108:rhino?.073:serow?.069:.029;
  const tail=tapir?.318:h*.92;
  const saddle=tapir?pearl:c;
  const skin=contour(m,[[-.597,0,-.043,-.043],[-.535,w*.51,-.137,tail*.576,.075,c],
    [-.413,w*.862,-.173,tail*.943,-.036,saddle],[-.311,w*.981,-h*.831,tail,.098,saddle],
    [-.197,w,-h*.896,h*1.031,.093,saddle],[-.077,w*.943,-h*.946,h*.973,.088,saddle],
    [.029,w*.986,-h,h+crest*.731,.157,c],[.123,w,-h*.892,h+crest,.121,c],
    [.23,w*.877,-h*.733,h*.87+crest,.058,c],[.303,w*.647,-h*.431,h*.871,.062,c],
    [.408,0,.061,.061]],c,{n:20,back:shade(c,1.111),belly:shade(c,.731),bib:-.796});
  if(ant){
    for(const d of sides)for(let j=0;j<6;j++)for(let a=1;a<=4;a++){
      if(chip&&d>0&&j>2)continue;
      const z=-.386+j*.114-(a%2)*.041;
      const col=a%2?0xde4024:0xb91d34;
      plate(m,skin,z,a*.443*d,.131,.353,col,.059);
    }
  }else for(const d of sides){
    if(elephant||rhino)for(let j=0;j<5;j++){
      const z=.233-j*.058;
      const a=(.029+j*.021);
      marking(m,skin,[[z,d*.473,.002],[z-.053,d*.981,.006],
        [z-a,d*1.441,.008],[z-.034,d*1.934,.002]],shade(c,.673));
    }
    if(bull||serow)for(let j=0;j<4;j++){
      const [x,y,z]=skin(.181-.109*j,.812*d);
      ruff(m,x,y,z,d*1.289,.319,.088,serow?.213:.163,c,serow?pearl:shade(c,1.114),6);
    }
  }
  return skin;
}

// Sweep from the hoof or nail bed up to the withers. Two flexion points
// change the silhouette of the shank while the toes stay on the ground.
export function weightLeg(m,p,s,d,front,x,y,z,hip){
  const {c}=p;
  const round=s.elephant||s.rhino;
  const r=s.serow?.069:s.elephant?.107:s.tapir?.093:.101;
  const root=front?.176:-.326;
  const heel=front?.011:round?-.054:-.081;
  const base=shade(c,.727),rise=hip-y;
  const at=(u,w,delta,ink,b=1,v=w)=>[y+u*rise,w*r,r*v,ink,z+(root-z)*u+delta,0,x*b];
  m.lathe([at(-.021,.639,.003,base),at(.077,.898,0,c),
    at(.292,round?.893:.677,heel,c,1.014),at(.393,round?.941:.816,heel*.803,base,1.052),
    at(.476,round?.973:.919,heel*.584,c,1.059),
    at(.587,1.106,front?-.036:.009,c,1.066,1.213),
    at(.684,1.181,front?-.029:.037,shade(c,1.124),1.071,1.357),
    at(.853,1.357,front?-.011:.024,c,.963,1.537),
    at(1.109,1.134,.002,c,.873,1.34),at(1.317,.007,0,c,.716)],12,true,true);
  m.group(x,y,z,.114*d,()=>{
    const foot=round?base:dark;
    m.lathe([[-.079,.041,.048,foot,.017],[-.076,r*1.047,r*1.173,foot,.022],
      [-.059,r*1.137,r*1.28,foot,.02],[-.017,r*1.114,r*1.201,foot,.011],
      [.039,r*.937,r*.89,round?c:shade(foot,1.196)],[.066,.013,.013,c]],11,true);
    const n=round?3:2;
    for(let i=0;i<n;i++){
      const u=i-(n-1)*.5,tint=s.elephant?0xd79474:s.serow?0x733947:s.tapir?0x9f7578:0x765152;
      m.group(u*r*.691,-.047,r*(.943-.191*u*u),u*.331,()=>{
        m.lathe([[-.029,.028,.024,dark],[-.028,.041,.061,tint,.006],
          [.002,.042,.053,tint],[.035,.031,.032,tint,-.008],[.043,0,0,tint,-.013]],8,true);
      });
    }
  });
}

export function brow(m,p,s){
  const {c,k}=p;
  const {ant,ore,rhino,tapir,bull}=s;
  const w=ant?.194:bull?.289:rhino?.261:tapir?.238:.252;
  const r=ant?.173:bull?.238:tapir?.259:.224;
  const skin=contour(m,[[-.273,0,.04,.04],[-.181,w*.732,-.111,r*.73],
    [-.083,w*.978,-.184,r],[.034,w,-.211,r*.901,.037],
    [.129,w*.961,-.189,r*.599,-.038],[.191,w*.683,-.161,r*.367,-.154],
    [.228,w*.459,-.136,r*.214],[.253,0,-.052,-.052]],c,{n:20,belly:shade(c,.719),bib:-.683});
  if(!ore&&!ant)for(const d of sides){
    m.group(d*w*.862,.153,-.087,.714*d,()=>{
      pinna(m,d,tapir?.063:.069,tapir?.105:.083,tapir?pearl:c,tapir?dark:0xb5684a,.43);
    },1,-.23,-d*(tapir?.368:.994));
    if(bull)ruff(m,d*.207,-.027,.077,d*1.091,.612,.095,.144,c,shade(c,1.269),7);
    if(rhino)for(let i=0;i<3;i++){
      plate(m,skin,-.109+i*.093,d*.476,.092,.391,i%2?k:0x68272c,.032);
    }
  }
}

export function elephantHead(m,p){
  const {c,beat,drive}=p;
  const skin=contour(m,[[-.254,0,.041,.041],[-.177,.186,-.116,.194],
    [-.073,.271,-.177,.246],[.041,.296,-.214,.23,-.054],[.149,.237,-.189,.168,-.097],
    [.206,.17,-.149,.107],[.257,.102,-.122,.004],[.272,0,-.047,-.047]],c,
    {n:22,belly:shade(c,.812),bib:-.67,back:shade(c,1.174)});
  for(const d of sides){
    const [u,v,w]=skin(.189,d*1.201);
    for(let i=0;i<3;i++){
      marking(m,skin,[[.151+i*.019,d*1.483,.003],[.172+i*.016,d*1.711,.007],
        [.149+i*.029,d*1.962,.001]],shade(c,.813));
    }
    m.group(u,v,w,.57*d,()=>{
      m.ellipsoid(0,0,0,.067,.057,.026,shade(c,.568),10,5);
      iris(m,0,.002,.016,.05,0xec9134,pearl,.819);
      m.curve([[-.07*d,.002,.043,.012,shade(c,.614)],[-.003,.038,.037,.022,shade(c,.738)],
        [.086*d,.082,-.012,.003,c]],7);
    });
    m.group(.199*d,0,-.057,d*(.063+.294*beat-.684*drive),()=>{
      const edge=[[.029,.172,.001],[.167,.254,-.021],[.292,.228,-.066],
        [.363,.125,-.039],[.339,-.007,-.004],[.271,-.129,-.082],
        [.217,-.156,-.104],[.139,-.24,-.068],[.087,-.203,-.041],[.011,-.123,-.012]];
      const at=vane(m,edge.map(([x,y,z],i)=>[[.018*d,y*.689,.039],[x*d,y,z+.034*Math.sin(i*1.969+p.t*3)]]),
        0x985e54,c,{camber:.049,band:.183,vein:0xb97a66});
      m.curve(edge.map(([x,y,z],i)=>[x*d,y,z+.034*Math.sin(i*1.969+p.t*3),.024-.001*i,c]),7);
      if(!m.coarse)for(let i=1;i<6;i++)m.sweep([[...at(.416,.006,.006),.009,c],
        [...at(i/9,.36,.009),.007,0xc28a80],[...at(i/7,.812,.005),.001,0xbe8076]],5,true);
    });
    m.curve([[d*.094,-.117,.128,.056,c],[d*.137,-.149,.226,.052,0xffc789],
      [d*.214,-.169,.324,.041,pearl],[d*.271,-.126,.411,.028,pearl],[d*.288,-.049,.447,.001,0xfffbed]],9);
  }
  for(let i=0;i<4;i++){
    const a=.027+.03*i;
    marking(m,skin,[[a,-.632,.001],[a-.024,-.317,.006],[a-.013,0,.003],
      [a-.024,.317,.006],[a,.632,.001]],shade(c,.691));
  }
  // A raised, open trunk with folds around the bend. The two nostrils
  // share the end frame as the tip uncurls in the striking pose.
  const x=-.099+.037*beat-.041*drive;
  const y=.312+.093*drive,z=.492+.191*drive;
  const trunk=[[0,-.024,.16,.121,c],[0,-.096,.257,.104,c],
    [.023,-.156+.048*drive,z*.694,.091,c],[x,-.142+.081*drive,z*.921,.082,c],
    [x-.051,-.018+.161*drive,z*1.096,.069,c],[x-.105,y*.649,z*1.124,.068,shade(c,1.136)],
    [x-.053,y*.877,z*1.107,.061,c],[x-.014,y,z*1.064,.062,shade(c,1.059)]];
  m.curve(trunk,14);
  m.group(x-.014,y,z*1.064,.084,()=>{
    m.ellipsoid(0,0,0,.066,.022,.061,shade(c,1.177),12,6);
    for(const d of sides)m.ellipsoid(.026*d,.018,.004,.017,.009,.034,dark,8,5);
  },1,.272,-.426);
  if(!m.coarse)for(let i=1;i<7;i++){
    const [u,v,w,r]=trunk[i];
    const [,a,b]=trunk[i-1],[,e,f]=trunk[i+1];
    m.group(u,v,w,0,()=>{
      for(const d of sides)m.curve([[d*r*.894,0,-.33*r,.002,c],
        [d*r*.968,0,.289*r,.004,shade(c,.784)],[d*r*.641,0,.804*r,.006,shade(c,.702)],
        [0,0,r*1.046,.005,shade(c,.656)]],5);
    },1,Math.atan2(f-b,e-a));
  }
  m.ellipsoid(0,-.178,.147,.116,.082,.083,0x492438,12,7);
  m.ellipsoid(0,-.222,.19,.069,.037,.072,0xe87969,11,6);
}

export function serowHead(m,p){
  const {k,c}=p;
  const skin=contour(m,[[-.193,0,.024,.024],[-.126,.168,-.124,.186],
    [-.027,.199,-.176,.194,.062],[.067,.184,-.163,.153],
    [.164,.143,-.181,.069,-.23],[.213,.119,-.181,-.029,.033,k],
    [.299,.079,-.15,-.068,0,k],[.327,0,-.109,-.109]],c,{n:18,belly:k,bib:-.364});
  for(const d of sides){
    const [x,y,z]=skin(.149,d*1.14);
    m.group(x,y,z,d*.739,()=>{
      iris(m,0,0,.009,.037,0xff9029,pearl,.772);
      m.curve([[-.043*d,.011,.004,.004,dark],[0,.035,.016,.014,dark],[.079*d,.093,-.044,.001,k]],7);
    });
    m.group(.166*d,.119,-.058,.677*d,()=>pinna(m,d,.067,.124,c,0xe89881,.91),1,-.443,-d*.977);
    surface(m,finish.horn,()=>{
      m.curve([[.102*d,.108,-.021,.072,dark],[.114*d,.21,-.068,.062,0x402731],
        [.158*d,.393,-.162,.043,dark],[.214*d,.493,-.301,.001,pearl]],10);
      for(let j=0;j<3;j++)m.group(d*(.106+j*.004),.156+j*.024,-.041-j*.016,0,()=>{
        m.frustum(0,0,0,.074-.005*j,.073-.005*j,.018,j===1?gold:0x965524,10);
      },1,-.553);
    });
    ruff(m,.144*d,-.039,.039,d*.734,d*.34,.116,.187,k,pearl,7);
    for(let j=0;j<4;j++){
      const x=.043*d*(j+.21),z=.106-.023*j;
      const q=.189-.029*j,h=q+.089-.061*j;
      m.curve([[x*.326,q-.047,-.034,.021,c],[x,q,.036,.04,0xc4bec9],
        [x+.046*d,h,z,.041,0xf7f5ff],[x+.122*d,h+.026-.042*j,z-.044,.033,0xf2eaf2],
        [x+.179*d,h+.052-.076*j,z-.136,.002,0xeae3f4]],7);
    }
    m.ellipsoid(.051*d,-.093,.293,.021,.014,.026,dark,8,5);
    m.curve([[d*.034,-.131,.103,.041,k],[d*.039,-.212,.173,.038,0xf5f3fa],
      [d*.018,-.294,.162,.023,k],[d*.068,-.307,.137,.001,0x9e8aa3]],7);
    for(let j=0;j<3;j++)vaneTip(m,[d*.082,.059,-.061],[d*(.189+.022*j),.061-.081*j,-.117],
      [d*(.291+.013*j),-.071-.076*j,-.227],[.04,.076,.011],j%2?c:k,shade(c,.677));
  }
  m.curve([[-.069,-.132,.296,.003,dark],[0,-.158,.281,.011,dark],[.079,-.131,.298,.001,dark]],5);
}

import {finish,surface} from '../../preview-3d/surfaces.js';
import {vaneTip} from './vanes.js';
import {contour,marking,plate,rosette} from './contour.js';
import {shade,sides,dark,pearl,iris} from './shapes.js';
import {sculpture} from '../bosses/finish.js';

const profiles={
  lotus:[.231,.084,.149,.116,.038,0xaeca41],
  quartz:[.284,.074,.163,.111,.032,0xa59957],
  orchid:[.252,.053,.134,.124,.039,0xc660ab],
  anode:[.236,.078,.152,.099,.029,0x17c3d6],
  // Length, nose width, flare of cheek, height of crown, eye, iris.
  hydra:[.252,.071,.161,.116,.035,0xf4a125],
  mangrove:[.228,.092,.176,.137,.041,0xe8b72f],
  bronzeback:[.306,.045,.117,.076,.035,0xe7bc4e],
  paradise:[.243,.053,.118,.073,.036,0xe7cc4b],
  kukri:[.219,.066,.126,.089,.024,0xaf792b],
  krait:[.237,.067,.124,.078,.023,0xbd8d4b],
  komodo:[.336,.081,.166,.102,.025,0xbf7f37],
  water:[.347,.047,.127,.086,.028,0xe0c15f],
  agama:[.238,.071,.149,.121,.03,0xffae27],
  cobra:[.222,.084,.147,.119,.038,0xa75824],
  python:[.283,.058,.132,.082,.028,0xd5bb55],
  viper:[.235,.058,.166,.101,.032,0xf5af28],
  whip:[.376,.023,.102,.078,.028,0xc8c846],
  gavial:[.504,.052,.16,.074,.028,0xacc14e],
  jailer:[.343,.111,.171,.093,.029,0xeb892c],
  crocodile:[.453,.093,.169,.074,.027,0xe8c24d],
  monitor:[.293,.066,.147,.112,.033,0xaf683b],
  turtle:[.199,.087,.138,.114,.043,0x328991],
  gecko:[.228,.065,.153,.115,.048,0xc5782a],
  skink:[.285,.049,.128,.089,.03,0xb55927],
  drake:[.319,.085,.169,.141,.037,0xff982c],
  drakePup:[.241,.074,.183,.154,.049,0xd47d21],
  drakeBriar:[.331,.069,.163,.138,.033,0xfac540],
  drakeOak:[.275,.108,.186,.14,.039,0xc54a1f],
  drakeSky:[.303,.052,.138,.124,.044,0x66ccff],
  drakeLance:[.366,.066,.157,.116,.031,0xff9a3e],
  drakeThunder:[.312,.094,.178,.149,.034,0x40bfe7],
  drakeRift:[.271,.058,.147,.139,.043,0xf270e5],
  drakeCoal:[.248,.098,.173,.145,.044,0xec5232],
  drakePearl:[.228,.073,.166,.143,.049,0xdd437b]
};

// Angular supraorbital ridge continuing into the whisker plates.
function temple(m,kind,d,flare,h,c,k,face){
  const dragon=kind.startsWith('drake');
  const reed=kind==='lotus'||kind==='mangrove';
  const wedge=kind==='crocodile'||kind==='jailer'||kind==='gavial';
  const wide=kind==='drakeOak'||kind==='drakeThunder';
  const shadow=shade(c,.53),bone=shade(k,1.16);
  if(dragon||reed||wedge){
    const arch=(wedge?.58:reed?.87:1)*h;
    m.sweep([[.043*d,arch*.414,.153,.003,shadow],
      [flare*.382*d,arch*.753,.117,.021,shadow],
      [flare*.722*d,arch*.964,.067,wedge?.024:.036,c],
      [flare*.864*d,arch*(wide?1.244:1.011),-.016,wedge?.025:.032,k],
      [flare*(dragon?1.302:.879)*d,arch*(dragon?1.45:.723),dragon?-.151:-.086,.001,bone]],7,true);
  }
  if(dragon){
    // A broad overlapping pair on burly drakes, folded narrow fins
    // on flying ones. One strong shape survives in distant views.
    const count=m.coarse?1:wide?3:2;
    for(let j=0;j<count;j++){
      const y=h*(.398-.358*j),z=-.214+.026*j;
      vaneTip(m,[d*flare*.77,y-.017,.066],[d*flare*(wide?1.29:1.16),y,-.063],
        [d*flare*(wide?1.644:1.397),y+.073-j*.059,z],[.009*d,wide?.059:.047,.063],
        j===0?k:shade(c,1.294),shadow,[d*.801,0,.618]);
    }
  }
  if(m.coarse)return;
  if(dragon||wedge||kind==='cobra'||kind==='viper'||kind==='python'){
    for(let i=0;i<2;i++){
      const z=.036-.077*i;
      marking(m,face,[[z+.028,d*.492,.002],[z+.008,d*.842,.014],
        [z-.029,d*1.571,.017],[z-.012,d*2.125,.001]],i?shadow:bone,.011);
    }
  }
}

export function skull(m,kind,c,k,belly){
  const [z,w,flare,h,r,hue]=profiles[kind];
  const croc=kind==='crocodile'||kind==='gavial'||kind==='jailer',turtle=kind==='turtle',whip=kind==='whip';
  const mangrove=kind==='mangrove',cobra=kind==='cobra',spotted=kind==='monitor';
  const brow=croc?.028:mangrove?.047:cobra?.054:.04,eyeZ=croc?.074:mangrove?.112:.097;
  const nose=whip?.041:croc?.003:turtle?.006:0;
  const face=contour(m,[[-.154,0,.011,.011],[-.117,flare*.72,-.054,h*.78],
    [-.048,flare*.986,-.073,h*.973,-.158],[.007,flare,-.067,h,-.189],
    [.068,flare*.877,-.057,h*.885,-.144],[.122,flare*.742,-.051,h*.541,-.239],
    [.14+.383*(z-.183),w*1.132,-.043,h*.307,-.134],
    [z-.043,w,-.039+nose,.038+nose],[z-.012,w*.881,-.041+nose,.032+nose],
    [z,0,-.006+nose,-.006+nose]],c,{n:18,belly,bib:-.587,side:shade(c,.836)});
  for(const d of sides){
    const x=flare*(croc?.684:whip?.626:mangrove?.599:cobra?.636:.691)*d;
    m.group(x,brow,eyeZ,(croc?.68:mangrove?.662:cobra?.702:.898)*d,()=>{
      const socket=shade(c,.495);
      m.ellipsoid(0,0,-.006,r*1.375,r*1.224,r*.69,socket,12,7);
      iris(m,0,.003,.005,r,hue,0xfffde9,turtle||kind==='gecko'?.944:mangrove?.728:cobra?.857:croc?.599:['monitor','water','komodo','bronzeback','paradise','krait','kukri'].includes(kind)?.817:.356);
      m.curve([[-1.52*r*d,r*.38,-.005,.002,k],[-.744*r*d,r*.96,.012,r*.324,c],
        [.041*r*d,r*1.327,.006,r*.507,c],[1.308*r*d,r*1.302,-.009,r*.518,k],
        [2.473*r*d,r*1.05,-.037,.002,k]],7);
      if(!turtle)m.curve([[-1.62*r*d,-r*.042,-.008,.002,dark],
        [-.564*r*d,r*.769,.018,.006,dark],[.624*r*d,r*.96,.013,.006,dark],
        [1.507*r*d,r*.932,-.006,.001,socket]],5);
      if(!m.coarse)m.curve([[-r*d,-r*.307,.008,.002,belly],[.013*d,-.966*r,.009,.005,k],
        [r*1.227*d,-.334*r,.001,.003,k],[r*2.155*d,.113*r,-.011,.001,c]],5);
    },1,-.256,d*.057);
    temple(m,kind,d,flare,h,c,k,face);
    if(mangrove||cobra||spotted||kind==='lotus'){
      rosette(m,face,.089,d*1.829,.041,.257,0xff9169,0xfa685b);
      if(!m.coarse)for(let i=-1;i<=1;i++){
        const h=.084+i*.014;
        marking(m,face,[[h-.005,1.93*d,.001],[h,1.818*d,.003],
          [h+.006,1.709*d,.001]],0xffddaa,.009);
      }
    }
    if(!whip)m.group(.503*w*d,.022+nose,z-.034,.47*d,()=>{
      m.ellipsoid(0,0,0,w*.324,.015,.027,shade(c,1.068),9,5);
      m.ellipsoid(.003*d,.009,.011,w*.144,.006,.011,shade(c,.358),8,4);
    },1,-.239);
    if(!turtle)marking(m,face,[[-.119,1.628*d,.001],[-.067,1.633*d,.016],
      [-.013,1.623*d,.019],[.036,1.502*d,.011],[.077,1.43*d,.002]],shade(c,.6));
    if(m.coarse)continue;
    for(let j=0;j<4;j++)for(let i=0;i<(j<2?3:2);i++){
      const angle=.204+i*.452+(j%2)*.158;
      plate(m,face,-.089+.052*j,d*angle,.034,.22,
        i===1?shade(c,.868):shade(c,1.086),.011);
    }
    for(let j=0;j<(croc?6:2);j++){
      const u=.129+(z-.171)*j/(croc?6:2);
      plate(m,face,u,d*.416,.024,.334,c,.006);
    }
  }
  if(!m.coarse)for(let i=0;i<5;i++)plate(m,face,-.086+i*.052,0,.032,.236,
    i===2?k:c,.008);
}

export function lowerJaw(m,kind,c,belly,open,{broken=false,fork=0,levelTongue=false}={}){
  const [z,w,flare]=profiles[kind];
  const croc=kind==='crocodile'||kind==='gavial'||kind==='jailer',drake=kind.startsWith('drake'),turtle=kind==='turtle';
  const angular=kind==='whip',deep=croc?.057:.079;
  const bite=.029+(turtle?.347:croc?.428:.616)*open;
  const tip=angular?.043:0;
  // A dark palate at the roof and floor prevents a view through the head
  // as both jaws separate. Only the mandible and tongue turn on this hinge.
  m.group(0,-.034,.002,0,()=>{
    m.ellipsoid(0,.003,z*.45,w*1.114,.012,z*.519,dark,10,4);
    m.group(0,0,0,0,()=>{
      contour(m,[[-.072,0,-.011,-.011],[-.029,.741*flare,-deep*.56,.009],
        [.037,.889*flare,-deep,.003,-.077],[.103,.744*flare,-deep*.93,-.002],
        [z-.064,w*1.051,-deep*.812+tip,-.006+tip],[z-.021,w*.827,-deep*.553+tip,-.009+tip],
        [z-.007,0,-.021+tip,-.021+tip]],belly,{n:14,back:dark,bib:-.726});
      if(open>.05)m.ellipsoid(0,-.004,z*.539,w*.808,.01,z*.364,0x973842,9,5);
      if(fork>.004&&!broken){
        const start=z-.043;
        // A monitor smells the air with its tongue even when the lower
        // jaw drops. Let the extending fork level out past the lip.
        const lift=levelTongue?bite*.975:0;
        const flick=(f,y)=>[tip+y+Math.sin(lift)*fork*f,z+Math.cos(lift)*fork*f];
        m.curve([[0,.002,start-.064,.012,0x9a2240],[0,.004,start,.009,0xe74962],
          [0,tip+.002,z+.014,.008,0xf65363],[0,...flick(.68,-.021),.005,0xff5e6a]],6);
        for(const d of sides)m.sweep([[0,...flick(.68,-.021),.006,0xf65363],
          [.019*d,...flick(.874,-.023),.004,0xfa6070],[.032*d,...flick(1,-.013),0,0xff8b8b]],5,true);
      }
    },1,bite);
    const lizard=['water','komodo','agama','monitor','skink','gecko'].includes(kind);
    if(!broken&&!turtle&&!angular&&!lizard)surface(m,finish.horn,()=>{
      for(const d of sides){
        if(croc||drake){
          const n=kind==='gavial'?13:croc?8:4;
          for(let j=0;j<n;j++){
            const t=j/(n-1),h=j%3===1?.046:.025;
            const u=(w*.927+(.718*flare-w*.927)*(1-t)**2)*d,v=.091+(z-.126)*t;
            m.sweep([[u,.012,v,.013,pearl],[u,-h*.55,v-.003,.009,pearl],
              [u*.963,-h,v-.011,.001,0xfffcdd]],6,true);
          }
        }else{
          const u=d*w*.837,v=z-.038;
          const small=['python','quartz','krait','bronzeback','lotus','kukri','paradise','orchid'].includes(kind);
          const length=(small?.031:.067)+.033*open;
          m.curve([[u,.012,v,.014,pearl],[u,.003-length*.342,v+.008,.012,pearl],
            [u*.95,-length*.792,v+.002,.006,0xfffce3],[u*.883,-length,v-.013,0,0xfffcdd]],7);
        }
      }
    });
  });
}

export function scaledHead(m,kind,c,k,belly,open,options){
  sculpture(m,['skull',kind,c,k,belly].join('/'),q=>skull(q,kind,c,k,belly));
  lowerJaw(m,kind,c,belly,open,options);
}

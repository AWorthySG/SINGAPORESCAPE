import {sides,shade,cheek,smile,pearl,dark,gold,iris} from '../creatures/shapes.js';
import {mantle,robe} from '../creatures/drapery.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {bead,badge} from '../../preview-3d/models/figure.js';
import {undyed} from '../paint/palette.js';
import {leaf,blossom} from '../field/details.js';

const ink=0x1f1237,blue=0x2989df,ice=0x94f6ff,grass=0x598939;

// Swells travel from the source to the tip. Keep the root stationary,
// including during a lunge. Short and long curls have different lags.
export function vapour(m,p,path,phase=0,weight=1){
  const last=path.length-1;
  m.curve(path.map(([x,y,z,r,c],i)=>{
    const f=i/last,k=f*f*weight,t=p.t*4.238-f*4.86+phase;
    return [x+.062*k*Math.sin(t),y+.049*k*Math.cos(t*.918),
      z+k*(.046*Math.cos(t-1.39)-.186*p.hit),r,c];
  }),m.coarse?7:10);
}

// Follow a current with a fine streak on its convex face. Use the same
// delayed motion on the streak so that it never detaches at full stride.
function tongue(m,p,path,phase){
  vapour(m,p,path,phase,.612);
  if(m.coarse)return;
  vapour(m,p,path.map(([x,y,z,r],i)=>[x+r*.49,y+r*.31,z+r*.756,.123*r,i<2?ice:pearl]),phase,.612);
}

function wisp(m,p){
  const {rank=0,habitat,reach=1}=p.form||{};
  const veil=habitat?0x698eee:blue,c=0x40c9ef;
  const curve=habitat?1:-1;
  // The base narrows into a single rising current. Secondary tongues
  // peel away at different heights on the two banks.
  const span=[.425,.325,.546,.367,.382,.483][rank];
  const height=[.42,.328,.243,.564,.473,.32][rank];
  const w=rank===1?.237:.269;
  m.lathe([[-.258,0,0,ice,.039],[-.242,.089,.111,ice,.028],[-.199,.165,.174,c,.018],
    [-.118,.226,.231,blue,.003],[-.018,w,.254,c],[.083,.259,.238,c,-.031],
    [.158,.227,.223,c,-.073],[.214,.174,.191,ice,-.106,.005,.029*curve],
    [.253,.146,.137,c,-.127,.013,.096*curve],[.28,.095,.081,c,-.156,.014,.142*curve],
    [.29,0,0,ice,-.186,0,.176*curve]],21,true,true);
  const sx=span*curve;
  tongue(m,p,[[.025,.087,-.101,.146,c],[.063*curve,.178,-.172,.146,c],
    [.51*sx,.237,-.228,.109,c],[.806*sx,height*.675+.036,-.244,.078,c],
    [.772*sx,height*.854+.011,-.271,.061,blue],[.67*sx,height,-.296,.048,c],
    [.748*sx,height+.067,-.329,.039,c],[.949*sx,height+.084,-.364,.04,ice],
    [1.104*sx,height+.064,-.366,.025,ice],[1.196*sx,height+.104,-.358,.016,blue],
    [1.162*sx,height+.157,-.341,0,ice]],.416);
  for(const d of sides){
    const far=d===curve;
    const n=rank===1?1:far&&rank>2?3:2;
    for(let j=0;j<n;j++){
      const u=j/n,v=(far?.047:.098)-u*.291;
      const x=d*(span*(far?1.051:.386)+u*.189);
      const h=(far?.49:rank===5?1.194:.741)*height;
      tongue(m,p,[[d*.146,v,-.038,.088,veil],[d*.197,v+.024,-.104,.074,c],
        [x*.754,v+.047,-.22,.067,blue],[x*.924,v+h*.207,-.297*reach,.051,c],
        [x+.061*d,v+h*.388,-.359*reach,.041,ice],[x+.017*d,v+h*.682,-.427*reach,.028,blue],
        [x-.022*d,v+h*.872,-.472*reach,.019,c],[x+.026*d,v+h,-.506*reach,.011,ice],
        [x+.096*d,v+h-.031,-.529*reach,0,pearl]],j+d*.7);
    }
    if(far||habitat||rank>=4){
      const x=d*(.311+.033*Math.sin(p.t*4+d));
      const y=far?-.083:rank===2?.16:.29;
      vapour(m,p,[[x,y-.083,-.004,0,c],[x+.042*d,y-.037,.005,.026,blue],
        [x+.052*d,y,-.021,.033,c],[x+.018*d,y+.044,-.022,.024,ice],
        [x+.025*d,y+.096,-.047,.012,blue],[x+.091*d,y+.092,-.066,0,ice]],d,.377);
    }
    if(!m.coarse)undyed(m,()=>{
      for(let i=0;i<3;i++){
        const x=d*(.068+.045*i);
        bead(m,x,.109-.012*i,.186-.018*i,.012-.002*i,0xc7f6ff);
      }
    });
    m.curve([[d*.048,-.018,.244,.009,dark],[d*.105,.026,.233,.017,dark],
      [d*.158,-.009,.207,.012,dark]],7);
    cheek(m,.16*d,-.072,.192,.044);
  }
  m.curve([[-.063,-.161,.178,.005,ice],[.013,-.179,.187,.011,ice],
    [.111,-.147,.171,.014,c],[.169,-.119,.169,0,pearl]],6);
  smile(m,0,-.064,.247,.046,.012);
}

function briar(m,p){
  const {rank=0,habitat,fan=1,reach=1}=p.form||{};
  const c=0x6bcbe9,k=0xb0effb,bright=rank===4,side=habitat?-1:1;
  const wind=.066*Math.sin(p.t*3.67);
  const length=rank===1?.328:rank===3?.771:rank===2?(habitat?.395:.746):.61;
  const sapling=rank===2;
  const path=[[0,.076,.062,.141,c],[.041*side,-.024,.051,.13,k],
    [.158*side,-.146,-.007,.154,c],[.047*side,-.229,-.062,.128,blue],
    [side*-.109,-.283,-.112,.143,k],[side*-.266,-.374,-.199,.115,blue],
    [side*-.391,-.323,-.267,.082,c],[side*-.414,-.193,-.303,.036,k],
    [side*-.32,-.166,-.337,0,ice]];
  if(bright)for(let i=3;i<path.length;i++){
    const t=(i-2)/6;
    path[i][0]-=.167*side*t;
    path[i][1]+=(habitat?.339:-.103)*t*t;
    path[i][2]-=.21*t;
  }
  if(sapling){
    // Open up a hooked root in place of the seedling's tight curl.
    for(let i=3;i<path.length;i++){
      const u=(i-2)/6;
      path[i][0]-=side*(habitat?.183:.067)*u;
      path[i][1]+=(habitat?.317:-.136)*u*u;
      path[i][2]-=.112*u;
    }
  }
  vapour(m,p,path,1.4,.45);
  // A continuous vine winds twice around the trunk, with a leaf at
  // each node. Connect it at the hip rather than the head.
  const branch=[];
  for(let i=0;i<=20;i++){
    const f=i*.298,j=Math.floor(f),a=f-j,s=i*.642;
    const [x,y,z,r]=path[j].slice(0,4).map((v,q)=>v+(path[j+1][q]-v)*a);
    const ax=path[j+1][0]-path[j][0],ay=path[j+1][1]-path[j][1];
    const b=(r+.014)*Math.sin(s)/(Math.hypot(ax,ay)||1);
    const stem=[x+ay*b,y-ax*b,z+Math.cos(s)*(r+.018)];
    branch.push([...stem,.019,grass]);
    if(i%2===0)leaf(m,...stem,s+.92,.165,i%4?0x9fdc2e:grass,.585,.469);
  }
  m.curve(branch,6);
  for(const d of sides){
    // A tapering sleeve curves back on itself under the wrist.
    const reachUp=sapling&&d===side;
    const y=.057+.049*d+.123*p.hit+(sapling?(reachUp?.213:-.102)*(1-.81*p.hit):0);
    m.curve([[.026*d,.006,.056,.072,c],[.198*d,y-.143,.101,.062,blue],
      [d*.262,y-.089,.204,.059,c],[d*.317,y,.304+.148*p.hit,.047,k]],8);
    for(let j=-1;j<=1;j++)m.curve([[.317*d,y,.304+.148*p.hit,.024,c],
      [(.354+.029*j)*d,y+.074,.331+.163*p.hit,.017,k],
      [(.371+.034*j)*d,y+.048,.392+.179*p.hit,0,ice]],6);
    for(let j=0;j<(rank===1?1:3);j++){
      const x=d*(.229+.073*j+(sapling?.082:0))*fan,h=.154+.082*j+(sapling?(habitat?-.163:.061)*j:0);
      vapour(m,p,[[.081*d,.179,-.017,.079,c],[d*.202,h-.079,-.097,.078,k],
        [x,h-.126,-.199,.071,c],[x+d*.077,h-.056,-.257,.059,blue],
        [x+d*.079,h+.034,-.289,.045,k],[x,h+.077,-length*.703,.036,k],
        [x*.766,h+.006,-length*.873,.023,blue],[x*.963,h-.026,-length*reach,0,ice]],d+j);
    }
  }
  if(habitat||rank>=2)for(const d of sides){
    const ax=d*.221,h=rank===3?.339:.261;
    m.curve([[d*.1,.166,.096,.029,grass],[ax,.121,.037,.024,grass],
      [d*.297,h,-.097,.018,grass],[d*.301,.224,-.143,.007,grass]],6);
    for(let i=0;i<3;i++)leaf(m,d*.291,h-.028*i,-.071-.034*i,d*(1.029+.458*i),
      rank===3?.18:.132,i%2?0x83c13c:grass,-.126+.271*i,.381);
  }
  m.group(0,.219,.103,0,()=>{
    m.lathe([[-.183,0,0,blue],[-.147,.127,.132,c],[-.087,.202,.184,c],
      [.022,.23,.21,k],[.083,.201,.196,c],[.169,.146,.138,k],[.211,0,0,c]],17,true,true);
    for(const d of sides){
      m.ellipsoid(.103*d,-.009,.189,.039,.057,.023,dark,9,6);
      iris(m,.099*d,-.011,.202,.028,0x22aaa6,pearl,.77);
      m.curve([[d*.041,.039,.202,.007,blue],[d*.092,.073,.183,.013,blue],
        [d*.149,.063,.153,.004,grass]],6);
      if(rank>1||habitat){
        const h=sapling?(habitat?.294:.221)+.071*d:bright?.227:.123;
        const x=(rank===3?.271:.146)*d;
        m.curve([[d*.097,.121,.034,.029,grass],[x,.191,-.04,.017,grass],
          [x+.063*d,.153+h,-.073,.012,grass],[x,.161+h,-.132,0,grass]],6);
        if(sapling&&d===side)m.group(x+.056*d,.153+h,-.06,-.516*d,()=>
          blossom(m,0,0,0,.141,habitat?0xffca4c:0xff8ea3),1,.881);
        for(let i=0;i<(bright?5:2);i++)
          leaf(m,x+.047*d,.153+h,-.066,i*2.39,bright?.189:.137,i%2?grass:0x8ac93d,.393,.411);
      }
    }
    smile(m,0,-.081,.193,.042,.009);
    const garland=[];
    for(let i=-7;i<=7;i++){
      const a=i*.272,x=.199*Math.sin(a),y=.112-.028*Math.sin(a+.47),z=.162*Math.cos(a);
      garland.push([x,y,z,.017,grass]);
      if(i%2===0)leaf(m,x,y,z,a+wind,.155*fan,i%3?0x9aba31:grass,.487,.423);
    }
    m.curve(garland,6);
    if(bright){
      // Broad leaves cradle the seed heads. The elder in the field has
      // one tall spray on the outside of the leading curl.
      for(const d of sides){
        const x=d*(habitat?.271:.162),h=habitat?.369+.151*d:.259;
        m.curve([[d*.114,.097,.014,.031,grass],[x*.862,.211,-.101,.024,grass],
          [x,h-.057,-.152,.016,grass],[x+.078*d,h,-.117,.01,grass]],7);
        m.group(x+.078*d,h,-.117,.498*d,()=>undyed(m,()=>{
          blossom(m,0,0,0,habitat?.153:.122,habitat?0xffaca8:0xffeaa3,gold);
        }),1,.881,-d*.252);
        for(let i=0;i<3;i++){
          vaneTip(m,[x*.862,.206,-.091],[x+.014*d,.241-.033*i,-.162],
            [x+d*(.178-.041*i),h-.107*i,-.332],[.063*d,.021,.026],i%2?grass:0x98d136,0x538333);
        }
      }
    }
    if(bright||habitat)m.group(.109,.108,.154,0,()=>blossom(m,0,0,0,.082,pearl),1,.864);
  },1,-.099+.117*p.hit,.067*p.step);
}
const hoods=[
  // tip, sweep of shoulders, length of trailing cloth, spread of the hem
  [-.29,.173,.419,.41],[-.171,.063,.296,.31],[.31,.317,.53,.527],
  [-.29,.518,.405,.412],[-.108,-.206,.578,.536],[.172,.173,.61,.446],
  [.287,.38,.463,.344],[-.254,.219,.401,.637],[.182,.372,.528,.585],
  [.103,-.11,.653,.394],[.249,.482,.526,.487],[-.229,.617,.673,.542]
];

function crescentCowl(m,p){
  // Cut velvet panels meet at the throat and turn back into a tall
  // double collar. The curled tips and the sewn piping share one edge.
  for(const d of sides){
    const wave=.067*Math.sin(p.t*3.7+d);
    const edge=[
      [[d*.126,-.186,.082],[d*.174,-.181,.053]],
      [[d*.177,-.158,.097],[d*.293,-.099,.071]],
      [[d*.244,-.062,.091],[d*.428,.034,-.017]],
      [[d*.237,.081,.009],[d*.526,.201,-.093]],
      [[d*.184,.164,-.112],[d*.481,.387,-.141]],
      [[d*.212,.313,-.219],[d*.387,.543,-.164]],
      [[d*.149,.489,-.213],[d*.211,.601+wave,-.124]],
      [[d*.052,.667+wave,-.114],[d*.053,.667+wave,-.111]]
    ];
    const silk=vane(m,edge,0x643397,ink,{camber:.048,axis:[0,0,1],vein:0x9c6dc1});
    for(const a of [0,1])m.sweep(edge.map((r,i)=>[...r[a],i===7?.004:.014,a?gold:0xc195ee]),7,true);
    if(!m.coarse)for(let j=0;j<3;j++){
      const s=.31+j*.164;
      m.curve([[...silk(s,.113,.006),.004,gold],[...silk(s+.036,.519,.008),.019,0xa470cf],
        [...silk(s+.097,.974,.012),.004,gold]],7);
    }
    const [x,y,z]=edge[3][1];
    m.curve([[x,y,z,.016,gold],[x+.053*d,y-.069,z+.031,.013,gold],
      [x+.072*d,y-.203,z+.046,.009,0xf89f42]],6);
    m.group(x+.072*d,y-.207,z+.046,0,()=>m.lathe([
      [-.146,0,0,0x854fd5],[-.061,.044,.044,0xab99ff],[-.031,.039,.039,0xcde9ff],
      [0,.019,.019,gold]],7,true),1,.273*p.hit,d*.117+wave);
  }
}

function shadeSpirit(m,p){
  const {rank=0,habitat,reach=1}=p.form||{};
  const [tip,arch,depth,hem]=hoods[rank]||hoods[0];
  // In the field line, tilt the mantle into the wind and let one hand
  // lead the attack. The wrist and trailing strips share the same sway.
  const height=arch+(habitat?(rank===4?.637:rank===9?.352:-.025):0);
  const width=hem*(habitat?(rank===4?.62:rank===9?1.317:.918):1);
  const side=rank%2===0?1:-1;
  const drift=habitat?.057*Math.sin(3.1*p.t+rank):0;
  const c=0x4c2682,k=0x985bd0,rag=0x37174f;
  const gleam=rank>=10?gold:rank===4?pearl:0xb17feb;
  const raised=rank===3||rank===5||rank>=7;
  m.group(0,-.109,0,0,()=>{
    robe(m,p,c,k,{length:.34,width:.209,pleats:rank===1?4:8,wind:.242,ragged:true});
    m.lathe([[-.251,0,0,ink],[-.159,.147,.143,c,-.036],
      [.051,.21,.183,c],[.171,.182,.147,k],[.248,0,0,ink]],13,true,true);
    for(const d of sides){
      const hand=habitat?(d===side?.198:-.105)+drift*d:0;
      const reachOut=habitat?(d===side?.096:.024)*(1-.747*p.hit):0;
      const h=.024+.038*d-.019*(rank%2)+hand*(1-.6*p.hit);
      const palm=[d*(.36+reachOut-.091*p.hit),h+.155*p.hit,.159+.226*p.hit];
      const wrist=[d*(.338+.641*reachOut),h+.046,.078+.133*p.hit];
      m.curve([[.112*d,.039,0,.079,c],[d*.225,.056,-.063,.103,rag],
        [d*.301,h-.067,-.017,.092,c],[...wrist,.11,k],[...palm,.066,rag]],9);
      for(let i=-1;i<=1;i++){
        const [x,y,z]=palm;
        m.curve([[x,y,z,.033,rag],[x+i*.042,y+.036,z+.079,.025,k],
          [x+i*.063,y-.019,z+.143-.031*i*i,.022,c],
          [x+i*.064,y-.102,z+.116,0,gleam]],7);
      }
    }
    bead(m,0,-.026,.182,.036,gleam);
    if(habitat||rank>=4)badge(m,0,-.025,.203,.053,gold,4);
  });
  m.group(0,.147,.05,0,()=>{
    mantle(m,p,c,k,{tip,veil:rank===10});
    if(habitat&&rank===10)undyed(m,()=>{
      // A pair of brass astrolabe arcs fasten to the mantle. A small
      // captured star slides between the two engraved channels.
      for(const d of sides){
        const arc=(a,r,z)=>[d*(.063+r*Math.sin(a)),.036+r*Math.cos(a),z];
        for(const r of [.396,.45])m.sweep(Array.from({length:17},(_,i)=>{
          const a=.104+i*.146;
          return [...arc(a,r,-.136),.018,i%3?gold:0xb36b26];
        }),8,true);
        m.curve([[d*.172,-.159,-.111,.043,0x392968],[d*.356,-.292,-.135,.031,gold],
          [d*.471,-.137,-.136,.013,0xa1664d]],8);
        for(let j=0;j<8;j++){
          const a=.104+j*.298;
          m.rod(...arc(a,.382,-.136),...arc(a,j%2?.493:.454,-.136),.011,0xe79429,6);
          if(j%2)bead(m,...arc(a,.491,-.136),.021,ice);
        }
        const a=1.206+d*.848*Math.cos(p.t*1.522);
        badge(m,...arc(a,.421,-.105),.083,ice,4);
        bead(m,...arc(a,.421,-.091),.031,pearl);
      }
    });
    if(p.form?.id==='mythic_wraith')crescentCowl(m,p);
    if(rank===11)for(const d of sides){
      for(let i=0;i<4;i++){
        const l=i*.119;
        const h=habitat?.467-.081*i:.34+.054*(3-i);
        const w=d*(.122+l);
        vaneTip(m,[.049*d,.109,-.036],[w*.668,.316-.064*i,-.176],
          [w*(habitat?1.39:1.08),h+.173-.046*i,-.28-.019*p.hit],
          [d*.072,.033,.016],i%2?ink:k,gleam);
        m.curve([[.062*d,.157,-.013,.015,k],[w*.668,.304-.064*i,-.167,.021,c],
          [w*(habitat?1.39:1.08),h+.159-.046*i,-.272-.019*p.hit,.003,gleam]],5);
      }
    }
    m.lathe([[-.238,0,0,ink],[-.209,.122,.103,ink,.027],[-.121,.207,.181,ink,.027],
      [.005,.222,.197,0x160f26,.028],[.162,.164,.141,ink,.014],
      [.215,.08,.085,ink],[.219,0,0,ink]],18,true);
    for(const d of sides){
      m.group(d*.084,.013,.214,d*.351,()=>{
        m.ellipsoid(0,0,0,.041,.055,.014,0xc181f2,11,6);
        m.ellipsoid(0,.001,.007,.031,.044,.014,pearl,11,6);
      },1,0,raised?d*.433:.094*d);
      if(raised||habitat){
        const h=rank===5?.344:habitat?(rank===9?.481:rank===4?.271:.192):rank===11?.398:.232;
        const x=d*(rank===3?.207:rank===8?.372:.281);
        m.curve([[d*.174,.101,0,.046,ink],[d*.226,.186,-.076,.062,c],
          [x,h*.752+.112,-.146,.043,k],[x-.062*d,h+.128,-.186,0,gleam]],9);
        if(rank>=8)for(let j=0;j<3;j++){
          const h=.12+.061*j;
          vaneTip(m,[d*.144,h,-.06],[.267*d,h+.028,-.116],
            [d*(.387-.039*j),h+.143,-.186],[.011,.041,.009],j===1?gleam:k,gold);
        }
      }
    }
    vapour(m,p,[[.026,.091,-.104,.141,c],[.028,.212,-.116,.107,c],
      [tip*.76,.237,-.201,.098,k],[tip,.163,-.288,.077,c],
      [tip*.966,.157,-.409,.051,rag],[tip*.763,.243,-.473,0,gleam]],tip);
  },1,-.153+.14*p.hit,-.117*tip);
  for(const d of sides){
    const n=rank===1?2:rank>=7?5:4;
    for(let i=0;i<n;i++){
      const f=i/(n-1),x=d*(width-.126*f),y=.076-.413*f;
      const k0=height*(1-f),h=y+k0+d*drift;
      const length=depth*(.806+.194*reach)*(.795+.254*f);
      const a=habitat?-.103:.091;
      vapour(m,p,[[d*.104,y*.7,0,.091,rag],[x*.726,y-.024,-.173,.108,c],
        [x,y+k0*.42,-length*.569,.081,i%2?k:c],[x+d*.089,h-.027,-length*.781,.053,c],
        [x+d*.032,h+a,-length*.93,.044,k],[x-d*.07,h+a*.628,-length,.032,c],
        [x-d*.038,h+a*.12,-length-.028,0,gleam]],i*.81+d);
    }
    if(rank===4||rank===9||habitat)for(let j=0;j<2;j++){
      const h=.083+.031*Math.sin(p.t*4+d+j);
      const x=d*(width+.012+.083*j);
      vapour(m,p,[[x,h-.117,-.22,0,k],[x,h,-.15,.034,c],
        [x+.031*d,h+.071,-.167,.014,k],[x,h+.145,-.202,0,gleam]],d);
    }
  }
}

export function ghost(m,p){
  const forest=p.key==='jungle_wraith',flame=p.key==='will_o_wisp';
  const y=(forest?.564:flame?.529:.674)+.043*Math.sin(p.t*4)-.089*p.hit;
  m.group(0,y,.232*p.hit,0,()=>{
    if(forest)briar(m,p);
    else if(flame)wisp(m,p);
    else shadeSpirit(m,p);
  },1,.178*p.hit);
}

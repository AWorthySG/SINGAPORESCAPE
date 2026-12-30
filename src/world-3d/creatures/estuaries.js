import {dragonFins} from '../forms/koi.js';
import {swimmerPlan,pectoral,ventral,details,grazers} from '../forms/shoals.js';
import {contour,marking,plate,rosette} from './contour.js';
import {paddle} from './foils.js';
import {bristle,surface} from '../../preview-3d/surfaces.js';
import {tail,dorsal} from './fins.js';
import {vaneTip} from './vanes.js';
import {sides,shade,eye,dark,pearl,gold} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';

// Width, dorsal and ventral arcs, position of largest cross section,
// peduncle height, caudal span, fork depth, back, flank, fins and trim.
const fish={
  mudskipper:        [.186,.153,.146,.207,.054,.147,.009,0x805026,0xd29439,0x365477,0xffd25c],
  dugong:            [.222,.216,.211,.148,.067,.256,.145,0x548892,0x75a4a6,0x347384,0xf5dec2],
  toman_snakehead:   [.148,.136,.14,.097,.055,.156,.014,0x444c23,0xb1ac57,0x536127,0xd8d47d],
  archerfish:        [.136,.207,.216,.126,.045,.154,.062,0x965719,0xffae26,0xe08321,0xffdf94],
  wild_arowana:      [.123,.14,.164,.037,.071,.164,.024,0x99451c,0xe48925,0xd33b23,0xffd866],
  todak:             [.113,.148,.104,.103,.029,.218,.186,0x143878,0x3074c5,0x2349af,0x76e2f4],
  cloud_koi:         [.181,.203,.166,.049,.064,.217,.084,0xd64c12,0xff8831,0xf9dbc4,0xfffbf1],
  sunstripe_halfbeak:[.085,.098,.072,.127,.033,.157,.137,0x354f84,0x6da4d3,0x27598f,0xffba22],
  harbour_scat:      [.168,.292,.231,.035,.063,.171,.021,0xaf5222,0xe6a533,0xee7223,0xffda67],
  pandan_gourami:    [.126,.247,.261,.078,.058,.171,.044,0x18604b,0x84b84c,0x4d9143,0xc8d967],
  coral_bannerfish:  [.092,.276,.277,.038,.071,.144,.087,0x68394c,0xf59a33,0x221f3e,0xffe8dd],
  shipwake_trevally: [.128,.174,.193,.107,.038,.238,.176,0x172846,0x506d9c,0x26457b,0xcce3ef],
  shard_lancer:      [.129,.119,.114,.022,.026,.244,.152,0x313057,0x606dc9,0x5160ae,0xc4fbff],
  solstice_koi:      [.172,.191,.188,.027,.059,.226,.143,0x258f84,0x4dc1b6,0xfdd36c,0xffefbb],
};

function pigment(m,p,spec,skin,d){
  const id=p.form?.stock||p.key;
  const [,,,,,,,back,,fin,trim]=spec;
  if(/gourami|bannerfish|archerfish/.test(id)){
    for(let i=0;i<3;i++){
      const z=.223-i*.182;
      const long=id!=='archerfish';
      marking(m,skin,[[z,0,.028],[z-.044,.714*d,.043],[z-.093,1.442*d,.041],
        [z-.095,(long?2.324:1.735)*d,.026],[z-.046,(long?3.141:2.032)*d,.004]],
      id==='coral_bannerfish'&&i===1?pearl:long?fin:0x362337);
    }
  }else if(id==='harbour_scat'||id==='toman_snakehead'){
    for(let j=0;j<3;j++)for(let i=0;i<4;i++){
      const z=.203-i*.139-j*.033;
      rosette(m,skin,z,(.54+j*.612+.121*Math.cos(i*3.14))*d,.027+.011*((i+j)%2),
        .113+.05*((i+j)%2),shade(back,.574));
    }
  }else if(id==='wild_arowana'||id.endsWith('koi')){
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const z=.228-.029*(j%2)-.078*i,angle=d*(.278+.492*j);
      if(m.coarse&&j%2)continue;
      const h=id==='wild_arowana'?trim:(i+j)%4?fin:back;
      plate(m,skin,z,angle,.049,.271,h,.012);
    }
  }else if(id!=='dugong'){
    marking(m,skin,[[-.458,d*1.347,.005],[-.223,d*1.417,.019],
      [.032,d*1.451,.024],[.201,d*1.348,.027],[.384,d*1.623,.003]],trim);
    if(/lancer|todak|trevally/.test(id)&&!m.coarse)for(let j=0;j<8;j++){
      const z=.194-.071*j;
      marking(m,skin,[[z,d*.05,.007],[z-.024,d*.761,.012],[z-.019,d*1.265,.001]],shade(back,1.146));
    }
    if(id==='mudskipper')for(let j=0;j<7;j++)rosette(m,skin,.201-j*.072,d*(.456+.381*(j%2)),.019,.122,0x9beafb);
  }
}

function seaCow(m,p,skin,trim,c,fan,s,mode){
  grazers(m,mode,skin,trim,s);
  const open=.018+p.hit*.044;
  // Continuous upper lip, the broad downturned end of the snout. A
  // three-quarter view should show the fold beside the eye and a bell
  // of bristles hanging below the nostrils.
  const muzzle=contour(m,[[.337,0,-.009,-.009],[.385,.127,-.095,.057],
    [.434,.146,-.116,.071,.151,shade(c,1.212)],
    [.491,.141,-.134,.066,.152,0xbc9d81],[.543,.118,-.124,.046,.095],
    [.572,.067,-.109,.021],[.582,0,-.048,-.048]],trim,{n:18,back:0xceae84,belly:0x8a665f});
  m.ellipsoid(0,-.106-open*.37,.461,.092,.042+open,.072,trim,14,8);
  m.ellipsoid(0,-.085-open*.37,.505,.088,.023+open*.71,.047,dark,14,8);
  m.ellipsoid(0,-.104-open*.53,.535,.047,.014+open*.37,.019,0xf4777f,10,6);
  for(const d of sides){
    const [x,y,z,nx,ny,nz]=skin(.369,d*1.124,.001);
    m.group(x,y,z,Math.atan2(nx,nz),()=>{
      m.ellipsoid(0,0,-.009,.042,.045,.023,shade(c,.749),10,6);
      eye(m,0,0,.008,.032,false,0x865131);
    },1,-Math.asin(ny));
    marking(m,skin,[[.412,.591*d,.002],[.337,.743*d,.009],
      [.277,1.247*d,.007],[.316,1.91*d,.002]],shade(c,.796));
    rosette(m,muzzle,.532,d*.368,.017,.132,0x88513f,dark);
    marking(m,muzzle,[[.428,d*1.164,.004],[.474,d*1.84,.011],[.543,d*2.037,.002]],0x896653);
    if(m.coarse<2)surface(m,bristle,()=>{
      for(let i=0;i<(m.coarse?4:8);i++){
        const u=m.coarse?i*2:i;
        const [x,y,z]=muzzle(.566-u*.008,d*(1.348+.079*u),-.004);
        m.sweep([[x,y,z,.004,0x714434],[x+.021*d,y-.013,z+.013,.003,trim],
          [x+d*.034,y-.044+.008*Math.sin(i*1.81),z+.032,.0008,pearl]],4,true);
      }
    });
    for(let j=0;j<3;j++){
      const a=.7+.27*j;
      rosette(m,skin,.214-.073*j,d*a,.018-j*.002,.048,0x8fc0b7);
    }
    const fin=skin(.137,d*1.909,-.024).slice(0,3);
    m.group(...fin,d*(-.538+.326*Math.sin(mode*2.49)),()=>paddle(m,d,c,shade(c,.787)),.696+.208*fan,
      .402-.273*s+.281*p.hit,d*(.534+.281*s-.237*p.hit+.391*Math.sin(1.274*mode)));
  }
}
export function shoal(m,p) {
  const {hit}=p,{stock=p.key,fan=1,reach=1}=p.form||{};
  const {data:spec,mode,yaw,pitch,roll,phase}=swimmerPlan(p,fish[stock]||fish[p.key]||fish.shipwake_trevally);
  const [w,h,b,shoulder,base,,,,c,f,trim]=spec;
  const sea=stock==='dugong',lancer=stock==='shard_lancer',koi=stock.endsWith('koi');
  const mud=stock==='mudskipper',dart=/todak|halfbeak|lancer/.test(stock),tall=h>.231;
  const s=Math.sin(phase),beat=Math.sin(phase-1.472);
  const tx=sea?.012:beat*(mud?.106:.173),ty=sea?.121*beat:mud?.014+.021*beat:.044*s;
  const water=mud?.222+Math.abs(p.step)*.053:koi?.642+.035*s:.493+.041*s;
  const dive=(mud?.022:koi?-.026:-.087)+.063*beat+hit*.136+(koi?pitch*.412:mud?pitch*.299:pitch);
  // The long lower lobe of the todak's fork comes very close to
  // the bed as it raises its bill. Rise along the arc of the tail.
  const y=stock==='todak'?Math.max(water,.107+spec[5]*(.699+.301*fan)-ty-.777*Math.sin(dive)):water;
  const list=.104*s+roll;
  // A mudskipper leans over its wrists, alternating support. Convert
  // the sand plane back to fish coordinates before planting either fin.
  const sand=mud?(x,z,lift)=>
    ((lift-y+z*Math.sin(dive))/Math.cos(dive)-x*Math.sin(list))/Math.cos(list):null;
  m.group(0,y,.208*hit,.118*s+yaw,()=>{
    const crown=sea?.911:dart?.55:tall?.293:mud?.93:.737;
    const head=stock==='toman_snakehead'||stock==='wild_arowana';
    const bite=head?.061:sea?-.031:0,chin=head?-.081:sea?-.129:-.044;
    const skin=contour(m,[
      [-.538,0,ty,ty,0,f,tx],[-.483,w*.193,ty-base,ty+base,0,c,tx],
      [-.381,w*.344,ty*.71-base*1.27,ty*.71+base*1.203,.04,c,tx*.684],
      [-.251,w*.648,ty*.26-b*.634,ty*.26+h*.611,.023,c,tx*.337],
      [-.091,w*.889,-b*.893,h*.927,.112,c,tx*.084],
      [shoulder,w,-b,h,.062],[.271,w*.887,-b*.876,h*.889,head?.024:.107],
      [.352,w*(sea?.83:dart?.466:.647),-b*(sea?.86:.63),h*crown,sea?-.149:.058],
      [.425,w*(sea?.656:dart?.298:.387),chin,h*(sea?.529:.307),sea?-.314:0],
      [.457,w*(sea?.486:dart?.117:.233),chin*.693,h*.142+bite*.696,sea?-.221:0],
      [sea?.536:.49,0,bite,bite]
    ],c,{n:18,back:spec[7],side:shade(c,1.105),belly:sea?trim:pearl,bib:-.434});
    tail(m,p,spec,tx,ty,s,mode);
    if(sea)return seaCow(m,p,skin,trim,c,fan,s,mode);
    ventral(m,p,skin,mode,spec,s);
    dorsal(m,p,skin,spec,s);
    for(const d of sides){
      pigment(m,p,spec,skin,d);
      const eyeAt=skin(tall?.308:.329,d*(mud?.416:1.21),.002);
      const radius=dart?.034:mud?.068:.043;
      m.group(eyeAt[0],eyeAt[1]+(mud?.046:0),eyeAt[2],d*(mud?.253:.831),()=>{
        m.ellipsoid(0,0,-.003,radius*1.17,radius*1.261,radius*.977,mud?gold:spec[7],10,6);
        eye(m,0,0,radius*.512,radius,head&&p.windup,0x785137);
      });
      marking(m,skin,[[.209,d*.671,.003],[.164,d*1.483,.009],[.189,d*2.141,.011],[.262,d*2.47,.003]],spec[7]);
      marking(m,skin,[[.364,d*1.781,.003],[.423,d*1.671,.011],[.456,d*1.743,.013],[.479,3.141*d,.006]],dark);
      pectoral(m,p,d,skin,spec,mode,s,sand);
      details(m,p,skin,spec,mode,d);
      if(koi||stock==='pandan_gourami')m.curve([[.066*d,-.132,.177,.016,f],
        [d*.129,-b-.055,.045,.013,trim],[d*(.171+s*.04),-b-.085,-.193*reach,.002,f]],6);
      if(koi){
        dragonFins(m,p,d,skin,spec,mode,s);
        m.curve([[d*.038,-.018,.427,.019,gold],[d*.171,-.051,.434,.012],
          [d*.243,.063+.054*s,.234*reach,.001]],6);
      }
    }
    if(dart){
      const lower=stock==='sunstripe_halfbeak',y=lower?-.028:.015,len=(lower?.341:lancer?.407:.382)*reach;
      m.sweep([[0,y,.379,.049,spec[7]],[0,y,.514,.028,lancer?trim:c],[0,y+.024,.414+len,.001,f]],7,true);
      if(lancer)for(const d of sides)vaneTip(m,[0,y,.437],[d*.039,.043,.559],
        [d*.014,.062,.48+.65*len],[0,.017,.033],trim,spec[7],[0,1,0]);
    }else{
      m.group(0,bite-.011,.458,0,()=>{
        m.lathe([[-.023,.026,.017,shade(c,.69)],[-.011,.042,.034,c],[.002,.044,.041,shade(c,1.072)],
          [.013+.026*hit,.043,.04,0x502532],[.021+.025*hit,.048,.039,c],
          [.041+.021*hit,0,0,trim]],10,true);
      },1,-.201);
      if(stock==='wild_arowana')for(const d of sides)
        m.sweep([[d*.022,.066,.478,.009,c],[d*.036,.079,.523,.007,trim],[d*.047,.133,.56,.001,trim]],5,true);
      if(stock==='archerfish'&&hit>.062)for(let i=1;i<4;i++)bead(m,0,.056*i,.513+i*.223*hit,.033,0x72dfff);
    }
  },1,dive,list);
}

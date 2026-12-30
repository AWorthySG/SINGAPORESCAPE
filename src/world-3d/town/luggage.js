import {rucksack} from '../../preview-3d/models/packs.js';
import {piping,sheet,tint} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {brass,gold,gleam,ink,leather,pearl,steel,silver,sides,bead,badge,tau} from '../../preview-3d/models/figure.js';

// Canvas shell, webbing and fitting size. The last column is the cargo
// that belongs to this resident. The silhouette is visible over the straps.
const baggage={
  rq_mei_ling:[0xbe8229,0x71412a,1.26,'bird'],
  moral_lost_child:[0xffc841,0x255081,1.27,'star'],
  rq_nadia:[0xbd6433,0x723526,1.25,'firstAid'],
  town_punggol_elaine:[0x7095ab,0x31415e,1.19,'bird'],
  town_changi_jasmine:[0xf6b74b,0x7c3723,1.21,'mail'],
  transit_caretaker:[0x967438,0x414421,1.44,'trail'],
  transit_mapmaker:[0xb55f22,0x4f211b,1.318,'rolls'],
  rq_ranger_boon:[0x658437,0x2a4223,1.493,'cow'],
  rq_ranger_siti:[0x486726,0x182d25,1.476,'glasses'],
  rq_kamal:[0xd5944d,0x6f4023,1.477,'camp'],
  life_hiker:[0x51912e,0x255821,1.692,'trail'],
  moral_wounded_scout:[0x3e6097,0x1c264b,1.288,'firstAid'],
  town_rift_yusuf:[0x256043,0x223334,1.147,'gem'],
  rq_aisha:[0x95933d,0x6b3821,1.245,'paw'],
};

function insignia(m,k,shade) {
  m.group(0,.133,.206,0,()=>{
    m.ellipsoid(0,0,0,.064,.053,.013,shade,11,6);
    m.ellipsoid(0,0,.009,.055,.044,.013,k==='firstAid'?pearl:k==='bird'?0x196f78:0xe6ac43,11,6);
    if(k==='firstAid'){
      m.block(0,0,.021,.063,.022,.009,0xdb2728,.005);
      m.block(0,0,.022,.022,.059,.01,0xdb2728,.005);
    }else if(k==='paw'){
      for(let j=-1;j<=1;j++)bead(m,j*.021,.013-.008*Math.abs(j),.022,.009,shade);
      m.ellipsoid(0,-.012,.021,.022,.015,.006,shade,9,4);
    }else if(k==='bird'){
      m.ellipsoid(0,-.004,.021,.032,.014,.008,pearl,9,4);
      m.tri([-.006,-.009,.024],[-.049,.031,.022],[.019,.013,.032],silver);
      m.tri([.024,.016,.026],[.021,-.006,.026],[.049,.009,.027],gleam);
      bead(m,.018,.007,.032,.006,ink);
    }else if(k==='cow'){
      m.ellipsoid(0,0,.022,.024,.026,.009,pearl,10,6);
      for(const d of sides)bead(m,d*.027,.02,.024,.011,0x995331);
      m.ellipsoid(0,-.013,.03,.023,.013,.005,0xe38171,8,4);
    }else if(k==='mail'){
      m.block(0,0,.022,.072,.042,.012,pearl,.004);
      m.tri([-.034,.019,.029],[0,-.008,.03],[.034,.019,.03],0xb56c41);
    }else badge(m,0,0,.021,.038,k==='gem'?0x8526ac:shade,k==='star'?5:4);
  },1,-.239);
}

function maps(m){
  for(let j=-1;j<2;j++){
    m.group(.176+j*.041,.063,.06+j*.017,.32*j,()=>{
      m.frustum(0,.107,0,.024,.029,.269,pearl,11);
      for(const h of [.202,.219])m.frustum(0,h,0,.03,.029,.008,j===1?0xb03c29:0xc99553,9);
      m.frustum(0,.243,0,.021,.021,.004,0x814333,9);
    },1,-.094,-.149-.128*j);
  }
}

function blanket(m,shade){
  m.rod(-.24,.234,.067,.24,.234,.067,.077,0xd48c46,14);
  for(const d of sides){
    m.rod(.108*d,.234,.067,.139*d,.234,.067,.082,shade,12);
    m.group(.243*d,.234,.067,Math.PI*.5*d,()=>{
      const spiral=t=>[Math.cos(t*tau*2)*t*.07,Math.sin(t*tau*2)*t*.07,0];
      piping(m,spiral,25,.008,0x86522a,5);
    });
  }
}

function yoke(m,shade,small=false) {
  for(const d of sides){
    const seat=(u,v)=>{
      const loop=small?.183*Math.sin(v*Math.PI):0;
      const a=d*(.617+1.932*v+.141*(u-.5)+loop);
      const y=.438+.298*Math.sin(Math.PI*v)**.58+.177*(1-v)**4;
      const r=.467+.009*Math.sin(Math.PI*u)+(small?-.021:0);
      return [Math.sin(a)*r,y,Math.cos(a)*(r-.022)];
    };
    if(small){
      // The hiker wears no tunic. Return the strap below the arm to
      // meet the back of the pack instead of ending at a floating buckle.
      const sling=(u,v)=>{
        const a=d*(.617+1.932*v+.141*(u-.5));
        const drop=Math.sin(Math.PI*v),r=.446+.009*Math.sin(Math.PI*u)-.111*drop**.73;
        return [Math.sin(a)*r,.615-.177*v-.213*drop,Math.cos(a)*(r-.022)];
      };
      sheet(m,sling,3,15,(u,v)=>tint(shade,.798+.28*u),d>0);
      for(const u of [0,1])piping(m,t=>sling(u,t),14,.005,tint(shade,1.193),4);
    }
    sheet(m,seat,3,16,(u,v)=>tint(shade,.863+.363*u),d<0);
    for(const u of [0,1])piping(m,t=>seat(u,t),13,.006,tint(shade,1.182),4);
    m.group(...seat(.5,.036),.678*d,()=>{
      m.block(0,0,.018,.083,.074,.021,shade,.007);
      m.block(0,0,.031,.073,.063,.015,brass,.005);
      m.block(0,.006,.039,.049,.037,.006,shade,.003);
    },1,0,.331*d);
  }
}

export function luggage(m,s){
  const bag=baggage[s.id];
  if(!bag)return;
  const [canvas,webbing,scale,load]=bag;
  const hiker=s.id==='life_hiker';
  yoke(m,webbing,hiker);
  m.group(0,hiker?.577:.544,hiker?-.342:-.39,Math.PI,()=>{
    surface(m,finish.cloth,()=>rucksack(m,canvas,webbing,gold));
    if(hiker)m.group(0,.013,.084,0,()=>blanket(m,webbing),.936);
    if(load==='rolls')maps(m);
    else if(load==='camp')blanket(m,webbing);
    else if(load==='glasses'||load==='trail'){
      m.group(-.201,.049,.138,-.48,()=>{
        m.frustum(0,0,0,.045,.047,.164,load==='trail'?0x2886c5:steel,10);
        m.frustum(0,.078,0,.048,.034,.036,silver,10);
        m.frustum(0,.105,0,.031,.032,.031,ink,9);
        m.frustum(0,-.03,0,.047,.05,.036,webbing,10);
      });
    }
    if(!m.coarse)insignia(m,load,webbing);
    else bead(m,0,.14,.211,.033,gold);
  },scale,-.114);
}

export function tanks(m){
  yoke(m,ink);
  m.group(0,.563,-.451,Math.PI,()=>{
    m.block(0,0,0,.416,.536,.143,0x183447,.026);
    for(const d of sides)m.group(d*.121,0,.084,0,()=>{
      surface(m,finish.metal,()=>{
        m.lathe([[-.323,0,0,steel],[-.316,.071,.071,steel],[-.291,.093,.093,ink],
          [-.264,.096,.096,0xeea725],[-.205,.096,.096,0xffbe31],[.23,.096,.096,0xfdd739],
          [.262,.084,.084,gold],[.281,.045,.045,silver],[.314,.036,.036,steel],[.321,0,0]],14,true,true);
        m.rod(0,.32,0,d*.076,.32,0,.023,silver,8);
        m.rod(d*.062,.32,0,d*.089,.32,0,.042,0xdd302e,9);
      });
      for(const y of [-.15,.146]){
        m.frustum(0,y,0,.103,.102,.056,ink,13);
        m.block(0,y,.102,.061,.062,.014,steel,.007);
      }
      m.curve([[0,.315,0,.018,ink],[.11*d,.364,.003,.022],
        [.164*d,.262,-.132,.019],[.228*d,.038,-.28,.018]],7);
    });
  });
}

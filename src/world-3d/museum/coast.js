import { vessel,band,garland,ring,hook,hanger,bead,loop,stroke,shade,sides,tau,slate,
  pearl,gold,steel,silver,ink,wood,jute,red,jade,teak,celadon,copper,bronze,sand,cedar,clay,glass } from './craft.js';

export const coastal={
  clay_net_weight(m) {
    m.ellipsoid(0,.394,0,.384,.413,.35,clay,18,9);
    loop(m,0,.812,0,.149,.193,.067,clay,16);
    for(let i=-1;i<=1;i++){
      m.group(0,.344+.061*i,0,0,()=>ring(m,0,.364,.016,i?jute:sand),1,0,.121);
    }
    m.curve([[-.231,1.236,.263,.027,jute],[0,.884,.079,.03],[.082,.824,-.103,.03],[.101,1.186,-.149,.032]],6);
  },
  shell_bead_necklace(m){
    hanger(m);
    for(let i=0;i<27;i++){
      const a=tau*i/27;
      const c=i%3?pearl:sand;
      m.group(.397*Math.sin(a),.769+.49*Math.cos(a),.074,0,()=>{
        m.ellipsoid(0,0,0,.079,.054,.052,c,8,5);
        m.rod(-.048,0,.05,.047,0,.05,.008,copper,5);
      },1,0,-a);
    }
    m.ellipsoid(0,.238,.083,.112,.173,.064,jade,10,6);
    bead(m,0,.232,.151,.044,sand);
  },
  rattan_fish_trap(m){weave(m,true);},
  mandai_charcoal_basket(m){weave(m,false);},
  brass_trade_weight(m){figure(m,'weight');},
  prow_figure(m){figure(m,'prow');},
  kiln_rooster(m){figure(m,'rooster');},
  stone_lion(m){
    const rock=0x84877d,light=0xb0b4a2;
    m.block(0,.13,0,.939,.237,.844,slate,.04);
    m.block(0,.264,0,1.023,.095,.899,light,.035);
    m.ellipsoid(0,.679,-.087,.341,.429,.341,rock,12,7);
    for(const d of sides){
      m.rod(d*.177,.776,.043,d*.231,.392,.189,.105,rock,9);
      m.ellipsoid(.219*d,.387,.224,.133,.084,.146,light,10,5);
      for(let i=0;i<3;i++)m.ellipsoid(d*.228+(i-1)*.065,.363,.34,.041,.042,.064,rock,7,4);
    }
    m.curve([[0,.453,-.214,.087,rock],[.277,.689,-.404,.058],[.16,.905,-.431,.096],[.019,.871,-.433,.034]],7);
    for(let i=0;i<14;i++){
      const a=tau*i/14;
      bead(m,.362*Math.cos(a),1.044+.341*Math.sin(a),.067,.124,i%2?rock:shade(rock,.86));
    }
    m.ellipsoid(0,1.045,.23,.347,.319,.283,light,13,8);
    for(const d of sides){
      bead(m,.142*d,1.091,.476,.046,slate);
      m.rod(d*.079,1.156,.459,.231*d,1.183,.421,.039,rock,6);
      m.ellipsoid(.084*d,.949,.448,.127,.09,.097,rock,9,5);
    }
    m.ellipsoid(0,1.008,.511,.078,.05,.064,slate,9,5);
    bead(m,-.314,.456,.349,.113,gold);
  },
  changi_scale_pan(m){
    vessel(m,[[.017,0,bronze],[.039,.35,copper],[.126,.501],[.244,.59,gold],[.269,.57],[.215,.54,sand],[.093,.351],[.086,0]],24);
    ring(m,.251,.584,.019,copper,24);
    for(let i=0;i<3;i++) {
      m.group(0,0,0,tau*i/3+.967,()=>{
        m.rod(0,.239,.571,0,1.159,.019,.016,bronze,6);
        bead(m,0,.272,.569,.047,gold);
      });
    }
    bead(m,0,1.162,0,.061,copper);
    loop(m,0,1.257,0,.094,.131,.024,gold,14);
  },
  changi_stall_hook(m){
    m.sweep([[-.301,1.147,0,.009,steel],[-.279,1.238,0,.047],[-.155,1.334,0,.057],[-.043,1.339,0,.054],[.084,1.223,0,.059],
      [.102,1.083,0,.053],[.024,.912,0,.061],[-.193,.713,0,.08],[-.282,.439,0,.079],
      [-.179,.173,0,.073],[.033,.097,0,.067],[.226,.169,0,.058],[.288,.341,0,.042],[.257,.448,0,.008]],9);
    for(let i=0;i<6;i++)m.rod(-.158+.039*i,.691+.041*i,0,-.118+.039*i,.735+.041*i,0,.082,i%2?copper:jute,8);
  },
  kelong_lantern(m){
    vessel(m,[[.011,0,bronze],[.014,.286],[.066,.324],[.15,.33,copper],[.233,.234],[.26,.233,gold],[.293,.296],[.318,.291,bronze],[.363,.256]]);
    m.ellipsoid(0,.588,0,.295,.379,.294,0xffc347,14,7);
    vessel(m,[[.845,.193,bronze],[.923,.332],[.982,.334,copper],[1.062,.186,bronze],[1.134,.145],[1.166,0]]);
    hook(m,1.077,.288,steel,.026);
    for(const d of sides){
      m.curve([[.214*d,.169,0,.042,bronze],[.403*d,.363,0,.046],[.369*d,.941,0,.041],[.129*d,1.052,0,.035]],8);
      for(const j of sides)stroke(m,[[.187*d,.252,j*.177],[0,.574,j*.29],[-.169*d,.904,j*.146]],.013,bronze,5);
      m.ellipsoid(.144*d,.599,.247,.024,.146,.014,pearl,6,4);
    }
    bead(m,.087,.164,.31,.053,red);
  },
  carved_float(m) {
    m.group(0,.523,0,0,()=>{
      m.sweep([[-.639,.083,0,.016,teak],[-.439,.011,0,.199,wood],[-.216,0,0,.294,cedar],[.097,.031,0,.251],[.381,.037,0,.081]],12);
      for(const d of sides) {
        m.sweep([[.334,.025,0,.081,wood],[.481,d*.109,0,.085,red],[.608,.233*d,0,.021]],8);
        m.ellipsoid(-.364,.081,.242*d,.055,.061,.022,ink,9,5);
        for(let i=-1;i<=1;i++)m.sweep([[.104*i-.076,.156,.2*d,.021,jute],[.084+i*.118,0,.273*d,.022],[i*.118-.048,-.144,.204*d,.013]],6);
      }
      loop(m,0,.333,0,.084,.117,.029,wood,10);
      for(const d of sides)m.rod(0,.391,0,.076*d,.781,.061*d,.024,jute,6);
    },1,0,-.208);
  },
  brass_ship_bell(m){
    vessel(m,[[.199,.488,bronze],[.237,.516,gold],[.314,.48,copper],[.446,.368],[.893,.297,gold],
      [.962,.246,copper],[1.047,.117],[1.105,.133],[1.138,0]],24);
    ring(m,.363,.448,.019,gold);
    ring(m,.783,.319,.016,bronze);
    garland(m,.586,.36,sand,bronze,11);
    loop(m,0,1.212,0,.118,.144,.034,copper,14);
    m.rod(0,.086,0,0,.96,0,.037,bronze,8);
    bead(m,0,.139,0,.104,gold);
  },
};
function weave(m,trap){
  const n=trap?12:15;
  const radius=h=>trap?.182+.277*Math.sin(.456+2.5*h):.305+.201*h;
  const height=trap?1.119:.824;
  for(let i=0;i<n;i++){
    const a=i*tau/n,points=[];
    for(let j=0;j<=5;j++){
      const u=j/5,r=radius(u);
      points.push([Math.sin(a)*r,u*height+.031,Math.cos(a)*r,.021,wood]);
    }
    m.sweep(points,5);
  }
  for(let j=0;j<=12;j++){
    const u=j/12;
    ring(m,u*height+.041,radius(u),j%3?.019:.032,j%3?jute:cedar,n);
  }
  band(m,.026,radius(0),wood,.056,14);
  if(trap){
    vessel(m,[[1.043,.261,wood],[1.167,.226,jute],[1.172,.158],[.855,.044,teak],[.846,.019]],12);
    ring(m,.998,.373,.034,teak,14);
  }else{
    vessel(m,[[.043,.296,teak],[.779,.476],[.824,.478,ink],[.834,0]],15);
    for(let i=0;i<12;i++){
      const a=i*2.4,r=.339*Math.sqrt(i/12);
      m.group(Math.cos(a)*r,.876,Math.sin(a)*r,a,()=>m.block(0,0,0,.154,.157,.264,i%2?ink:0x473442,.039),1,a*.312);
    }
    hook(m,.809,.486,wood,.035);
  }
}
function figure(m,kind) {
  const cock=kind==='rooster',weight=kind==='weight';
  const c=weight?copper:cock?pearl:jade,crest=weight?gold:cock?red:sand;
  band(m,.067,.341,bronze,.12,13);
  band(m,.138,.294,weight?gold:c,.052,13);
  for(const d of sides)m.rod(d*.116,.156,.012,d*.108,.417,0,.037,crest,7);
  m.ellipsoid(0,.557,-.071,.334,.321,.396,c,13,7);
  m.curve([[0,.576,.116,.202,c],[0,.853,.257,.177],[0,1.008,.193,.166]],11);
  m.ellipsoid(0,1.038,.222,.194,.182,.178,c,13,7);
  m.sweep([[0,1.037,.317,.088,crest],[0,1.021,.442,.061],[0,.986,weight?.552:.612,.002]],8);
  for(const d of sides) {
    bead(m,d*.134,1.083,.319,.036,ink);
    for(let i=0;i<4;i++){
      const y=.676-.068*i;
      m.curve([[.204*d,y,.138,.07,c],[d*.326,y+.021,-.116,.073,weight?copper:cock?0x367563:0x39869f],
        [d*.253,y+.169,-.407-.054*i,.006,crest]],7);
    }
  }
  for(let i=-2;i<=2;i++){
    const h=Math.abs(i);
    m.curve([[.057*i,.638,-.235,.067,c],[.089*i,.826,-.469,.078,weight?gold:jade],
      [.068*i,(weight?.902:1.12)-h*.119,-.647,.007,weight?bronze:0x25607a]],7);
  }
  if(cock){
    for(let i=0;i<4;i++)bead(m,0,1.19+.053*Math.sin(i),.321-.072*i,.06,red);
    m.ellipsoid(0,.923,.378,.051,.08,.054,red,9,5);
  }else if(!weight) {
    for(let i=-1;i<=1;i++)m.rod(.046*i,1.132,.155,.087*i,1.38-.065*Math.abs(i),-.034,.049,crest,7);
    garland(m,.549,.349,gold,red,9);
  }
}

import { vessel,band,garland,ring,hook,bead,loop,stroke,shade,sides,tau,slate,
  pearl,gold,steel,silver,ink,wood,jute,red,jade,teak,celadon,copper,bronze,sand,cedar } from './craft.js';

export const tools={
  coconut_scraper(m){
    for(const d of sides)for(const f of sides){
      m.rod(d*.414,.037,.177*f,d*.338,.511,.117*f,.066,wood,7);
      m.rod(d*.368,.253,-.137,d*.368,.253,.137,.021,jute,6);
    }
    m.block(0,.516,0,.976,.127,.424,cedar,.041);
    m.block(-.392,.648,0,.146,.286,.137,teak,.041);
    m.rod(-.398,.711,0,-.622,.839,0,.047,slate,7);
    m.group(-.661,.857,0,0,()=>{
      m.ellipsoid(0,0,0,.155,.036,.113,steel,14,5);
      for(let i=0;i<8;i++){
        const a=i*.412+.137;
        m.sweep([[-.117*Math.sin(a),0,.103*Math.cos(a),.027,steel],[-.194*Math.sin(a),0,.146*Math.cos(a),.003,silver]],6);
      }
    },1,.479,-.573);
    for(let i=-2;i<=2;i++)bead(m,.135*i,.519,.208,.017,gold);
  },
  batu_giling(m){
    m.block(0,.133,0,1.073,.253,.778,slate,.081);
    m.block(0,.261,0,1.157,.166,.821,0x81818a,.073);
    for(const d of sides){
      m.block(0,.384,.372*d,1.096,.147,.077,steel,.03);
      for(let j=-2;j<=2;j++)bead(m,.182*j,.234,.41*d,.014,0xb3a8a4);
    }
    m.group(0,.518,.046,.116,()=>{
      m.rod(-.586,0,0,.593,0,0,.103,slate,12);
      m.rod(-.399,0,0,.398,0,0,.163,0x625e68,14);
      for(const d of sides)m.rod(.37*d,0,0,.411*d,0,0,.173,0x818188,12);
    });
  },
  stonemason_chisel(m){
    angle(m,()=>{
      m.frustum(0,.432,0,.067,.103,.521,steel,8);
      m.block(0,.112,0,.293,.199,.069,silver,.029);
      m.block(0,.205,0,.205,.11,.101,steel,.035);
      band(m,.716,.147,bronze,.095);
      vessel(m,[[.701,.102,wood],[.806,.149],[1.217,.125,teak],[1.299,.161],[1.386,.103],[1.386,0]],12);
      for(let i=0;i<4;i++)ring(m,.858+.043*i,.144,.011,jute,12);
    });
  },
  carved_net_shuttle(m){
    angle(m,()=>{
      for(const d of sides) {
        m.block(d*.136,.59,0,.066,1.163,.11,cedar,.026);
        m.rod(d*.137,1.143,0,d*.006,1.368,0,.039,wood,7);
      }
      m.sweep([[0,.345,0,.057,wood],[0,.931,0,.029],[0,1.154,0,.004]],8);
      m.block(0,.32,0,.296,.164,.11,wood,.023);
      for(let i=0;i<8;i++)m.group(0,.443+.049*i,0,0,()=>loop(m,0,0,0,.161,.087,.022,i%3?jute:bronze,12),1,1.571,.019);
      bead(m,0,.286,.053,.027,gold);
    });
  },
  celadon_mesh_gauge(m){
    for(const d of sides){
      m.block(.296*d,.594,0,.174,1.104,.168,celadon,.053);
      for(let i=1;i<=16;i++)m.box(d*(.353-(i%4?.011:.036)),.068+i*.061,.085,i%4?.041:.118,.013,.009,jade);
    }
    for(let i=0;i<5;i++){
      const h=[.084,.281,.517,.798,1.138][i];
      m.block(0,h,0,.681,.112,.156,celadon,.037);
    }
    hook(m,1.139,.157,jade,.027);
  },
  slate_tide_board(m){
    m.block(0,.631,0,.96,1.237,.126,slate,.043);
    for(const d of sides){
      m.box(.429*d,.637,.069,.024,1.123,.014,copper);
      m.box(0,.632+.548*d,.069,.897,.026,.015,copper);
    }
    for(let i=0;i<3;i++) {
      const h=.279+.183*i;
      const pts=[];
      for(let j=0;j<13;j++)pts.push([-.36+.06*j,h+.06*Math.sin(.731*j+i*.438),.074,.012,i===2?celadon:pearl]);
      m.curve(pts,5);
    }
    for(let i=0;i<4;i++)m.ellipsoid(-.282+.187*i,.956,.069,.063-.011*i,.069,.023,sand,9,4);
    for(let i=0;i<10;i++)m.box(-.34+.077*i,.421,.073,.008,.547,.009,0x7f8994);
  },
  nutmeg_grater(m){
    m.block(0,.519,0,.562,.948,.182,bronze,.05);
    m.block(0,.526,.117,.457,.846,.104,silver,.031);
    for(let i=-2;i<=2;i++)for(let j=0;j<7;j++) {
      const x=.081*i,y=.218+.103*j;
      m.ellipsoid(x,y,.172,.028,.03,.014,slate,7,4);
      m.box(x,y+.024,.187,.064,.026,.034,pearl);
    }
    hook(m,.959,.203,copper,.047);
    loop(m,0,1.234,0,.067,.084,.019,gold,11);
  },
  tally_stick(m){
    angle(m,()=>{
      m.block(0,.675,0,.175,1.334,.119,wood,.031);
      for(let i=0;i<16;i++) {
        const d=i%2?1:-1;
        if(i%5===4)m.rod(-.074,.206+.064*(i-4),.069,.072,.21+.064*i,.069,.015,teak,5);
        else m.box(d*.047,.21+.064*i,.053,.083,.021,.039,jute);
      }
      loop(m,0,1.312,0,.123,.114,.024,jute,14);
      for(let i=0;i<3;i++)ring(m,.083+.043*i,.094,.016,copper,9);
    });
  },
  mandai_kiln_peel(m){
    angle(m,()=>{
      m.rod(0,.099,0,0,1.367,0,.054,cedar,8);
      m.block(0,.326,0,.554,.551,.081,wood,.039);
      m.block(0,.129,0,.552,.244,.09,0x4a3030,.031);
      for(let i=-2;i<=2;i++)m.box(.106*i,.183,.041,.087,.214+.133*Math.cos(i*7.67),.014,ink);
      for(let i=0;i<4;i++)ring(m,1.133+.063*i,.055,.021,jute,10);
      bead(m,0,1.369,0,.073,teak);
    });
  },
  herb_mortar(m){
    vessel(m,[[.007,0,slate],[.016,.331],[.123,.348,0x909080],[.242,.283],[.448,.439],
      [.673,.52,slate],[.716,.521],[.754,.429,0x4a604d],[.51,.363],[.32,0]],16);
    garland(m,.394,.413,slate,jade,8);
    m.rod(.082,.407,0,-.462,1.207,0,.119,0x6f706a,10);
    m.ellipsoid(-.462,1.207,0,.137,.128,.132,slate,12,5);
    for(let i=-1;i<=1;i++){
      m.sweep([[.046,.52,0,.027,jade],[.146+.121*i,.691,.108*i,.084],[.203+.158*i,.83-.071*i,.144*i,.007,0x95c751]],6);
    }
  },
  bamboo_flute(m){
    angle(m,()=>{
      m.frustum(0,.7,0,.112,.098,1.38,0xe2a54b,12);
      for(let i=0;i<6;i++){
        m.ellipsoid(0,.339+.128*i,.104,.039,.044,.016,teak,9,5);
      }
      for(const d of sides)m.rod(.067*d,.009,.082,.059*d,1.364,.078,.005,sand,4);
      for(const y of [.06,.182,1.082,1.318]) {
        ring(m,y,.111,.017,red,12);ring(m,y+.031,.109,.009,teak,12);
      }
      m.ellipsoid(0,1.213,.095,.047,.063,.022,ink,9,4);
      band(m,1.394,.074,teak,.01);
    });
  },
  carved_walking_stick(m){
    m.frustum(0,.631,0,.044,.072,1.186,wood,10);
    m.curve([[0,1.168,0,.074,wood],[-.029,1.313,0,.09],[-.219,1.367,0,.083],[-.327,1.247,0,.063],[-.274,1.171,0,.036]],8);
    band(m,.112,.057,bronze,.158);
    const vine=[];
    for(let i=0;i<42;i++){
      const a=.465*i,h=.217+.022*i,x=.066*Math.sin(a),z=.068*Math.cos(a);
      vine.push([x,h,z,.013,jade]);
      if(!(i%5))m.sweep([[x,h,z,.013,jade],[x*1.812,h+.029,z*1.73,.04],[x*2.2,h+.064,z*1.987,.004,celadon]],6);
    }
    m.sweep(vine,6);
    ring(m,1.185,.077,.018,gold);
  },
  caulking_mallet(m){
    angle(m,()=>{
      m.frustum(0,.632,0,.081,.051,1.213,cedar,10);
      m.rod(-.413,1.104,0,.421,1.104,0,.203,wood,13);
      for(const d of sides){
        m.rod(.314*d,1.104,0,.355*d,1.104,0,.216,steel,13);
        m.rod(.414*d,1.104,0,.43*d,1.104,0,.171,sand,13);
      }
      for(let i=0;i<6;i++)ring(m,.119+i*.053,.081,.021,i%2?jute:teak,10);
    });
  },
};
function angle(m,draw){
  m.group(-.218,.041,0,0,draw,1,0,-.344);
}

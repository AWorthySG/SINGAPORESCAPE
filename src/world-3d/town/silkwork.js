// Cut on the broad tailor's form. fitJacket shapes all layers together on
// an A-Worthling so that lapels, straps and embroidery stay sewn on.
import {badge,bead,brass,gold,gleam,ink,leather,pearl,sides,steel,silver,tau} from '../../preview-3d/models/figure.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {flower,leaves} from '../../preview-3d/models/headwear.js';
import {shade} from '../creatures/shapes.js';

const red=0xda272c,navy=0x25345b,plum=0x622345,green=0x477021;
const table={
  // The repeated trades have different cuts, fastenings and accents.
  linen:'shopkeeper life_ah_huat town_kranji_iman town_ubin_siew town_temasek_ming town_rift_idris',
  mandarin:'jade_merchant rq_madam_tan rq_ah_peng town_chinatown_jia_min town_chinatown_hock town_chinatown_xiu town_kranji_jit homecoming_rq_madam_tan',
  petals:'museum_curator rq_zainab rq_rosnah rq_priya town_kampong_hana town_kampong_rani town_chinatown_aifong town_ubin_mariam town_marina_jolene town_rift_halimah town_ubin_aminah town_kranji_nasreen town_temasek_suraya town_transit_mala life_ubin_mum',
  epaulettes:'rq_wei_jie rq_hafiz rq_goh town_marina_maya town_changi_dev town_transit_arun rq_ranger_siti',
  storm:'rq_darren rq_diver_kai town_ubin_lina town_transit_suhana',
  tailored:'slayer_master skills_tutor rq_uncle_seng rq_rajoo rq_kumar rq_keeper_hui transit_mapmaker town_kampong_rahim town_marina_wei town_punggol_samir town_temasek_farah town_temasek_prakash town_changi_jasmine town_punggol_han town_chinatown_beng town_transit_daniel',
  ranger:'pest_officer transit_caretaker rq_ranger_boon rq_mei_ling rq_aisha rq_kamal rq_nadia town_punggol_elaine town_rift_yusuf',
  garden:'town_punggol_fen town_kranji_hoon town_transit_leena town_kampong_salma town_kampong_faris town_changi_adeline town_marina_celia life_auntie_kim homecoming_town_kampong_salma homecoming_life_auntie_kim',
  checks:'rq_osman town_kranji_muthu town_temasek_meiqi town_punggol_meena town_changi_noreen town_marina_imran',
  sailor:'farmer life_ubin_dad town_ubin_hassan town_ubin_salleh town_ubin_kenny',
  night:'rq_lin town_rift_linette town_rift_esme',
  pouch:'marina_high_roller fletcher event_merchant story_messenger',
  folds:'rq_monk transit_hawker life_faridah',
};
const tails=new Map();
for(const [k,list] of Object.entries(table))for(const id of list.split(' '))tails.set(id,k);
function at(a,y,v=0){
  const w=.468-.039*Math.min(1,Math.max(0,(.492-y)*4.6))+v;
  return [Math.sin(a)*w,y,Math.cos(a)*w*.942];
}
function edge(m,a,b,h,col,w=.009,offset=.007,n=22) {
  piping(m,t=>{
    const v=a+(b-a)*t;
    return at(v,h(v,t),offset);
  },m.coarse?n>>1:n,w,col,6);
}
function band(m,height,width,c,d=.019) {
  const pos=(u,v)=>at(u*tau,height+width*(v-.5),d+.006*Math.sin(v*Math.PI));
  sheet(m,pos,m.coarse?15:32,4,(_,v)=>shade(c,.842+.21*v));
  edge(m,0,tau,()=>height-.39*width,shade(c,1.245),.006,d+.006,27);
}
function pocket(m,a,h,col,tool=false){
  m.group(...at(a,h,.019),a,()=>{
    surface(m,finish.leather,()=>{
      m.block(0,0,.026,.204,.15,.086,shade(col,.65),.022);
      m.block(0,.053,.065,.209,.083,.032,col,.013);
      m.rod(-.076,.03,.084,.076,.03,.084,.006,shade(col,1.387),5);
      bead(m,0,.025,.089,.018,gold);
    });
    if(tool)for(const i of [-1,0,1]){
      m.group(i*.05,.081,.025,0,()=>{
        m.frustum(0,.081,0,.012,.012,.166,brass,8);
        m.frustum(0,.156,0,.02,.021,.051,i===1?red:steel,7);
      },1,0,-i*.216);
    }
  });
}
function collar(m,c) {
  for(const d of sides){
    const pt=(u,v)=>at(d*(.058+.565*u),.733+.064*u-v*(.087+.119*Math.sin(Math.PI*u)),.014+.027*v);
    sheet(m,pt,8,4,(u,v)=>shade(c,1.141-.123*v),d>0);
    piping(m,u=>pt(u,1),9,.011,shade(c,.705),5);
    piping(m,v=>pt(0,v),6,.012,shade(c,1.162),5);
  }
}
function skirt(m,top,base,c,hem,slack=.029){
  const flow=(u,v)=>at(tau*u,base+(top-base)*v,slack+(.026+.016*Math.sin(u*113.0973))*(1-v));
  sheet(m,flow,m.coarse?19:45,7,(u,v)=>shade(c,.921+.071*v+.048*Math.sin(u*113.0973)));
  piping(m,u=>flow(u,.024),36,.012,hem,5);
  return flow;
}
function stitching(m,flow,h,c,petals){
  const n=m.coarse?11:21;
  for(let j=0;j<n;j++){
    const u=j/n,a=u*tau;
    const v=h+(j%2?.043:0);
    m.group(...flow(u,v),a,()=>{
      if(petals&&j%2===0&&!m.coarse){
        for(let k=0;k<5;k++)m.group(0,0,.01,0,()=>{
          m.ellipsoid(0,.031,.008,.021,.032,.011,k%2?c:shade(c,1.13),6,3);
        },1,0,tau*k/5+a);
        bead(m,0,0,.021,.018,gleam);
      }else{
        badge(m,0,0,.008,.032,j%2?gold:c,petals?5:4);
        if(!m.coarse)bead(m,0,0,.018,.011,pearl);
      }
    });
  }
}
function smock(m,c,edgeColour,token) {
  const front=(u,v)=>{
    const angle=(u-.5)*(2.331-.906*easeTop(v));
    return at(angle,.197+.473*v-.027*Math.sin(u*Math.PI)*v,.029+.038*(1-v)+.009*Math.cos(19*u)*(1-v));
  };
  sheet(m,front,20,10,(u,v)=>shade(c,.936+.056*v+.049*Math.cos(19*u)));
  for(const v of [.041,.967])piping(m,u=>front(u,v),21,.011,edgeColour,5);
  for(const d of sides){
    piping(m,v=>front(d<0?0:1,v),12,.009,shade(c,.754),5);
    m.curve([[d*.212,.627,.401,.022,c],[d*.254,.713,.372,.028],
      [d*.259,.786,.289,.029],[d*.261,.792,.193,.028]],6);
  }
  const pocket=(u,v)=>{
    const p=front(.246+.508*u,.162+.341*v);
    return [p[0]*1.031,p[1]-.024*Math.sin(Math.PI*u),p[2]*1.038];
  };
  sheet(m,pocket,12,4,shade(c,.886));
  piping(m,u=>pocket(u,.969),11,.008,edgeColour,5);
  if(token==='linen') {
    const seam=u=>piping(m,v=>pocket(u,v),7,.006,edgeColour,5);
    seam(.288);seam(.713);
  }else{
    leaves(m,0,.372,.502,.54);
    m.curve([[0,.295,.497,.006,green],[.007,.337,.499,.011],[0,.404,.492,.007]],6);
  }
}
function easeTop(t){
  const u=Math.max(0,t-.486)*1.946;
  return u*u*(3-2*u);
}
function harness(m,c,dir){
  const cross=(u,v)=>at(u*tau,.563+dir*.164*Math.sin(u*tau)+.065*(v-.5),.034);
  sheet(m,cross,31,4,c);
  for(const v of [.061,.942])piping(m,u=>cross(u,v),33,.006,shade(c,1.317),4);
  m.group(...cross(.08,.5),.49,()=>{
    m.block(0,0,.013,.054,.076,.013,gold,.006);
    m.block(0,0,.022,.03,.057,.011,shade(c,.71),.005);
  },1,0,.311*dir);
}
function quilt(m){
  // Continuous baffles keep the body round through a punch. The old
  // separate pads could turn into three disconnected bulges at the hip.
  for(let j=0;j<3;j++)for(const d of sides){
    const point=(u,v)=>{
      const a=d*(.071+3.07*u);
      return at(a,.279+.157*(j+v)+.018*Math.sin(a*3),.006+.032*Math.sin(v*Math.PI));
    };
    sheet(m,point,17,7,(u,v)=>shade(0xe35227,.796+.202*Math.sin(2.941*v)+.05*v),d<0);
    piping(m,u=>point(u,.006),17,.011,0x95341f,6);
  }
  for(const d of sides)m.curve([[.028*d,.287,.417,.018,0x7d2c24],
    [.032*d,.459,.446,.021],[.033*d,.622,.451,.021],[.029*d,.765,.451,.017]],7);
}
export function hired(m,s) {
  if(s.trade==='fists')quilt(m);
  if(s.trade==='sword'){
    collar(m,shade(s.cloth,.753));
    band(m,.381,.107,0x603027,.032);
    pocket(m,-.671,.354,0xa65329);
    m.block(0,.378,.469,.131,.091,.036,steel,.012);
    m.block(0,.381,.491,.096,.056,.016,leather,.007);
  }
  if(s.trade==='spear'){
    const form=skirt(m,.679,.209,0x335ea5,silver);
    for(const k of [.144,.22])piping(m,u=>form(u,k),34,.008,0x7babe1,5);
    for(const d of sides)piping(m,v=>form(d<0?.927:.073,v),11,.013,silver,5);
    band(m,.409,.083,leather,.046);
    m.group(0,.593,.479,0,()=>badge(m,0,0,0,.076,silver,5));
    m.block(0,.403,.491,.102,.084,.039,brass,.011);
    m.block(0,.403,.517,.069,.046,.016,leather,.008);
  }
}

export function trimmings(m,s){
  const {id,cloth:c,trim:t}=s;
  const cut=tails.get(id);
  if(id.startsWith('mercenary_')||s.guard)return hired(m,s);
  if(cut==='mandarin'){
    const flow=skirt(m,.63,.188,c,shade(t,.875));
    for(const v of [.087,.966])piping(m,u=>flow(u,v),32,.008,t,5);
    edge(m,.048,.048,(a,u)=>.224+.501*u,t,.011,.073);
    for(const y of [.321,.45,.573,.684]){
      m.curve([[-.117,y,.456,.013,t],[0,y,.491,.015],[.121,y,.451,.011]],6);
      for(const d of sides)m.ellipsoid(.109*d,y,.466,.034,.021,.023,gold,8,5);
    }
  }else if(cut==='petals'){
    const flow=skirt(m,.588,.169,c,t);
    stitching(m,flow,.216,t,true);
    for(const d of sides){
      const point=(u,v)=>at(d*(.015+u*1.479),.589+.164*v-.17*u*u,.042-.029*v);
      sheet(m,point,14,5,(u,v)=>shade(c,1.012+.113*v),d<0);
      piping(m,u=>point(u,.03),14,.009,t,5);
      piping(m,v=>point(.01,v),7,.008,t,5);
    }
    if(id==='museum_curator')collar(m,pearl);
    else flower(m,-.106,.661,.457,.054,shade(t,1.049));
  }else if(cut==='epaulettes'){
    collar(m,shade(c,.781));
    for(const d of sides){
      m.group(d*.36,.774,.123,d*.57,()=>{
        m.block(0,0,0,.138,.055,.194,shade(c,.581),.019);
        for(let i=0;i<3;i++)m.rod(-.062,.027,.067-i*.042,.062,.027,.067-i*.042,.009,gold,5);
      },1,0,-d*.325);
      for(let i=0;i<3;i++)bead(m,...at(.271*d,.451+.087*i,.032),.023,gold);
    }
  }else if(cut==='tailored'||cut==='ranger'){
    collar(m,id==='rq_uncle_seng'?pearl:shade(c,.874));
    edge(m,.092,.092,(a,u)=>.283+.396*u,shade(c,.648),.009,.014);
    for(let j=0;j<4;j++)bead(m,...at(.033,.318+.086*j,.011),.018,id==='town_chinatown_beng'?pearl:gold);
    if(cut==='ranger')harness(m,id==='rq_kamal'?leather:0x6c491d,-1);
    if(['town_rift_idris','town_punggol_samir','town_marina_wei','town_chinatown_beng'].includes(id))pocket(m,-.828,.417,leather,true);
  }else if(cut==='linen'||cut==='garden'){
    const shirt=id==='shopkeeper'?0xe59b42:id==='life_ah_huat'?pearl:id==='town_kranji_iman'||id==='town_transit_leena'?0x3e833d:
      id==='town_temasek_ming'||id==='town_rift_idris'?0x9e452c:id==='town_changi_adeline'?0x5a8f71:t;
    smock(m,shirt,cut==='linen'?shade(shirt,.671):0xffe2a4,cut);
    if(id==='town_rift_idris')pocket(m,-1.204,.421,leather,true);
  }else if(cut==='sailor'){
    for(let j=0;j<3;j++)band(m,.329+j*.13,.063,id==='farmer'?0x3470ac:j===1?t:pearl);
    collar(m,shade(c,.758));
    if(id!=='farmer')pocket(m,-1.032,.386,leather);
  }else if(cut==='storm'){
    for(let j=0;j<2;j++)band(m,.43+j*.19,.049,id==='rq_darren'?gold:id==='rq_diver_kai'?silver:pearl);
    edge(m,0,0,(_,v)=>.292+.462*v,ink,.014,.041);
    m.block(0,.678,.483,.039,.078,.024,silver,.009);
  }else if(cut==='night'){
    const flow=skirt(m,.609,.143,c,t,.042);
    stitching(m,flow,.17,gleam,false);
    for(let j=0;j<8;j++){
      const a=tau*j/8;
      m.group(...flow(j/8,.538+.118*Math.cos(7*j)),a,()=>badge(m,0,0,0,.041,gold,4));
    }
  }else if(cut==='checks'){
    const colour=id==='town_punggol_meena'||id==='town_changi_noreen'?green:c;
    const f=skirt(m,.51,.18,colour,t);
    for(let j=0;j<28;j++)piping(m,v=>f(j/28,v),6,.008,j%2?shade(colour,.63):t,4);
    for(let j=0;j<5;j++)piping(m,u=>f(u,(j+.5)/5),31,.006,j%2?t:pearl,4);
  }else if(cut==='folds'){
    const isMonk=s.id==='rq_monk';
    const flow=skirt(m,.641,.178,c,t,.027);
    for(let j=0;j<4;j++){
      const fold=u=>flow(u,(.148+j*.174)+.118*Math.sin(tau*u));
      piping(m,fold,31,.026,shade(c,.741),7);
    }
    harness(m,isMonk?0xffa51d:t,1);
  }else if(cut==='pouch'){
    if(s.trade!=='letter')harness(m,id==='marina_high_roller'?gold:leather,1);
    if(id==='marina_high_roller'){
      for(let j=-3;j<=3;j++){
        const a=j*.264;
        m.group(...at(a,.673-.109*Math.cos(a),.048),a,()=>bead(m,0,0,0,.031,gold));
      }
    }
  }
}

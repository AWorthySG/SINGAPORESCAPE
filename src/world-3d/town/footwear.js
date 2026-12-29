import {finish,surface} from '../../preview-3d/surfaces.js';
import {bead,brass,gleam,gold,ink,leather,rigid,sides,skin,tau} from '../../preview-3d/models/figure.js';
import {piping,sheet} from '../../preview-3d/modelling.js';
import {shade} from '../creatures/shapes.js';

// Keep the foot pivot at ankle height. The tread rolls up at the toe and
// the heel narrows towards the back. Work boots have a separate toe cap.
const sandals=new Set(['paddle','buns','tea','satay','bell','soup','parcels','cloth']);
const dress=new Set(['spices','cakes','vase','mee']);
function kind(s){
  if(s.id.startsWith('watch_'))return s.trade==='blade'?'scout':s.trade==='hook'?'deck':'watch';
  if(sandals.has(s.trade))return 'sandal';
  if(dress.has(s.trade))return 'slip';
  if(s.trade==='castnet')return 'rubber';
  if(s.trade==='cable'||s.trade==='wrench'||s.trade==='ingot')return 'forge';
  if(['wok','tarik','toolbox','palette'].includes(s.trade))return 'lace';
  return 'hike';
}

// Match the portrait. Bare A-Worthlings keep the small ivory slippers.
// The other residents wear the shoes for their particular trade.
const street={
  slip:'town_changi_adeline town_kranji_hoon town_chinatown_aifong town_punggol_fen town_ubin_siew town_marina_celia town_kampong_salma museum_curator town_changi_dev town_temasek_farah rq_kumar rq_priya town_punggol_han town_chinatown_jia_min town_kranji_jit town_marina_jolene town_transit_leena town_rift_linette rq_madam_tan homecoming_rq_madam_tan town_ubin_aminah rq_zainab town_transit_mala town_ubin_mariam town_marina_maya town_punggol_meena town_temasek_meiqi town_temasek_ming town_kranji_muthu town_kranji_nasreen town_changi_noreen town_kampong_hana town_kranji_iman town_kampong_rani homecoming_town_kampong_salma town_temasek_suraya town_changi_suresh town_chinatown_xiu',
  hike:'rq_mei_ling town_punggol_elaine town_kampong_faris town_rift_halimah marina_high_roller town_marina_imran town_changi_jasmine rq_keeper_hui transit_caretaker moral_old_fisherman rq_osman town_ubin_hassan town_ubin_salleh town_temasek_prakash rq_ranger_boon rq_ranger_siti rq_kamal town_marina_wei town_rift_yusuf rq_aisha',
  watch:'town_transit_arun skills_tutor rq_wei_jie rq_hafiz rq_goh jade_merchant moral_wounded_scout',
  forge:'town_transit_daniel town_rift_idris rq_rajoo pest_officer town_kampong_rahim town_punggol_samir',
  deck:'rq_diver_kai rq_nadia fletcher homecoming_villager life_pagoda_keeper rq_lin',
  lace:'town_chinatown_beng life_ubin_dad town_ubin_kenny',
  rubber:'town_ubin_lina',
  lemon:'town_transit_suhana',
  sandal:'rq_uncle_seng',
};
const shoesByName=new Map();
for(const [type,ids] of Object.entries(street))for(const id of ids.split(' '))shoesByName.set(id,type);
export const footwearFor=id=>shoesByName.get(id);

function openShoe(m,s,sole,c){
  const colour=s.skin||skin;
  const band=s.trade==='paddle'||s.trade==='buns'?s.trim:c;
  surface(m,finish.skin,()=>{
    m.lathe([[-.061,.094,.133,colour,.032],[-.05,.104,.144,colour,.035],
      [-.028,.101,.132,colour,.028],[-.003,.094,.108,colour,.008],
      [.029,.079,.084,colour,-.012],[.078,.074,.079,colour,-.021],
      [.119,.082,.08,colour,-.007]],m.coarse?9:17,true);
    if(!m.coarse)for(let j=-2;j<=2;j++){
      const x=j*.036;
      m.ellipsoid(x,-.039,.157-.008*j*j,.021,.019,.034,colour,8,4);
    }
  });
  for(const d of sides){
    const bandAt=(u,v)=>{
      const a=(u-.5)*Math.PI;
      return [.111*Math.sin(a),-.054+.083*Math.cos(a)+.01*d,
        .079+d*.065*Math.sin(a)+.046*(v-.5)];
    };
    sheet(m,bandAt,m.coarse?7:13,2,(u,v)=>shade(band,.83+.249*v));
    if(!m.coarse)piping(m,u=>bandAt(u,.893),12,.004,shade(band,1.42),5);
  }
  if(!m.coarse){
    const heel=(u,v)=>[.089*Math.sin((u-.5)*3.86),-.009+.034*v,
      -.021-.101*Math.cos((u-.5)*3.86)];
    sheet(m,heel,13,2,sole);
    for(const d of sides)bead(m,.087*d,.003,.014,.011,brass);
  }
}
function shoe(m,s,k){
  const duty=k==='watch'||k==='scout'||k==='deck';
  const low=k==='slip',light=k==='sandal';
  const sea=k==='rubber'||k==='lemon',steel=k==='forge';
  const c=k==='lemon'?0xf8aa0e:sea?0x654b2c:k==='scout'?0x532d37:k==='deck'?0x62382b:duty?0x302636:
    low?s.id==='town_transit_leena'?0xb6173c:0x41253a:steel?0x42313a:k==='hike'?0x522f2b:leather;
  const sole=shade(c,.59),welt=light?0xb26732:shade(c,1.184);
  const trim=sea?0xb88445:low?s.trim:duty?gold:steel?0xf3b044:0xe8a366;
  const h=light?-.061:-.048;
  const n=m.coarse?10:19;
  m.lathe([[-.087,.095,.146,ink,.038],[-.082,.113,.166,ink,.044],
    [h-.009,.119,.169,sole,.043],[h,.119,.169,welt,.043],[h+.009,.111,.158,sole,.042],
    [h+.009,0,0]],n,true);
  if(light)return openShoe(m,s,sole,c);
  const ankle=low?.027:sea?.157:duty?.136:.117;
  const foot=(u,v,r=0)=>{
    const a=u*tau,t=v*Math.PI*.5,d=Math.cos(t),front=Math.cos(a);
    const toe=Math.max(0,front);
    const width=.093+.016*d+.008*toe+.002*Math.sin(v*9.8);
    const length=.089+.072*d,offset=-.018+.059*d;
    return [Math.sin(a)*(width+r),h+.116*Math.sin(t)-.021*toe*toe,
      offset+front*(length+r)];
  };
  sheet(m,foot,n,m.coarse?4:9,(u,v)=>shade(c,.853+.285*v+.053*Math.cos(tau*u*2)));
  if(low){
    surface(m,finish.skin,()=>m.ellipsoid(0,.081,-.019,.083,.064,.084,(s.skin||skin),11,6));
    m.ellipsoid(0,.05,.097,.041,.018,.043,trim,9,4);
    bead(m,0,.064,.116,.015,gold);
  }else {
    const stripe=sea?0x88602b:trim;
    m.lathe([[.031,.094,.088,sole,-.016],[.06,.098,.095,c,-.019],
      [ankle-.042,.103,.102,c,-.022],[ankle-.031,.105,.106,stripe,-.022],
      [ankle-.014,.107,.107,shade(stripe,.918),-.019],[ankle,.103,.105,sole,-.021],
      [ankle+.007,.083,.081,c,-.021]],n,true);
    if(m.coarse)return;
    if(k==='lace'||steel){
      for(let j=0;j<3;j++) {
        const t=.349+j*.179;
        for(const d of sides){
          const edge=d*.087;
          const at=(r)=>foot(edge*(r*2-1),t+r*.176,.008);
          piping(m,at,7,.0054,trim,5);
          bead(m,...at(0),.008,brass);
        }
      }
    }else if(!sea){
      for(const d of sides){
        m.group(d*.101,ankle-.019,.011,d*1.164,()=>{
          m.block(0,0,0,.05,.041,.011,brass,.008);
          m.block(0,0,.006,.043,.033,.009,gold,.006);
          m.block(0,0,.013,.026,.018,.004,sole,.003);
        });
      }
    }
    if(duty||steel){
      const cap=(u,v)=>foot((u-.5)*.379,v*(.168+.317*Math.sin(Math.PI*u)),.005);
      sheet(m,cap,13,4,(u,v)=>shade(c,.884+v*.253));
      piping(m,u=>cap(u,1),13,.0051,duty?brass:sole,5);
      if(duty)bead(m,0,.027,.15,.011,gleam);
    }
  }
  if(!m.coarse&&!sea)for(let j=0;j<21;j++){
    const at=t=>foot((j+.679*t)/21,.065,.006);
    piping(m,at,2,.0027,shade(trim,.746),4);
  }
}
export function shoes(m,s,k=kind(s)){
  const key='port/shoe/'+k+(k==='slip'||k==='sandal'?'/'+s.id:'');
  rigid(m,key,b=>surface(b,finish.leather,()=>shoe(b,s,k)),m.coarse);
}

import {finish as F,surface,illuminated} from '../../preview-3d/surfaces.js';
import {facing,mix,courses} from '../../preview-3d/carpentry.js';
import {sides,cream,white,slate,steel,teak,wood,brass,gold,navy,jade,red,sand} from '../ports/masonry.js';
import {letters} from './letters.js';

const signs={meal:'FOOD',market:'MARKET',gem:'GEMS',spices:'SPICES',cloth:'TEXTILES',fruit:'PRODUCE',
  fish:'SEAFOOD',gold:'GOLD',noodles:'NOODLES',satay:'SATAY',drinks:'DRINKS'};

// Canted enamel fascia. The name is visible from the footpath and from
// above the stall. It stays with the stall when the shutters are drawn.
function nameplate(m,text,c,lod) {
  const tint=mix(c,0x1b2235,.532);
  m.group(0,1.754,.186,0,()=>{
    surface(m,F.glaze,()=>{
      if(!lod)courses(m,0,0,[[-.143,1.331,.083,.042,brass],[-.098,1.388,.106,.042,cream],
        [.097,1.388,.106,.042,tint],[.137,1.326,.087,.041,cream]],2);
      else m.box(0,0,0,1.339,.279,.079,cream);
      facing(m,0,0,.056,1.301,.244,tint);
      facing(m,0,0,.059,1.273,.222,cream);
      letters(m,0,-.004,.068,1.142,.187,text,tint);
      if(!lod)for(const s of sides)facing(m,s*.609,0,.069,.024,.097,brass);
    });
  },1,-.846);
  for(const d of sides)m.rod(d*.519,1.632,.144,d*.519,1.732,.165,.024,brass,5);
}

function fret(m,x,z,c){
  m.group(x,.428,z,0,()=>{
    const d=mix(c,navy,.362);
    const pt=(i,r,y)=>[.092*r*Math.sin(i*.7854),.117*r*Math.cos(i*.7854),y];
    for(let i=0;i<8;i++){
      m.tri(pt(i,1,0),pt(i+1,1,0),[0,0,.018],i%2?d:c);
      m.tri(pt(i,.807,.006),pt(i+1,.807,.006),[0,0,.022],i%2?sand:cream);
      m.tri(pt(i,.61,.015),pt(i+1,.61,.015),pt(i+.5,.173,.024),d);
    }
  });
}

function menu(m,c) {
  // Printed price strips beside the counter, facing both queue and seller.
  m.box(0,0,0,.386,.449,.036,wood);
  for(const d of sides)m.group(0,0,d*.021,d===1?0:Math.PI,()=>{
    facing(m,0,0,0,.353,.419,cream);
    facing(m,0,.144,.006,.319,.079,c);
    for(let i=0;i<3;i++){
      const y=.046-.089*i;
      facing(m,-.034,y,.006,.198-.037*i,.022,slate);
      facing(m,.119,y,.006,.048,.037,i===1?gold:c);
    }
  });
}

export function kioskTrim(m,kind,c,lod,empty){
  const iron=kind==='fish'||kind==='satay',sign=signs[kind];
  const dark=iron?slate:teak,warm=iron?steel:brass;
  if(sign)nameplate(m,sign,c,lod);
  if(lod)return;
  for(const d of sides){
    // Retractable awning arms and a rail under the front hem.
    const x=d*.748;
    m.rod(x,1.162,-.167,x,1.428,.39,.021,warm,5);
    m.rod(x,1.682,-.186,x,1.428,.389,.017,dark,5);
    m.rod(x,.852,-.193,x,1.662,-.193,.052,warm,6);
    m.box(0,.645,d*.415,1.521,.043,.031,warm);
    m.box(0,.214,d*.415,1.521,.042,.031,warm);
    if(!empty&&!iron)m.group(0,0,d*.417,d<0?Math.PI:0,()=>{
      for(let i=-1;i<=1;i++)fret(m,i*.397,0,c);
    });
  }
  surface(m,illuminated.strip,()=>m.box(0,1.411,.399,1.526,.03,.052,0xffdf96));
  if(kind!=='hawker'){
    m.box(0,1.641,-.218,1.495,.111,.071,wood);
    m.box(0,1.058,-.253,1.443,.077,.06,dark);
    for(let i=0;i<4;i++)m.box(0,1.292+i*.081,-.24,1.421,.068,.061,i%2?sand:wood);
    if(!empty)m.group(.517,1.279,-.156,-.061,()=>menu(m,mix(c,navy,.281)));
  }
}

export function stockpot(m,x,z,c,lod) {
  m.group(x,.809,z,0,()=>{
    surface(m,F.zinc,()=>{
      m.lathe([[0,.214,.213,slate],[.052,.249,.249,c],[.273,.259,.259,c],[.284,.267,.267,steel],
        [.314,.268,.268,white],[.337,.279,.279,cream],[.347,.268,.268,steel],[.347,.246,.246,slate],
        [.318,.243,.243,0xc34021],[.32,0,0,0xf29432]],lod?9:15,true,true);
      for(const d of sides)m.sweep([[.217*d,.249,0,.024,steel],[.308*d,.271,0,.026,teak],
        [.346*d,.226,0,.032,teak],[.237*d,.196,0,.023,steel]],6);
    });
    if(lod)return;
    m.rod(.054,.338,.093,.212,.649,.112,.019,teak,6);
    m.ellipsoid(.055,.345,.081,.072,.027,.053,wood,7,4);
    for(let i=0;i<9;i++){
      const a=i*2.39,r=i%2?.113:.188;
      m.ellipsoid(Math.sin(a)*r,.336,Math.cos(a)*r,.031,.021,.044,[red,jade,gold,cream][i%4],6,4);
    }
  });
}

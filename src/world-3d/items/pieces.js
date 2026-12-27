import {brass,teak,jute,bead,loop,pearl,stroke,hoop,slate,glass,sides,gold,pine,shade,badge,ink,wood,seedOf} from './materials.js';

// Fragments from the 18 archaeology sites. Follow the *fragment*, not the
// parent relic — the needle is not a second copy of the net, for instance.
export function part(m,name,c){
  const seed=seedOf(name);
  if(/foil|sprue|wedge|dowel|handle|tang|rivet|pin$/.test(name)){
    if(/foil/.test(name)){
      for(let j=0;j<3;j++)m.group(0,.104+j*.137,0,.458*j,()=>{
        m.block(0,0,0,.538,.033,.461,gold,.008);
        m.rod(.252,.025,-.189,.252,.025,.201,.047,brass,8);
      });
    }else{
      const handle=/handle|dowel/.test(name);
      const r=handle?.094:.054;
      const bent=/tang|sprue/.test(name);
      m.group(-.091,.051,0,0,()=>{
        if(/wedge/.test(name)){
          for(const d of sides)m.tri([d*.113,0,0],[d*.134,.576,.153],[d*.134,.576,-.153],wood);
          for(const d of sides)m.quad([-.113,0,0],[.113,0,0],[.134,.576,d*.153],[-.134,.576,d*.153],shade(wood,d>0?1.27:.793));
          m.box(0,.576,0,.268,.022,.306,c);
        }else {
          m.sweep([[0,0,0,.027,c],[0,.269,0,r],[bent?-.126:0,.586,0,r]]);
          m.frustum(bent?-.126:0,.587,0,.157,.121,.081,shade(c,1.202));
          if(handle)for(let k=0;k<6;k++)m.frustum(0,.343+.039*k,0,.096,.093,.021,jute);
          if(/rivet/.test(name))m.frustum(0,.091,0,.083,.077,.092,brass,8);
        }
      },1,.115,-.397);
    }
    return true;
  }
  if(/bezel|lens|chain link|cash|bead blank|shell disc|flask loop|gauge chip|tin lid/.test(name)){
    const pierced=/cash|lens|bezel|chain|loop|disc/.test(name);
    if(!pierced){
      m.rod(0,.413,-.047,0,.413,.061,.334,c,12);
      m.rod(0,.413,.064,0,.413,.087,.222,shade(c,1.372),11);
      m.rod(0,.413,.082,0,.413,.101,.048,slate,8);
    }
    if(name.includes('cash')){
      for(const d of sides){
        m.block(.141*d,.416,0,.151,.493,.075,brass);
        m.block(0,.41+.162*d,0,.216,.184,.081,brass);
        m.box(d*.151,.409,.057,.046,.094,.033,teak);
      }
    }
    const looped=/chain|loop/.test(name);
    loop(m,0,.404,0,looped?.212:.327,.321,looped?.062:.047,c,looped?12:16);
    if(/bezel|disc/.test(name))for(let j=0;j<12;j++){
      const a=j*.523599;
      m.rod(.279*Math.cos(a),.404+.279*Math.sin(a),0,.332*Math.cos(a),.404+.332*Math.sin(a),0,.024,j%3?brass:gold,5);
    }
    if(name.includes('lens'))m.ellipsoid(-.131,.613,.054,.057,.051,.044,glass,7,3);
    return true;
  }
  if(/latch|clasp|hinge|clip|hook|ferrule/.test(name)){
    const hook=name.includes('hook');
    if(hook){
      m.curve([[-.083,.673,0,.043,c],[-.083,.311,0,.047],[-.057,.121,0,.053],[.147,.097,0,.051],[.248,.208,0,.039],[.212,.298,0,.003]]);
      loop(m,-.083,.728,0,.084,.086,.031,brass,9);
    }else if(/hinge/.test(name)){
      for(const d of sides){
        m.block(d*.171,.371,0,.279,.445,.071,wood,.022);
        for(const k of sides)bead(m,d*.182,.371+.147*k,.056,.043,gold);
      }
      for(let j=0;j<4;j++)m.frustum(0,.185+j*.126,0,.055,.055,.119,j%2?c:brass,8);
    }else if(/ferrule/.test(name)){
      m.frustum(0,.348,0,.219,.162,.481,c,10);
      for(const y of [.128,.229,.437,.555])hoop(m,0,y,0,.232-.096*y,.022,brass,10);
      m.frustum(0,.601,0,.122,.122,.041,teak,10);
      badge(m,0,.348,.207,.119,pearl,5);
    }else{
      const w=name.includes('clip')?.147:.261;
      stroke(m,[[-w,.293,0],[-w,.656,0],[w,.656,0],[w,.271,0]],.041,brass,6,true);
      m.rod(0,.617,.027,0,.211,.074,.028,slate,6);
      m.block(0,.241,0,2*w+.063,.193,.111,c);
      m.rod(-w,.174,.011,w,.174,.011,.038,gold);
      badge(m,0,.239,.079,.097,brass,(seed%3)+4);
    }
    return true;
  }
  if(/binding|wrapping|cord/.test(name)){
    const wrap=name.includes('wrapping');
    for(let j=0;j<5;j++)m.group(0,.117+j*.089,0,j*.326,()=>{
      if(wrap)m.block(0,0,0,.572,.093,.423,shade(jute,1+.083*(j%2)));
      else hoop(m,0,0,0,.264+.019*Math.cos(j),.05,j%2?c:teak,12);
    });
    m.curve([[0,.536,0,.038,wood],[.073,.493,.289,.041],[.159,.166,.338,.033],[.373,.094,.341,.023]]);
    return true;
  }
  if(/mouthpiece|spout|chime clapper|clapper pin|pointer/.test(name)){
    if(/spout/.test(name)){
      m.curve([[-.148,.083,0,.163,c],[-.201,.304,0,.113],[-.091,.518,.031,.086],[.176,.604,0,.078],[.273,.766,0,.09]]);
      m.rod(.236,.711,0,.281,.785,0,.117,pearl,10);
      m.rod(.281,.785,0,.289,.796,0,.081,pine,10);
    }else if(/pointer/.test(name)){
      m.rod(-.123,.122,0,.229,.729,0,.031,brass,6);
      loop(m,-.123,.122,0,.095,.092,.032,c,11);
      m.tri([.117,.607,.023],[.29,.898,.023],[.294,.596,.023],gold);
      bead(m,.223,.688,0,.046,teak);
    }else if(/mouthpiece/.test(name)){
      m.frustum(0,.384,0,.122,.091,.691,wood,10);
      for(const y of [.123,.487,.632])hoop(m,0,y,0,.127-y*.033,.018,brass,10);
      m.rod(0,.327,.086,0,.327,.112,.036,teak,7);
      m.block(0,.762,.011,.172,.119,.119,teak);
    }else{
      loop(m,0,.778,0,.089,.091,.029,c,9);
      m.frustum(0,.526,0,.042,.043,.36,brass);
      m.ellipsoid(0,.233,0,.179,.198,.164,c,9,6);
      m.frustum(0,.248,0,.194,.194,.048,brass,10);
    }
    return true;
  }
  if(/vent|grater|tally|gauge scale|shuttle/.test(name)){
    const slits=/vent/.test(name),grater=name.includes('grater');
    const narrow=/gauge|shuttle/.test(name);
    const w=narrow?.215:.532,h=narrow?.772:.538;
    m.block(0,.426,0,w,h,.093,c,.032);
    if(grater){
      for(let j=-2;j<=2;j++)for(let i=-1;i<=1;i++)
        m.sweep([[i*.153,.416+j*.094,.047,.049,slate],[i*.153,.433+j*.094,.133,.016,pearl]],5);
    }else if(name.includes('shuttle')){
      m.box(0,.627,.051,.102,.203,.032,teak);
      m.rod(0,.487,.068,0,.656,.068,.019,brass,6);
      for(let j=0;j<4;j++)m.box(0,.191+j*.049,0,.26,.026,.114,jute);
    }else for(let j=0;j<7;j++){
      const len=slits?w*.79:w*(j%3?.28:.621);
      m.box(slits?0:(len-w)*.49,.426+(j-3)*h*.12,.058,len,slits?.033:.019,.024,slits?ink:teak);
    }
    return true;
  }
  if(/finial|pin head|comb|foot$/.test(name)){
    const jade=name.includes('jade');
    m.frustum(0,.174,0,jade?.032:.218,jade?.032:.123,.289,jade?gold:c,10);
    m.frustum(0,.338,0,.177,.177,.054,brass,10);
    if(name.includes('comb'))for(let j=-1;j<=1;j++){
      m.ellipsoid(.147*j,.47+.06*(j===0),0,.113,.183,.088,c,8,4);
    }else{
      m.ellipsoid(0,.49,0,.151,.171,.154,c,9,6);
      if(name.includes('finial'))for(let j=0;j<7;j++)m.group(0,.356,0,.8976*j,()=>{
        m.sweep([[0,0,.041,.054,c],[0,.116,.113,.084],[0,.247,.183,.006]]);
      });
    }
    return true;
  }
  if(/net-sinker|balance weight|float/.test(name)){
    const weight=name.includes('weight');
    m.frustum(0,.241,0,.347,.241,.322,weight?brass:c,9);
    m.frustum(0,.411,0,.223,.211,.048,weight?teak:jute,9);
    if(weight)loop(m,0,.446,0,.144,.177,.043,brass,11);
    else m.frustum(0,.444,0,.073,.073,.038,teak,9);
    return true;
  }
  return false;
}

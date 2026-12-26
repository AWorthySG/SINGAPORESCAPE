import {plumage} from './lures.js';
import {ink,shade,seedOf,bead,loop,hoop,badge,pearl,sides,tau,teak,cedar,jute,red,
  sky,glass,gold,amber,grape,slate,jade,pine,tone} from './materials.js';

export function tuft(m,id,c=tone(id,0xfdebd5),small=false){
  const s=seedOf(id);
  const fluffy=/wool|fluff|fleece|angora|down/.test(id);
  const n=fluffy?9:12;
  for(let j=0;j<n;j++){
    const a=tau*j/n;
    const k=j%3===0?1.126:.826;
    const x=Math.sin(a)*.221,z=Math.cos(a)*.212;
    const h=.256+((s+j)%4)*.076;
    if(fluffy){
      m.ellipsoid(x,h*.496,z,.187*k,.201*k,.196*k,shade(c,.798+.042*(j%7)),8,5);
      if(j%2===0)loop(m,x,h*.498,z+.158,.052,.06,.021,shade(c,.785),8);
    }else {
      m.curve([[x*.19,.169,z*.19,.079,shade(c,.667)],[x*.737,h*.698,z*.737,.103,c],
        [x,h+.04,z,.077,shade(c,1.162)],[x*.916+.079,h+.292,z*.917,.006]],6);
    }
  }
  if(fluffy)m.ellipsoid(0,.343,0,.285,.229,.257,c,8,6);
  else{
    m.frustum(0,.139,0,.142,.142,.105,teak,9);
    for(const y of [.093,.156])hoop(m,0,y,0,.144,.019,jute);
  }
}
export function quills(m,id,c=tone(id,pearl),little=false) {
  const peacock=/peacock|argus/.test(id),bright=/sunbird|kingfisher/.test(id);
  if(id.includes('owl'))c=0xb68563;
  if(id.includes('kingfisher'))c=0xff8e32;
  const fire=/phoenix|garuda/.test(id);
  const n=little?3:peacock?1:2;
  for(let i=0;i<n;i++)m.group(.103*(i-(n-1)*.5),.079,0,.429*i,()=>{
    const dye=peacock?jade:bright&&(!i||!id.includes('kingfisher'))?0x1995cc:fire?red:c;
    m.rod(-.103,0,0,.231,0,0,.025,teak,6);
    plumage(m,shade(dye,1-i*.114),1.33);
    if(id.includes('owl'))for(let j=0;j<4;j++){
      const x=.316+j*.106;
      m.tri([x-.047,.079,.042],[x,.137,.042],[x+.056,.079,.042],teak);
      m.tri([x+.028,.081,.042],[x+.064,-.032,.042],[x+.096,.058,.042],pearl);
    }
    if(peacock){
      m.ellipsoid(.713,.019,0,.164,.155,.036,0x208576,9,5);
      m.ellipsoid(.731,.016,.037,.126,.112,.021,gold,8,4);
      m.ellipsoid(.75,.02,.061,.092,.074,.015,0x225baf,9,4);
      bead(m,.761,0,.069,.048,0x20244a);
    }
    if(fire||bright)for(let j=0;j<5;j++)m.rod(.313+j*.077,.102,.04,.385+j*.079,.168-j*.023,.021,.019,fire?amber:sky);
  },i?.83:1,-.081,1.661+(i-(n-1)*.5)*.518);
}
export function eggs(m,id,broken=false) {
  const c=id.includes('duck')?0xb4dad5:id.includes('quail')?0xdfd6b1:0xffe3be;
  const s=seedOf(id);
  if(broken){
    for(const d of sides)m.group(.217*d,.058,0,.167*d,()=>{
      const p=(i,r,h)=>[r*Math.sin(tau*i/12),h,r*Math.cos(tau*i/12)];
      for(let i=0;i<12;i++){
        m.tri([0,0,0],p(i,.151,.083),p(i+1,.151,.083),shade(c,.817));
        const a=p(i,.203,i%2?.183:.276),b=p(i+1,.203,i%2?.276:.183);
        m.quad(p(i,.151,.083),a,b,p(i+1,.151,.083),c);
        m.rod(...a,...b,.013,pearl,4);
      }
    },1,.139,.618*-d);
    return;
  }
  for(let j=0;j<2+s%2;j++)m.group((j-1)*.172,.214,j%2?.173:-.067,.78*j,()=>{
    m.lathe([[-.204,0,0,c],[-.147,.134,.134,c],[-.059,.164,.164,c],[.035,.159,.159,c],
      [.161,.114,.114,shade(c,1.049)],[.235,.053,.053,c],[.241,0,0,pearl]],10,true);
    if(id.includes('quail'))for(let k=0;k<9;k++)bead(m,.152*Math.cos(k*2.241),.081*Math.sin(k),.152*Math.sin(k*2.241),.032,teak);
  },1,.367,.354*(j-1));
}
export function scales(m,id,c=0x6f9944) {
  const s=seedOf(id),n=4+(s%4);
  for(let j=0;j<n;j++){
    const x=Math.cos(2.292*j)*.214,z=Math.sin(2.292*j)*.158;
    m.group(x,.091+j*.048,z,.437*j,()=>{
      const t=shade(c,.721+j*.103);
      const tip=[0,0,.22],rim=[0,.118,-.071];
      const point=i=>[.161*Math.cos(i*.3927),0,-.163*Math.sin(i*.3927)];
      for(let i=0;i<8;i++)m.tri(point(i),point(i+1),rim,i%2?t:shade(t,1.17));
      for(const d of sides){
        m.tri([d*.161,0,0],rim,tip,t);
        m.rod(d*.161,0,0,...tip,.013,shade(t,1.241),5);
      }
      m.tri(point(0),point(8),tip,shade(t,.715));
    },1,.34);
  }
}
export function tusk(m,id,c=pearl){
  const horn=id.includes('hornbill'),branch=/antler|venison/.test(id);
  if(horn){
    m.group(0,.435,0,0,()=>{
      m.curve([[-.312,-.082,0,.139,ink],[-.104,.081,0,.165,0xf08b11],[.162,.07,0,.152,gold],
        [.339,-.078,0,.073,amber],[.43,-.281,.026,.003]]);
      m.sweep([[-.19,.13,0,.074,red],[-.063,.266,0,.153,amber],[.093,.239,0,.111],[.198,.277,0,.044,ink]]);
      m.rod(-.199,.049,.146,.208,.017,.142,.015,0x983d2a,5);
    });
    return;
  }
  for(const d of sides)m.group(d*.073,.749,0,d*.36,()=>{
    m.curve([[0,0,0,.123,teak],[d*.113,-.141,0,.125,c],[d*.228,-.351,.014,.084],
      [d*.173,-.56,.137,.043],[d*.06,-.636,.213,.001]],9);
    if(branch)for(let j=0;j<3;j++){
      const x=d*(.136+.034*j);
      m.sweep([[x,-.218-.081*j,.029,.048,cedar],[x+d*.091,-.233-.096*j,.109,.028],[x+d*.124,-.323-.062*j,.217,.004]]);
    }
  },1,0,d*.182);
}
export function bone(m,id='bones'){
  const relic=/champion|titan|legend/.test(id),fang=/dragon|fiend/.test(id);
  const n=id==='bones'?1:id.includes('big')?2:3;
  const c=/spirit/.test(id)?0x95d7d9:id.includes('ancient')?0xc59669:fang?0xb6aec1:0xf3dfba;
  for(let j=0;j<n;j++)m.group(0,.182+.138*j,0,j*1.099,()=>{
    m.rod(-.336,0,0,.336,0,0,.081,c,9);
    for(const d of sides){
      for(const k of sides)m.ellipsoid(d*.316,k*.067,0,.091,.092,.093,c,8,4);
      if(relic)m.rod(d*.138,0,0,d*.184,0,0,.099,gold,9);
      if(fang)m.sweep([[.214*d,.041,0,.059,c],[.251*d,.217,0,.061,id.includes('fiend')?grape:teak],
        [.192*d,.359,0,.004]]);
    }
  },1,.29,-.132+.194*j);
  if(relic)badge(m,0,.583,.18,.169,id.includes('legend')?gold:amber,id.includes('titan')?4:6);
}
export function wing(m,id,c=glass){
  const frog=id.includes('frog');
  if(frog){
    const base=[0,.084,0];
    for(let i=-2;i<=2;i++){
      const x=.209*i,y=.873-.129*Math.abs(i);
      m.rod(...base,x,y,.112,.029,jade,7);
      bead(m,x,y,.112,.057,0x94c947);
      if(i>-2){
        const q=[x-.103,y-.207,.051];
        m.tri(base,[x-.21,.874-.129*Math.abs(i-1),.112],q,c);
        m.tri(base,q,[x,y,.112],shade(c,.758));
      }
    }
    return;
  }
  for(const d of sides)m.group(0,.091,0,0,()=>{
    const root=[0,0,0],rib=[d*.091,.341,.067];
    const pts=[[.028*d,.749,0],[.286*d,.834,-.045],[.369*d,.53,.021],
      [d*.316,.358,.052],[.401*d,.204,.103],[.181*d,.049,.094]];
    for(let j=0;j<pts.length;j++){
      const a=pts[j],b=pts[j+1]||root;
      m.tri(rib,a,b,shade(c,.79+j*.102));
      m.rod(...a,...b,.014,frog?jade:slate,4);
      m.rod(...a,...rib,.009,frog?pine:pearl,4);
    }
    m.tri(pts[0],root,rib,c);
    if(!frog)m.ellipsoid(.238*d,.553,.014,.066,.095,.019,sky,8,4);
  },1);
}
export function pelt(m,id,c=tone(id,0x9c5833)){
  const reptile=/skin|hide|scale|moult/.test(id),leopard=id.includes('leopard'),s=seedOf(id);
  const base=id.includes('croc')?0x254645:id.includes('python')?0x998141:reptile?shade(0x668452,1+(s%3)*.12):leopard?0xe6a751:id.includes('civet')?0x604c51:c;
  const points=[[-.157,.277],[-.331,.362],[-.396,.186],[-.267,.098],[-.265,-.074],[-.396,-.217],
    [-.334,-.374],[-.122,-.261],[0,-.321],[.122,-.261],[.334,-.374],[.396,-.217],[.265,-.074],
    [.267,.098],[.396,.186],[.331,.362],[.157,.277],[.108,.386],[-.108,.386]];
  m.group(0,.407,0,-.073,()=>{
    const at=(j,z)=>[...points[j%points.length],z];
    for(let j=0;j<points.length;j++){
      m.tri(at(j,0),at(j+1,0),[0,.042,.079],shade(base,.969+.051*(j%3)));
      m.tri(at(j,-.042),at(j+1,-.042),[0,.042,-.021],jute);
      m.quad(at(j,0),at(j,-.041),at(j+1,-.041),at(j+1,0),teak);
    }
    if(id.includes('croc')){
      for(let j=0;j<6;j++)for(const d of sides)m.block(d*.102,.274-.107*j,.057,.174,.093,.088,shade(base,1.176),.016);
    }else if(reptile)for(let j=0;j<5;j++)for(let k=-1;k<=1;k++){
      const x=k*.129+.028*(j%2),y=.05-.094*(j-1);
      m.ellipsoid(x,y,.051,.059,.056,.039,shade(base,1.069+j*.032),6,3);
    }else if(leopard)for(let j=0;j<13;j++){
      const x=.219*Math.sin(j*2.541),y=.194*Math.cos(j*1.293);
      loop(m,x,y,.067,.028,.039,.016,teak,7);
    }else for(let j=-1;j<=1;j++)m.ellipsoid(j*.09,.016,.063,.036,.21,.028,shade(base,.771),6,4);
  },1,-.447);
}
export function fibres(m,id,c=tone(id,0x713f2b)){
  const white=/otter|whisker/.test(id),quill=/porcupine/.test(id);
  for(let j=-3;j<=3;j++){
    const y=.756+.116*Math.cos(j);
    m.curve([[j*.017,.056,0,.021,c],[j*.011,.258,.027,.034],
      [j*.061,.541,.077,.024,quill?pearl:shade(c,1.33)],
      [j*.109,y,-.037,.016,white?pearl:quill?ink:c],[j*.138,y+.082,.011,.001]]);
  }
  m.frustum(0,.236,0,.102,.085,.111,jute);
  hoop(m,0,.281,0,.098,.019,teak,9);
}
export function claw(m,c=red){
  m.group(0,.381,0,0,()=>{
    m.ellipsoid(.106,-.031,0,.231,.247,.147,c,8,5);
    m.curve([[.112,.071,0,.143,c],[-.082,.183,0,.116],[-.238,.158,0,.061],
      [-.342,.064,0,.018,pearl]]);
    m.curve([[.053,-.092,0,.121,c],[-.094,-.129,0,.096],[-.274,-.087,0,.055],[-.339,-.019,0,.009]]);
    for(let j=0;j<4;j++){
      m.frustum(-.254+j*.051,-.051,0,.028,0,.053,pearl,5);
      bead(m,.139+j*.038,.119-j*.041,.101,.025,0xfcb369);
    }
    m.ellipsoid(.322,-.113,0,.122,.137,.121,shade(c,.767),9,5);
  },1,.09,-.743);
}
export function wildItem(m,id){
  if(/(^|_)bones$/.test(id))return bone(m,id);
  if(/egg/.test(id))return eggs(m,id);
  if(/antler|tusk|casque/.test(id))return tusk(m,id);
  if(/claw/.test(id))return claw(m);
  if(/_wing|membrane/.test(id))return wing(m,id,id.includes('frog')?0x94cc5a:glass);
  if(/feather|plume|pinion|down/.test(id))return quills(m,id);
  if(/scale/.test(id))return scales(m,id);
  if(/_hair|_mane|tuft|whisker|fibre|quill/.test(id))return fibres(m,id);
  if(/wool|fleece|fluff/.test(id))return tuft(m,id);
  return pelt(m,id);
}

// Predator heads share a skull plan. The stop, length of the snout, cheek
// bones, jaw hinge and the set of the ears change between species.
import {pinna} from '../../preview-3d/models/pelage.js';
import {bristle,finish,surface} from '../../preview-3d/surfaces.js';
import {contour,marking,rosette} from './contour.js';
import {iris,dark,pearl,shade,sides,lock} from './shapes.js';
import {vaneTip} from './vanes.js';
import {tuft} from './tufts.js';
import {joint} from '../bosses/joints.js';
import {badge,bead} from '../../preview-3d/models/figure.js';

function ear(m,p,d,c,pointed,fox){
  if(p.key==='stray_dog'){
    // The folded ears trail the head on a stride and tip out in a lunge.
    m.group(d*.141,.107,-.022,d*.762,()=>{
      const under=shade(c,.617),light=shade(c,1.167);
      m.lathe([[-.206,0,0,under,0,0,.04*d],[-.178,.068,.031,under,.016,0,.046*d],
        [-.115,.087,.046,c,.025,0,.053*d],[-.039,.094,.049,c,.037,0,.042*d],
        [.016,.073,.045,c,.024,0,.01*d],[.062,.044,.035,light],
        [.073,0,0,c]],12,true,true);
      if(!m.coarse)for(let j=-2;j<=2;j++){
        lock(m,j*.032,-.096,.065,j*.004,-.099-.033*Math.cos(3.74*j),-.041,.022,c,under);
      }
    },1,.091+.213*p.step,d*(.296+.178*p.hit+.082*Math.sin(p.t*5.71)));
    return;
  }
  const tall=fox||p.key.includes('lynx'),back=shade(c,.56);
  const tilt=.056*Math.sin(2.31*p.t+2*d)-(p.windup?.31:0);
  m.group((pointed?.117:.142)*d,pointed?.139:.124,-.045,d*(.41+tilt),()=>{
    const h=tall?.114:pointed?.091:.069;
    pinna(m,d,pointed?.074:.067,h,pointed?c:back,0xef9a81,pointed?1.29:.13);
    if(p.key.includes('lynx'))for(let j=-1;j<=1;j++)m.sweep([[d*.027,h,.001,.009,back],
      [d*.039,h+.049,-.022,.008,dark],[d*.062+.01*j,h+.132-j*j*.035,-.027,.0002,dark]],5,true);
    if(!pointed&&!m.coarse)m.ellipsoid(.004*d,.009,-.026,.032,.033,.012,pearl,9,5);
  },1,-.18+tilt,-d*(pointed?.22:.43));
}

function gaze(m,d,hue,calm,boss,fox){
  const r=calm?.041:boss?.035:.032;
  m.group((fox?.08:.091)*d,.017,fox?.15:.148,d*.604,()=>{
    m.ellipsoid(0,.001,-.006,r*1.53,r*1.123,r*.46,dark,11,6);
    iris(m,0,0,0,r,hue,0xfffdf1,calm?.963:.771);
    const lift=calm?.023:.004;
    m.curve([[-.046*d,(calm?.013:.008)+lift,.009,.001,dark],[-.021*d,.018+lift,.015,.007,dark],
      [.009*d,.029+lift,.013,.01,dark],[.034*d,(calm?.013:.032)+lift,.005,.007,dark],
      [.058*d,(calm?.002:.034)+lift,-.014,.001,dark]],6);
    m.curve([[-.037*d,-.033,.004,.001,pearl],[-.006*d,-.036,.003,.007,pearl],
      [.029*d,-.029,.003,.009,pearl],[.054*d,-.014,-.014,.001,pearl]],6);
    if(!m.coarse)m.curve([[-.009*d,.044+lift,.003,.001,pearl],
      [.016*d,.055+lift,-.004,.01,pearl],[.054*d,.058+lift,-.021,.001,pearl]],6);
  },1,-.054,d*.087);
}

function whiskers(m,p,d,z,trim,boss){
  const draw=broken=>surface(m,bristle,()=>{
    if(m.coarse===2)return;
    const ink=trim===pearl?0x704230:0xffddac;
    for(let j=0;j<(m.coarse?2:3);j++){
      const y=-.063-.011*j,q=z-.033-.009*j;
      if(!m.coarse)bead(m,d*.069,y,q,.0035,dark);
      const s=.006*Math.sin(p.t*4.1+j*.57)*d;
      m.curve([[.063*d,y,q-.003,.0028,ink],[.113*d,y+.009-j*.009,q,.0022,ink],
        [d*(broken?.141:.18),y+.019-j*.019+s*.267,q-.009,.0014,trim],
        [d*(broken?.15:.251+j*.014),y+.018-j*.033+s,q-.056,.00025,trim]],5);
    }
  });
  if(boss)joint(m,p,2,d*.174,-.079,z-.057,.064,draw);
  else draw(false);
}

function muzzle(m,p,c,trim,fox,boss,calm){
  const pup=p.key==='stray_dog',playful=/void_deck_tabby|tiger_cub|mirror_fox|copperbrush_fox/.test(p.key);
  const part=pup?.34:p.key==='void_deck_tabby'?.93:playful?.517:0;
  const open=boss?p.drive:part+(1-part)*p.hit;
  const z=pup?.295:fox?.321:.246,smile=calm?.022:.009;
  const wide=pup?.935:fox?.74:1;
  contour(m,[[.04,0,-.056,-.056],[.099,.101,-.111,-.006],
    [.154,.092,-.104,.043],[z-.053,.089*wide,-.099,.008,-.17],
    [z-.018,.07*wide,-.093,-.012],[z,.049*wide,-.08,-.019],[z+.009,0,-.051,-.051]],
    trim,{belly:shade(trim,.8),back:c,n:16,bib:-.74});
  // Jaw rotates around the back of the cheek, never the nose.
  const angle=smile+open*.47;
  m.group(0,-.093,.076,0,()=>{
    contour(m,[[-.028,0,0,0],[.03,.085,-.039,.023],[.067,.084,-.051,.013],
      [z-.113,.067*wide,-.043,.003],[z-.086,.049*wide,-.027,.002],
      [z-.08,0,-.012,-.012]],trim,{back:dark,n:12});
    if(open>.08||calm){
      m.ellipsoid(0,0,(z-.08)*.5,.061*wide,.013,(z-.088)*.5,dark,10,6);
      if(pup){
        contour(m,[[.067,0,0,0],[.123,.031,.003,.023],[.184,.039,.002,.026],
          [.221,.038,-.019,.011],[.244,.031,-.039,-.015],[.255,0,-.057,-.057]],
          0xf5777c,{belly:0xb93657,back:0xff9198,n:10});
      }else m.ellipsoid(0,.005,z-.133,.044*wide,.016,.044,0xf17b7c,9,5);
    }
  },1,angle);
  for(const d of sides){
    m.curve([[0,-.072,z+.002,.003,dark],[d*.017,-.089,z,.004,dark],
      [d*.049*wide,-.095,z-.021,.004,dark],[d*.085*wide,-.087,z-.061,.001,dark]],6);
    if(!calm&&!fox)surface(m,finish.horn,()=>m.sweep([
      [d*.065,-.078,z-.039,.014,pearl],[d*.064,-.109,z-.037,.01,pearl],
      [d*.062,-.126-.027*open,z-.042,0,0xfffded]],7,true));
    if(!fox)whiskers(m,p,d,z,trim,boss);
  }
  surface(m,finish.wet,()=>m.group(0,-.044,z-.003,0,()=>{
    const top=fox?0x453644:boss?0x733f4a:0xb75a54;
    m.lathe([[-.023,0,0,dark,.012],[-.016,.017,.013,dark,.009],
      [.005,.04,.021,top,.005],[.016,.033,.018,top],[.021,0,0,top,-.007]],11,true,true);
    if(!m.coarse)for(const d of sides)m.ellipsoid(.021*d,0,.019,.009,.004,.004,dark,7,4);
  }));
}

// Along the spine the stripe must widen across the angular coordinate.
// marking() widens in Z and would collapse to a line at this angle.
function blaze(m,skull,hue){
  const tone=m.paint?.(hue)?.mid??hue;
  let edge;
  for(const [z,w] of [[-.074,.014],[-.033,.078],[.017,.097],[.066,.074],[.101,.099],[.127,.077],[.146,.01]]){
    const a=[...skull(z,-w,.007),tone],b=[...skull(z,w,.007),tone];
    if(edge){
      m.vertex(...edge[0]);m.vertex(...a);m.vertex(...edge[1]);
      m.vertex(...a);m.vertex(...b);m.vertex(...edge[1]);
    }
    edge=[a,b];
  }
}
function sardine(m,p){
  // The fish lies crosswise in the jaws. Model both faces, so that the
  // gill, forked caudal fin and the eye still read on the far side.
  m.group(0,-.117,.222,Math.PI/2,()=>{
    const blue=0x367fab,light=0x8cdbff;
    const flank=contour(m,[[-.164,0,0,0],[-.136,.013,-.012,.017],
      [-.088,.023,-.032,.041],[.016,.039,-.054,.056],[.096,.034,-.04,.044],
      [.138,.019,-.017,.024],[.156,0,.001,.001]],light,
      {n:m.coarse?8:13,back:blue,belly:pearl,bib:-.313});
    for(const d of sides){
      vaneTip(m,[0,0,-.114],[0,.016*d,-.167],[0,.077*d,-.216],
        [.007,.016*d,.037],blue,0x254686,[1,0,0]);
      const [x,y,z]=flank(.108,1.282*d);
      m.ellipsoid(x,y,z,.007,.013,.012,dark,8,4);
      marking(m,flank,[[.076,.43*d,.001],[.058,1.54*d,.006],[.077,2.63*d,.001]],blue);
      vaneTip(m,[.024*d,-.011,.048],[d*.064,-.044,.016],[d*.073,-.069,-.017],
        [.004,.006,.023],blue,light);
    }
  },1,.107+.137*p.step,.038*p.hit);
}

export function predatorFace(m,p,c,trim,ink,{fox=false,boss=false,spots=false,stripes=false}={}){
  const {key}=p;
  const calm=fox||/cub|tabby|mouser|sunda|sundrop/.test(key);
  const pointed=fox||/lynx|tabby|mouser|sunda/.test(key);
  const skull=contour(m,[[-.19,0,-.006,-.006],[-.157,.111,-.105,.116],
    [-.09,.167,-.131,.153],[-.027,.189,-.144,.165,-.087],
    [.039,.191,-.143,.151,-.147],[.092,fox?.137:.159,-.122,.125,-.103],
    [.132,fox?.097:.122,-.103,.088],[.163,.076,-.091,.043],[.194,0,-.022,-.022]],
    c,{n:20,belly:trim,bib:fox?-.23:-.6,back:shade(c,1.086)});
  const amber=/panther|stalker|sunda/.test(key)?0x71d9bb:boss?0xf69235:0xbf641e;
  for(const d of sides){
    ear(m,p,d,c,pointed,fox);
    if(d===1&&(!m.coarse||calm)){
      const count=m.coarse?2:4;
      // The pale edge catches the light on dogs.
      // Slope a short forelock back over the brow. The markings stay clear.
      for(let j=0;j<count;j++){
        const u=j/(count-1),root=fox?-.089:-.073;
        tuft(m,root+.117*u,.112,.048,.031+.011*u,
          (fox?.059:.046)+.013*Math.sin(u*3.66),-.133-.021*u,.032,shade(c,.927),
          shade(c,fox?1.348:1.117),[.167,.844,.171],.637);
      }
    }
    if(boss&&stripes){
      for(let i=0;i<3;i++){
        const z=-.032+.064*i;
        marking(m,skull,[[z,.006,.009],[z+.009,.31*d,.014],
          [z+.012,.557*d,.009],[z+.031,.719*d,.001]],ink);
        const a=1.112+.341*i;
        marking(m,skull,[[-.136,d*(a-.188),.001],[-.079,d*a,.022],
          [.012,d*(a+.109),.023],[.075,d*(a+.198),.014],[.11,d*(a+.307),.001]],ink);
      }
      m.group(.143*d,-.023,.108,d*.803,()=>{
        m.ellipsoid(0,0,0,.031,.022,.008,0xff8492,9,5);
        if(!m.coarse)for(const j of [-1,0,1])m.rod(j*.012-.002,-.01,.008,j*.012+.004,.008,.009,.002,0xffcec2,4);
      });
    }else if(stripes||spots){
      for(let i=0;i<3;i++){
        const z=-.096+.064*i;
        if(!m.coarse||i!==1)marking(m,skull,[[z,.001,.012],[z+.015,.5*d,.023],
          [z+.021,.823*d,.014],[z+.043,1.051*d,.001]],ink);
        if(spots)rosette(m,skull,z,d*(1.42+.14*(i%2)),.024,.164,ink);
        else marking(m,skull,[[-.127,d*(1.12+.364*i),.001],[-.079,d*(1.31+.34*i),.023],
          [.006,d*(1.415+.293*i),.026],[.068,d*(1.54+.266*i),.018],
          [.107,d*(1.736+.231*i),.001]],ink);
      }
    }
    // Flattened, swept cheek locks break the outline under the ear.
    for(let i=0;i<(m.coarse?2:4);i++){
      const base=fox||i<2?trim:c;
      const out=(fox?.098:key==='tiger_cub'?.122:key==='nightjar_lynx'?.14:key==='kelong_mouser'?.104:.065)-.008*Math.abs(i-1);
      tuft(m,.119*d,-.062+.026*i,.086+.007*i,d*(out*.879),-.107+.014*i,-.078-.004*i,
        m.coarse?.049:.031,base,i===2&&stripes?ink:shade(base,1.196),[.739*d,.148,.782],.581);
    }
    if(/mirror|onyx/.test(key))for(let i=0;i<3;i++)
      lock(m,d*(.044+i*.037),.123,-.017,d*.038,.077+i*.01,-.131,.036,
        c,fox?0xa7e6ed:0xd64bba);
    if(p.key==='void_deck_tabby'){
      m.group(d*.092,.016,.148,d*.604,()=>{
        m.curve([[-.044,0,-.004,.003,dark],[-.027,.018,.004,.009,dark],[0,.028,.011,.011,dark],
          [.024,.018,.007,.01,dark],[.048,.001,-.003,.002,dark]],6);
        m.ellipsoid(0,-.02,.004,.035,.014,.006,0xed8b78,8,4);
      });
    }else gaze(m,d,amber,calm,boss,fox);
  }
  if(key==='stray_dog')for(let i=-1;i<2;i++){
    lock(m,.043*i,.128,.066,.029,.076-.021*i*i,-.041,.037,c,shade(c,1.201));
  }
  if(boss)blaze(m,skull,ink);
  muzzle(m,p,c,trim,fox,boss,calm);
  if(key==='mirror_fox')badge(m,0,.115,.124,.048,0x73dbed);
  if(key==='tail_light_fox')bead(m,.004,.141,.079,.025,0xff5749);
  if(key==='kelong_mouser')sardine(m,p);
}

import {sides,gold,dark,pearl,iris,cheek} from '../creatures/shapes.js';
import {bead,rigid,loop,badge} from '../../preview-3d/models/figure.js';
import {surface,finish,illuminated} from '../../preview-3d/surfaces.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {berries,bow,santa} from './trimmings.js';

const emerald=0x16714c,pine=0x12513e,holly=0x6eae37,brown=0xa4522a,toast=0xd88e34,
  cocoa=0x623223,snow=0xfff9ee,red=0xd3283f,cranberry=0x9d1f37,sky=0x376498,light=0xffdf84;

function garland(m){
  m.ellipsoid(0,.009,-.034,.292,.331,.241,brown,17,9);
  // Scalloped coverts cover the back of the disc.
  for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
    const x=.079*j,y=.119*k,z=-.263+.024*j*j+.023*k*k;
    vaneTip(m,[x,y+.087,z+.061],[x,y,z-.012],[x,y-.141,z+.014],
      [.078,.012,0],k%2?toast:brown,cocoa,[0,0,-1]);
  }
  surface(m,finish.leaf,()=>{
    loop(m,0,0,-.036,.295,.316,.076,pine,19);
    const n=m.coarse?17:23;
    for(let j=0;j<n;j++){
      m.group(0,0,0,0,()=>{
        m.ellipsoid(0,.321,.045,.118,.083,.103,j%2?pine:emerald,9,6);
        for(const d of sides){
          const v=d>0?.136:-.112;
          vaneTip(m,[-.098,.271,v*.731],[.036,.342,v],[.158,.384,v*.804],
            [-.032,.061,.003],j%3?emerald:holly,pine,[0,0,d]);
          if(j%2===0)vaneTip(m,[-.086,.271,v*.738],[.027,.279,v+.039*d],[.141,.29,v+.031*d],
            [.041,.049,.01],j%3?holly:pine,emerald,[0,0,d]);
        }
      },1,0,j*6.283/n);
    }
  });
  for(const d of sides){
    m.group(.272*d,.212,.194,.443*d,()=>{
      for(let j=0;j<3;j++){
        const r=.043+.019*j;
        m.ellipsoid(0,.06-.058*j,0,r,.053,r,brown,8,5);
        for(let k=0;k<5;k++){
          const a=k*1.2566+.461*j;
          m.ellipsoid(r*Math.cos(a),.043-.06*j,r*Math.sin(a),.032,.044,.031,
            k%2?cocoa:toast,6,4);
        }
      }
    },1,.275,-.613*d);
    berries(m,.289*d,-.13,.168,.707);
  }
  berries(m,0,.332,.149,.881);
  bow(m,0,-.294,.194,red,1.097);
}

function roundel(m){
  m.lathe([[-.201,0,0,cocoa],[-.179,.119,.117,toast],[-.101,.202,.168,pearl],
    [.031,.244,.183,pearl],[.159,.201,.139,brown],[.201,.124,.106,cocoa],[.211,0,0,cocoa]],18,true,true);
  for(const d of sides){
    m.group(.096*d,.028,.142,d*.409,()=>{
      m.ellipsoid(0,0,.003,.117,.136,.046,snow,12,7);
      m.ellipsoid(0,.011,.033,.071,.09,.021,cocoa,12,7);
      iris(m,-.012*d,.014,.052,.059,brown,snow,.882);
      cheek(m,d*.037,-.065,.049,.042);
      m.curve([[-.089*d,.102,-.036,.019,cocoa],[0,.14,.006,.03,toast],
        [.097*d,.181,-.038,.011,brown]],7);
    });
  }
  m.ellipsoid(0,-.057,.196,.04,.054,.034,dark,10,6);
  m.sweep([[0,-.008,.172,.041,toast],[0,-.014,.221,.037,gold],
    [0,-.066,.239,.006,toast]],7,true);
}

function pinion(m,d){
  for(let j=0;j<6;j++){
    const u=j/5,y=.259-u*.507,w=.298-.137*u;
    const rows=[[[-.047,0,0],[.017,.073,0]],[[.112*d,.011-u*.112,-.009],[.099*d,.143-u*.153,0]],
      [[w*d,y-.049,-.069],[(w+.008)*d,y+.071,-.033]],
      [[(w+.081)*d,y+.013,-.079],[(w+.109)*d,y+.096,-.061]],
      [[(w+.121)*d,y+.093,-.079],[(w+.124)*d,y+.107,-.079]]];
    vane(m,rows,j%2?holly:emerald,pine,{camber:.027,vein:j%2?0xbddd55:0x4da548});
  }
}

export function wreath(m,p){
  const {t,hit,step}=p;
  const beat=Math.sin(8.143*t);
  m.group(0,.633+.083*Math.cos(8.143*t)-.163*hit,.343*hit,-.114*step,()=>{
    rigid(m,'holly ring',garland,m.coarse);
    for(const d of sides){
      m.group(d*.284,.043,-.016,.427*d,()=>{
        rigid(m,'swag wing '+d,q=>pinion(q,d),m.coarse);
      },1,-.229*beat,d*(.68*beat-.694*hit));
      for(let j=-1;j<=1;j++){
        m.curve([[.142*d,-.21,.019,.041,cocoa],[.159*d+.032*j,-.37,.124,.032,toast],
          [.163*d+.047*j,-.418,.161,.026,gold],[.169*d+.052*j,-.409,.211,.006,toast]],6);
      }
      vaneTip(m,[d*.039,-.127,-.014],[d*.059,-.233,-.224],[d*.157,-.319,-.41],
        [.091,.021,.023],emerald,pine);
    }
    m.group(0,.017,.129,.146*Math.sin(t*2.431),()=>{
      rigid(m,'wreath owl mask',roundel,m.coarse);
    },1,-.173*hit,.107*step);
  },1,.256*hit,.118*step);
}

function hamlet(m,d){
  const glass=0x538bc6;
  m.group(0,0,0,d*Math.PI,()=>{
    const x=-.068;
    if(d===1){
      for(const s of sides){
        const u=.098*s,h=s>0?.246:.144,w=s>0?.148:.161;
        m.group(u,0,.173,0,()=>{
          m.frustum(0,h*.433,0,w,.007,h*1.242,0x274769,5);
          m.frustum(0,h*.884,.009,w*.49,.002,h*.533,snow,5);
        });
      }
      surface(m,illuminated.lamp,()=>m.ellipsoid(-.096,.187,.229,.039,.039,.015,light,11,6));
      m.ellipsoid(.027,-.017,.159,.222,.041,.169,snow,14,5);
      for(const s of sides){
        const q=s*.14;
        m.frustum(q,.047,.253,.071,.006,.155,pine,8);
        m.frustum(q,.093,.253,.053,.003,.105,snow,8);
      }
      return;
    }
    m.block(x,.038,.239,.171,.136,.091,red,.012);
    for(const s of sides){
      m.group(x+s*.054,.129,.237,0,()=>{
        m.block(0,0,0,.149,.043,.132,snow,.014);
        m.block(0,-.024,0,.151,.023,.136,cranberry,.009);
      },1,0,-s*.742);
      surface(m,illuminated.window,()=>m.block(x+.057*s,.047,.291,.032,.042,.013,gold,.004));
    }
    m.block(x,.093,.27,.069,.064,.034,cranberry,.007);
    m.block(x,.023,.294,.043,.08,.011,toast,.005);
    m.block(x-.073,.151,.216,.034,.087,.039,brown,.006);
    m.block(x-.073,.197,.216,.046,.019,.049,snow,.006);
    for(let j=0;j<2;j++){
      const w=j?.091:.066;
      const u=j?.126:.21,v=j?.22:.184;
      m.group(u,.001,v,0,()=>{
        m.frustum(0,.057,0,.013,.013,.167,brown,6);
        for(let k=0;k<3;k++){
          m.frustum(0,.092+.062*k,0,w-.014*k,.009,.119,pine,8);
          m.frustum(0,.109+.062*k,0,w-.014-.014*k,.012,.097,snow,8);
        }
      },j?1:.846);
    }
    m.ellipsoid(0,-.021,.156,.246,.046,.157,snow,14,6);
    badge(m,.029,.231,.184,.029,0xfeea91,5);
    // Curved highlight following the glass, clear of the roofs.
    m.sweep([[-.266,.056,.125,.007,glass],[-.246,.139,.099,.014,snow],
      [-.173,.217,.109,.014,snow],[-.109,.257,.093,.003,snow]],6);
  });
}

function globeCase(m){
  surface(m,finish.glazing,()=>{
    m.lathe([[-.093,.287,.279,sky],[-.029,.302,.299,sky],[.081,.282,.266,sky],
      [.149,.246,.226,0x5b93d8],[.237,.174,.142,sky],[.269,.122,.103,0x89b9db],[.297,0,0,0x9cbdd8]],24,true,true);
  });
  for(const d of [0,1])hamlet(m,d);
  m.lathe([[-.203,.209,.211,pine],[-.187,.287,.293,emerald],[-.164,.298,.317,gold],
    [-.129,.341,.339,brown],[-.082,.343,.344,toast],[-.053,.339,.341,gold],[-.041,.318,.319,snow]],18,true,true);
  for(let j=0;j<10;j++)m.group(0,-.097,0,j*.6283,()=>{
    badge(m,0,0,.345,.031,gold,5);
    if(j%2===1)berries(m,0,-.033,.348,.518);
  });
}

export function snowglobe(m,p){
  const {step,hit,t}=p;
  const h=.276+.031*Math.abs(step);
  m.group(0,h,-.043,0,()=>{
    surface(m,finish.scale,()=>{
      m.lathe([[-.162,0,0,pine],[-.131,.229,.23,0x94d591],
        [-.047,.258,.276,0x56b990],[.047,.236,.249,emerald],[.102,0,0,emerald]],16,true,true);
      m.sweep([[0,-.037,-.186,.061,emerald],[.076*step,-.012,-.327,.041,0x63b884],
        [.117*step,.076,-.397,.003,pine]],8);
      for(const d of sides)for(const s of sides){
        const stride=step*d*s,y=-.191+.072*Math.max(0,stride)-.025*Math.abs(step);
        const x=.239*d,z=.194*s+.054*stride;
        m.lathe([[y-.081,.021,.03,pine,z,0,x],[y-.061,.088,.091,pine,z,0,x],
          [y+.016,.076,.093,0x51ad80,z,0,x],[y+.084,.068,.068,emerald,z-.068*s,0,x*.804],
          [-.029,.066,.083,pine,z*.663,0,x*.619]],11,true,true);
        for(let j=-1;j<=1;j++)m.ellipsoid(x+.038*j,y-.039,z+.077,.023,.026,.033,pearl,7,4);
      }
    });
    m.group(0,.191,0,0,()=>{
      rigid(m,'little winter town',globeCase,m.coarse);
      if(!m.coarse)for(let j=0;j<27;j++){
        const f=(j*.1481+.461*t)%1;
        const y=.233-.237*f,r=Math.sqrt(.315*.315-y*y);
        const a=j*2.399-.161*f;
        bead(m,Math.sin(a)*r,y,Math.cos(a)*r,.009+j%3*.003,snow);
      }
    },1,.047*hit,.043*step);
    m.curve([[0,-.089,.142,.084,pine],[0,-.064,.319,.076,emerald],
      [0,.047,.454+.239*hit,.079,0x6fcb9c]],9);
    m.group(0,.041+.073*hit,.473+.239*hit,.134*step,()=>{
      m.lathe([[-.107,0,0,pearl],[-.084,.106,.117,0xf5f5ae],[-.028,.139,.154,0xadeda4],
        [.059,.121,.112,0x64c899],[.101,.084,.083,emerald],[.128,0,0,pine]],15,true,true);
      for(const d of sides){
        m.group(.091*d,.024,.083,d*.691,()=>{
          iris(m,0,0,.018,.032,pine,snow,.849);
          cheek(m,.014*d,-.042,.037,.021);
        });
      }
      m.curve([[-.036,-.023,.146,.003,dark],[0,-.037,.153,.006,dark],[.036,-.022,.146,.003,dark]],5);
      santa(m,.093,-.014,.414);
    },1,-.173*hit-.041);
  });
}

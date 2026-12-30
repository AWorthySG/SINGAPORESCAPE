import {contour,marking,rosette} from '../creatures/contour.js';
import {sheet} from '../../preview-3d/modelling.js';
import {tuft as lock} from '../creatures/tufts.js';
import { pinna } from '../../preview-3d/models/pelage.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {haunch,hoof as splitHoof,ruff} from '../creatures/detail.js';
import {joint,sides,shade,gold,gleam,gem,badge,brass,cream,loop,red,teal,ice,slate,dark,pearl,bell,bead,blossom} from './forms.js';
import {lairHorns,braid,goldenMane,rainwoodTusks,rainwoodMantle} from './terraces.js';
import {antlers,bullHorns} from './antlers.js';
import {earOfCorn} from './hare.js';
import {sculpture,coronet,gaze,blush,tuft,tau,ink,rouge} from './finish.js';
const amber=0xe8933c,straw=0xfbc049,honey=0xda8532,mahogany=0x632e24,acorn=0x8f502c;
const mineral=0x4b3c52,horn=0xffeab8,forest=0x5e8c30,flax=0xf3e49a;
const groups={
  boar_king:{boar:1,king:1},granite_tusker:{boar:1,rock:1},sorghum_tusk:{boar:1,wheat:1},
  coney_behemoth:{bull:1,grass:1},kranji_buffalo_king:{bull:1},
  sunwheel_stag:{deer:1,sun:1},meranti_monarch:{deer:1,tree:1},
  parade_aurora:{deer:1,festival:1},rain_tree_stag:{deer:1,rain:1},
};

function hoofLeg(m,p,s,d,k,hip,y,chip){
  const front=k>0;
  const w=s.deer?.072:s.bull?.113:.102;
  const index=p.step*k*d;
  const rear=s.rain&&d===-1&&front;
  const lift=Math.max(0,index)*.118+(front&&d<0?p.prep*.126:0)+(rear?.113:0);
  const x=hip+d*.047;
  const z=k*.25+.138*index+(front?p.drive*.192:0)+(rear?.084:0);
  haunch(m,hip,y,.208*k-.05,x,lift+.34*w,z,w,p.c,front,d,!s.deer);
  m.group(x,lift,z,.084*d,()=>{
    const c=chip?ink:s.festival?0x222149:s.deer?mahogany:dark;
    splitHoof(m,0,0,0,w,c);
    if(s.festival||s.sun) {
      m.frustum(0,.091,0,w*1.074,w*1.058,.041,s.festival?teal:brass,10);
      m.frustum(0,.116,0,w*1.118,w*1.107,.014,gold,10);
    }
  },chip?.819:1,front?-.194*p.prep:.054*index);
}
function quartz(m,x,y,z,r,tilt){
  m.group(x,y,z,0,()=>{
    m.frustum(0,.079,0,.1,.067,.158,0x587992,6);
    m.frustum(0,.138,0,.082,.074,.13,0x20b3cd,6);
    m.frustum(0,.239,0,.075,0,.072,ice,6);
    m.rod(.059,.118,.026,.043,.198,.059,.008,cream,4);
  },r,-.511,tilt);
}
function hide(m,p,s,chip){
  const {c,k}=p;
  const w=s.deer?.283:s.bull?.339:s.rock?.373:s.wheat?.294:.321;
  const h=s.deer?.257:s.bull?.331:.298;
  const coat=chip?shade(c,.821):c;
  const rib=contour(m,[
    [-.499,0,.021,.021],[-.442,.54*w,-.366*h,.512*h],
    [-.35,w*.833,-.611*h,h*.796],[ -.226,w*.941,-.594*h,h*.884,.128],
    [-.113,w*.927,-.661*h,h*.88,.14],[.026,w*1.017,-.824*h,h,.071],
    [.116,w*1.043,-.898*h,h*1.104,.132],[.22,w*.864,-.806*h,h*1.064,.077],
    [.318,w*.557,-.502*h,h*.791],[.383,0,.039,.039]
  ],coat,{n:20,back:shade(coat,.861),belly:s.deer?shade(coat,1.324):shade(coat,.827)});
  for(const d of sides)if(!s.rock){
    const side=shade(coat,1.139);
    if(!m.coarse)for(let j=0;j<6;j++){
      const z=.16-.084*j;
      const angle=d*(.711+.029*Math.sin(j*1.262));
      marking(m,rib,[[z+.041,angle,.001],[z-.031,angle+d*.351,.012],
        [z-.113,angle+d*.708,.003]],j%2?side:shade(coat,.823));
    }
    if(s.king||s.wheat||s.grass)for(let i=0;i<6;i++){
      const z=.209-i*.107;
      for(let j=0;j<2;j++){
        const [x,y,f]=rib(z,d*(.178+j*.447),-.017);
        const a=chip?.473:1;
        const h=s.king?.139-.011*i+.029*Math.sin(i*3.73+j*5.12):s.wheat?.123:.093;
        const tip=s.wheat?straw:s.king?j?amber:0xae5730:shade(k,1.171);
        lock(m,x,y,f,d*(.024+.071*j+.036*Math.sin(i*2.072)),a*(h-.013*j),-.24+i*.009,.073-.016*j,
          s.king?mahogany:k,tip,[d*.39,1,.23],.292);
      }
    }
  }
  if(!s.rock&&!s.deer)for(const d of sides){
    ruff(m,w*.917*d,.102,.016,1.471*d,-d*.372,.153,.165,c,shade(c,1.088),6);
    ruff(m,w*.828*d,.073,-.235,1.961*d,-d*.343,.106,.161,c,shade(c,1.094),4);
  }
  if(s.rock) {
    for(let i=-1;i<=1;i++)for(let j=-2;j<=1;j++){
      if(chip&&i===1)continue;
      const z=.139*j-.026,x=.219*i,y=.189-.092*Math.abs(i)-.018*j*j;
      m.lathe([[y-.134,0,0,mineral,z,0,x],[y-.068,.145,.129,mineral,z,0,x],
        [y+.064,.136,.122,j%2?slate:mineral,z-.018,0,x],
        [y+.133,.079,.082,0x74657a,z-.049,0,x-.011*i],[y+.143,0,0,slate,z-.046,0,x]],7);
      if(!i)quartz(m,x,y+.107,z,1.378-.212*j,.21*Math.sin(2*j));
      else if(!m.coarse)m.rod(x+.104*i,y-.112,z+.118,x+.148*i,y+.017,z+.031,.01,ice,5);
    }
  }
  if(!chip&&s.festival)for(const d of sides)for(let i=0;i<4;i++){
    const hue=[0x5d52b1,0x4390d7,0x229fbb,0x59d699][i];
    m.curve([[d*.167,.197-i*.011,.079,.042,hue],[d*(.279-.031*i),.128-.023*i,-.139,.059,hue],
      [d*(.326-.037*i),.095-.039*i,-.319,.045,hue],[d*.282,.188-i*.036,-.574,.014,hue],
      [d*.217,.254-i*.047,-.621,.002,cream]],8);
  }
  if(s.king||s.wheat||s.grass){
    for(let i=-3;i<=2;i++){
      const z=.131*i,h=.242-.01*i*i;
      if(chip&&i>0)continue;
      m.curve([[0,h-.11,z,.137,c],[0,h+.029,z-.041,.116,s.grass?acorn:k],
        [.02,h+.098,z-.079,.078,s.grass?amber:k],[.014,h+.1,z-.189,.017,s.wheat?straw:mahogany],
        [.021,h+.071,z-.22,.001,s.wheat?gleam:mahogany]],9);
    }
  }
  for(const d of sides){
    if(s.bull&&!chip)for(let j=0;j<4;j++){
      m.curve([[.182*d,.216,.129-.087*j,.042,c],[.291*d,.176,.14-.087*j,.06,s.grass?acorn:0x443537],
        [.337*d,.097,.131-.087*j,.029,s.grass?amber:0x765445],[.369*d,.044,.061-.087*j,.003,straw]],7);
    }
    if(s.bull)for(let i=0;i<3;i++)for(let j=-1;j<2;j++){
      const x=d*(.264-.051*i+.066*(j===0)),y=.073*i-.031,z=.16*j-.068;
      if(s.grass){
        if(chip&&i>0&&d===1)continue;
        m.curve([[x*.8,y+.119,z,.078,c],[x,y+.041,z,.072,k],
          [x*1.063,y-.059,z-.036,.051,amber],[x,y-.119,z-.116,.003,acorn]],7);
      }else m.ellipsoid(x,y,z,.037,.052,.079,i%2?brass:k,7,4);
    }
    if(s.deer){
      const spot=s.rain?flax:s.festival?ice:horn;
      for(let i=-1;i<=2;i++){
        const y=.053+.051*(i%2);
        rosette(m,rib,-.107*i,d*(1.176-y),.024,.103,spot);
      }
      if(s.rain&&!chip)for(let j=0;j<3;j++) {
        const z=.11-j*.153;
        m.curve([[.196*d,-.113,z,.018,flax],[.249*d,-.034,z-.021,.016,flax],
          [.226*d,.078,z,.013,cream],[.164*d,.176,z+.044,.008,cream]],6);
      }
    }
  }
}
function tail(m,p,s,y){
  const sweep=.126*Math.sin(p.t*3.36);
  if(s.festival){
    for(let i=0;i<4;i++){
      const z=-.387-i*.025;
      m.curve([[0,y+.069,z,.082,0x4c46b3],[-.071,y+.133-i*.034,-.492,.094,[teal,ice,0x6345bb,0xe580e9][i]],
        [-.173+sweep,y+.138-i*.044,-.632,.062,0x495bb5],[-.242+sweep,y+.211-i*.061,-.777,.009,ice]],9);
    }
    badge(m,-.19+sweep,y+.15,-.566,.071,gleam);
  }else if(s.bull){
    m.curve([[0,y+.14,-.349,.037,p.c],[-.108,y-.056,-.443,.029,acorn],[-.254,y-.074,-.515,.025,mahogany],
      [-.346,y+.024,-.541,.023,mahogany],[-.311+sweep,y+.104,-.467,.022,brass]],8);
    tuft(m,-.311+sweep,y+.104,-.467,.571,1,s.grass?acorn:mahogany,s.grass?amber:honey,.678);
  }else if(s.rock){
    const x=-.266+sweep;
    m.sweep([[0,y+.069,-.386,.062,mineral],[-.084,y+.092,-.514,.051,slate],
      [-.176,y+.141,-.527,.04,mineral],[x,y+.164,-.451,.026,ice]],7,true);
    quartz(m,x,y+.141,-.458,.484,.383);
  }else if(s.wheat){
    m.curve([[0,y,-.386,.044,p.c],[-.047,y-.046,-.523,.026,mahogany],
      [-.169,y+.052,-.626,.027,amber],[-.191+sweep,y+.147,-.614,.023,honey]],7);
    earOfCorn(m,-.191+sweep,y+.147,-.614,.622,.633,-.589);
  }else if(s.deer)m.curve([[0,y+.007,-.394,.071,p.c],[0,y+.076,-.461,.061,cream],
    [.031+sweep*.317,y+.184,-.473,.001,p.c]],9);
  else m.curve([[0,y,-.395,.042,p.c],[-.049,y+.069,-.523,.036,p.c],
    [-.063,y+.136,-.564,.031,p.k],[sweep*.34,y+.199,-.55,.006,mahogany]],8);
}

function cheeks(m,p,s){
  const {c,k}=p;
  const w=s.deer?.253:.302;
  const under=s.deer?cream:s.rock?slate:s.grass?acorn:c;
  const skull=contour(m,[
    [-.212,0,.016,.016],[-.146,w*.682,-.122,.162,.004],
    [-.061,w*.91,-.174,.225,.085],[.024,w,-.198,.241,.143],[.115,w*.884,-.203,.21,.132],
    [.183,w*.753,-.174,.151,.021],[.229,w*.521,-.139,.093,.027],
    [.273,w*.359,-.106,.033,.083],[.315,0,-.076,-.076]
  ],c,{n:18,back:shade(c,.899),belly:under,bib:-.423});
  for(const d of sides){
    if(!m.coarse)m.group(d*w*.769,.143,-.035,.399*d,()=>{
      pinna(m,d,s.deer?.062:.086,s.deer?.116:.091,k,0xf49482,s.deer?.949:.738);
    },1,-.22,-d*(s.deer?.892:s.bull?1.392:.741));
    else m.group(d*(w*.713),.099,-.032,.36*d,()=>{
      const ear=s.deer?.168:.139;
      m.sweep([[0,0,0,.044,c],[0,.069,.004,.086,k],[0,ear,-.021,.043,c],[.02*d,ear+.027,-.03,.003,horn]],9);
      m.ellipsoid(0,.086,.047,.051,.071,.024,0xf59383,9,5);
    },1,-.18,-d*(s.deer?.989:s.bull?1.974:.688));
    const [x,y,z]=skull(.184,d*1.246,.009);
    m.group(x,y,z,d*.796,()=>{
      m.ellipsoid(0,0,-.011,.057,.049,.028,shade(c,.57),11,6);
      gaze(m,.0001*d,.004,.002,s.deer?.035:.036,s.festival?0:1.037,s.festival?0x387190:s.rock?0x7d2734:0x844325,d*.071,.946);
    });
    marking(m,skull,[[.232,.399*d,.007],[.162,d*.788,.021],[.058,d*1.141,.001]],shade(k,.881));
    if(s.king||s.bull&&!s.grass){
      const tuft=s.king?acorn:shade(k,.776);
      for(let i=0;i<3;i++){
        const a=.029+i*.046,u=.225-i*.008;
        lock(m,a*d,u,.063,-d*(.021-.035*i),-.136+i*.025,.169-.023*i,.052,
          tuft,s.king?amber:shade(c,1.69),[.27*d,1,1],.421);
      }
    }
    if(s.boar){
      for(let j=0;j<3;j++){
        const [a,b,f]=skull(.097-.047*j,d*(1.536+.128*j),-.03);
        lock(m,a,b,f,(.098-.007*j)*d,-.124-.042*j,-.119+.026*j,.078,c,
          s.king?j?amber:mahogany:k,[d,-.43,.68],.745);
      }
    }
    if(!s.rock){
      ruff(m,w*.922*d,-.021,.114,d*1.223,.287*d,.092,s.deer?.102:.147,c,shade(c,1.158),5);
      if(!s.deer)ruff(m,w*.702*d,-.117,.174,d*.892,.417*d,.09,.096,c,k,4);
    }
    if(!s.grass&&!s.rock)rosette(m,skull,.161,d*1.828,.032,.108,shade(c,1.214));
    if(s.rock){
      for(let i=0;i<3;i++)m.group(.082*d+i*.066*d,.183-.043*i,.116-i*.021,0,()=>{
        m.sweep([[0,-.083,0,.061,mineral],[0,.039,.019,.101,slate],[0,.133,0,.061,0x826f73],
          [d*.052,.169,-.033,.002,mineral]],6);
      },1,-.439,d*.276);
    }else if(s.grass){
      for(let i=0;i<4;i++){
        const x=d*(.063+i*.059);
        m.curve([[x,.141-i*.027,.074,.071,mahogany],[x+.027*d,.1-i*.036,.189,.073,acorn],
          [x+.036*d,.074-i*.046,.232-i*.022,.041,honey],[x+.017*d,.047-i*.056,.238-i*.026,.002,acorn]],8);
      }
    }else if(s.deer||s.wheat){
      m.curve([[d*.041,.194,.093,.036,s.festival?0x69c9fc:shade(c,.761)],
        [d*.081,.126,.187,.029,s.rain?flax:k],[d*.044,.074,.251,.002,s.festival?cream:shade(c,.673)]],7);
    }
  }
  if(s.rock)quartz(m,0,.191,0,.771,.066);
  if(s.king||s.wheat||s.bull)m.group(0,.239,.034,0,()=>
    coronet(m,s.bull?.122:s.king?.168:.15,s.wheat?ice:red,gold,brass,s.bull?4:s.wheat?6:5),1,.092);
}
function nose(m,p,s,chip){
  if(s.deer){
    contour(m,[[.101,0,-.064,-.064],[.161,.139,-.166,.102],
      [.235,.121,-.158,.047],[.32,.083,-.137,-.017],[.369,.057,-.115,-.011],
      [.398,0,-.059,-.059]],shade(p.c,1.216),{belly:cream,n:14});
    surface(m,finish.wet,()=>{
      m.lathe([[-.077,0,0,dark,.389],[-.064,.042,.017,dark,.386],
        [-.037,.056,.032,ink,.381],[-.016,.043,.022,dark,.373],[-.009,0,0,dark,.362]],10,true);
    });
    for(const d of sides)m.curve([[0,-.081,.392,.007,dark],[d*.024,-.094,.387,.007,dark],[d*.069,-.079,.346,.002,dark]],6);
    return;
  }
  const skin=s.boar?(chip?acorn:s.rock?0xe58478:0xff8b9c):shade(p.c,1.291);
  if(s.bull&&p.drive>.02){
    m.ellipsoid(0,-.152,.284,.119,.039+.05*p.drive,.068,ink,11,7);
    m.ellipsoid(0,-.211,.279,.091,.032,.031,rouge,9,6);
  }
  const jowl=contour(m,[[.084,0,-.063,-.063],[.149,.211,-.192,.113],
    [.222,.196,-.194,.078,-.145],[.287,.163,-.176,.027,-.158],
    [.345,.121,-.159,.011],[.379,0,-.091,-.091]],s.wheat?cream:shade(p.c,1.119),
    {belly:shade(p.k,1.163),back:p.c,n:16});
  for(const d of sides){
    marking(m,jowl,[[.199,d*1.679,.004],[.262,d*2.181,.017],[.333,d*2.496,.013],
      [.354,d*3.14,.006]],mahogany);
    if(!m.coarse)for(let i=0;i<3;i++){
      const [x,y,z]=jowl(.243+i*.032,d*1.637);
      m.sweep([[x,y,z,.006,p.k],[x+d*(.034+.011*i),y-.012,z+.028,.001,cream]],4,true);
    }
  }
  if(s.bull){
    const pad=chip?0x623b2a:s.grass?0x543531:0x342b36;
    surface(m,finish.skin,()=>{
      const lip=contour(m,[[.219,0,-.082,-.082],[.261,.147,-.156,.036,-.183],
        [.316,.175,-.177,.009,.031],[.361,.166,-.159,-.016,.111],
        [.398,.111,-.141,-.039,.14],[.411,0,-.098,-.098]],pad,
      {back:shade(pad,1.097),belly:shade(pad,.658),n:16});
      for(const d of sides){
        marking(m,lip,[[.292,2.316*d,.004],[.361,2.49*d,.008],[.396,3.14*d,.004]],ink);
        m.group(.097*d,-.073,.389,d*.496,()=>{
          m.ellipsoid(0,0,-.001,.048,.023,.017,shade(pad,1.231),11,6);
          m.ellipsoid(0,-.002,.009,.04,.017,.014,0x17141d,10,5);
          m.curve([[-.051,0,.002,.003,pad],[-.013,.027,.009,.007,shade(pad,1.273)],
            [.023,.023,.013,.006,shade(pad,1.168)],[.056,.009,-.003,.001,pad]],6);
        },1,-.299,-d*.363);
        if(!m.coarse)for(let i=0;i<4;i++){
          const [x,y,z]=lip(.269+.021*i,d*1.781);
          m.sweep([[x,y,z,.004,acorn],[x+.068*d,y-.034,z+.061,.001,cream]],4,true);
        }
      }
    });
    if(!chip&&!s.grass)loop(m,0,-.168,.406,.068,.063,.014,brass,14);
    if(s.grass&&p.drive>.084&&!chip)for(const d of sides){
      const u=p.drive;
      m.curve([[d*.09,-.069,.39,.013,cream],[d*.132,-.079,.453,.022*u,cream],
        [d*.166,.017,.441+.243*u,.003,cream]],5);
    }
    return;
  }
  // Each half runs continuously out of a nostril and back to the
  // jaw. The centre seam forms the shallow groove between the two.
  surface(m,finish.wet,()=>{
    const dark=chip?mahogany:0x471c2c,rim=shade(skin,.891);
    // Blend the two nostril rims across a shallow central pad.
    m.lathe([[-.158,0,0,rim,.352],[-.137,.068,.029,rim,.369],
      [-.088,.045,.048,skin,.362],[-.046,.039,.044,skin,.363],
      [.004,.062,.031,skin,.364],[.023,0,0,skin,.341]],12,true,true);
    for(const d of sides){
      const rings=[
        [.057,0,0,.388,dark],[.057,.017,.032,.394,dark],
        [.057,.021,.037,.405,0x5d2536],[.057,.027,.041,.411,rim],
        [.058,.034,.046,.414,skin],[.059,.071,.083,.404,skin],
        [.06,.089,.092,.364,rim],[.054,.059,.076,.273,shade(skin,.681)]
      ];
      const ring=v=>rings[Math.round(v*(rings.length-1))];
      sheet(m,(u,v)=>{
        const [x,w,h,z]=ring(v),a=tau*u,top=Math.cos(a),side=Math.sin(a);
        const s=x+w*side+.009*top;
        const bridge=v>.7&&side<0;
        const f=bridge?Math.sign(top)*Math.sqrt(Math.abs(top)):top;
        return [d*Math.max(0,s),-.064+h*f-.004*side,z-.013*f-.004*side];
      },m.coarse?10:18,rings.length-1,(u,v)=>ring(v)[4],d<0);
      if(!m.coarse){
        m.ellipsoid(.071*d,-.016,.408,.009,.004,.004,cream,6,4);
        for(let j=0;j<3;j++){
          const t=.01*j;
          m.ellipsoid((.102+t)*d,-.05-.019*(j%2),.404-.54*t,.003,.004,.004,rim,5,3);
        }
      }
    }
  });
}
function horns(m,p,s,chip){
  if(p.form?.lair&&s.king)return rainwoodTusks(m,chip);
  for(const d of sides){
    if(s.rock||s.wheat){
      const iceFang=[[d*.131,-.098,.18,.081,mineral],[d*.203,-.154,.284,.086,0xd6ae85],
        [d*.308,-.161,.383,.08,horn],[d*.379,-.096,.439,.062,cream],
        [d*.409,.017,.434,.034,pearl],[d*.362,.153,.427,.002,cream]];
      const small=[[d*.117,-.149,.189,.058,brass],[d*.174,-.182,.287,.064,honey],
        [d*.253,-.147,.421,.052,cream],[d*.271,-.061,.471,.029,horn],
        [d*.238,.022,.492,.002,cream]];
      const row=s.rock?iceFang:small;
      if(chip&&d>0)row.splice(2);
      surface(m,finish.horn,()=>m.sweep(row,11,true));
      if(chip&&d>0)m.ellipsoid(...row[1].slice(0,3),.076,.068,.047,0x946048,8,6);
      continue;
    }
    const broad=s.king?.079:0;
    const reach=p.form?.lair?.099:0;
    const path=[[d*.121,-.146,.189,.062,brass],[d*.177,-.161,.28,.073,0xca8b48],
      [d*(.201+broad),-.113,.351,.056,0xffce82],[d*(.228+broad),-.019,.40,.041,horn],
      [d*(.196+broad),.076,.414,.027,cream],[d*.207,.131+reach,.41,.002,pearl]];
    if(s.king&&!m.coarse&&!chip)surface(m,finish.metal,()=>{
      m.sweep([[d*.165,-.16,.277,.074,brass],[d*.186,-.155,.284,.074,gold],
        [d*.197,-.151,.291,.076,gleam],[d*.219,-.145,.313,.072,brass]],10,true);
    });
    if(chip&&d>0)path.splice(2);
    surface(m,finish.horn,()=>m.curve(path,13));
    if(chip&&d>0)m.ellipsoid(...path[1].slice(0,3),.064,.062,.04,0x905740,8,5);
    else if(p.form?.lair)m.sweep([[d*.126,-.134,.214,.039,brass],
      [d*.147,-.181,.354,.027,cream],[d*.161,-.155,.452,.001,horn]],7,true);
  }
}
function collar(m,s,y,z){
  for(const d of sides){
    m.curve([[.209*d,y+.033,z-.132,.038,brass],[.19*d,y-.017,z+.024,.029,gold],
      [0,y-.082,z+.164,.024,gleam]],7);
    if(s.bull&&!s.grass)for(let i=0;i<5;i++){
      m.group(.188*d-i*.022*d,y+.028-i*.019,z-.047+i*.041,0,()=>{
        m.curve([[0,0,0,.013,brass],[d*.039,-.018,.017,.026,gold],[d*.046,-.062,.037,.003,straw]],6);
      });
    }
  }
  if(s.bull)bell(m,0,y-.183,z+.131,.078,gold);
  else gem(m,0,y-.093,z+.163,.077,s.rain?forest:ice);
}
function neckGuard(m,s,d){
  if(s.rain){
    for(let j=0;j<3;j++)m.curve([[d*.106,.216,-.114*j,.031,forest],
      [d*.241,.159,-.117*j,.046,0x73a128],[.241*d,.026,-.144*j,.027,forest],
      [d*.318,-.184-.043*j,-.161*j,.009,0x98c646]],6);
  }else if(s.grass){
    for(let j=0;j<3;j++)m.curve([[d*.109,.101,-.102*j,.051,forest],
      [d*.144,.247,-.086*j,.053,0x85a734],[.233*d,.412-.034*j,-.192*j,.023,straw],
      [.272*d,.446-.057*j,.055-.195*j,.003,cream]],7);
  }else if(s.rock){
    for(let j=0;j<4;j++)m.group(.232*d,.049,.102-.099*j,0,()=>{
      m.lathe([[-.05,.068,.071,mineral],[.048,.076,.073,0x665881],
        [.193,.05,.047,0x246599],[.279,0,0,ice,-.073]],5);
    },1,-.322,-d*(1.064-.171*j));
  }else if(s.bull){
    m.group(.219*d,.089,-.124,0,()=>{
      m.lathe([[-.099,.121,.127,brass],[.087,.148,.164,mahogany],
        [.133,.136,.134,gold],[.16,.114,.103,brass],[.19,0,0,mahogany]],9);
      for(let i=-1;i<=1;i++)m.rod(.099*d,0,.091*i,.154*d,.16,.091*i,.014,straw,6);
    },1,-.233,-d*.671);
  }
}
export function hoof(m,p) {
  const s=groups[p.key],rhythm=p.step;
  const y=(s.deer?.432:s.rock?.375:.39)+.04*Math.abs(rhythm)+.01*p.beat;
  const lean=p.drive*(s.bull?.174:.133)-.06*p.prep;
  const velocity=p.prep*.069+p.drive*.027;
  for(const d of sides)for(const k of sides){
    const x=d*(s.deer?.158:s.rock?.221:s.wheat?.16:.174);
    const draw=chip=>hoofLeg(m,p,s,d,k,x,y,chip);
    if(s.deer&&k===1)joint(m,p,1,x,.119,.303,.098,draw);
    else if(s.bull&&k===-1)joint(m,p,2,x,.119,-.228,.109,draw);
    else draw(false);
  }
  tail(m,p,s,y);
  if(!p.form?.lair&&!p.arm&&(s.rain||s.bull||s.rock))m.group(0,y,lean*.49,0,()=>{
    for(const d of sides)sculpture(m,'guards/'+p.key+'/'+d,q=>neckGuard(q,s,d));
  },1,.063*velocity);
  joint(m,p,0,.202,y+.149,-.089,.191,chip=>{
    m.group(0,y,lean*.49,0,()=>{
      sculpture(m,p.key+'/body/'+p.c+'/'+chip,q=>hide(q,p,s,chip));
      if(p.form?.lair&&s.king&&!chip)sculpture(m,'rainwood/sapling',rainwoodMantle);
    },1,.063*velocity);
  });
  const high=y+(s.deer?.261:s.bull?.154:s.rock?.074:s.wheat?.19:.122)-velocity;
  const front=(s.deer?.274:s.rock?.384:s.wheat?.293:s.boar?.283:.249)+lean;
  m.curve([[0,y-.067,.038,.189,p.c],[0,y+.113,.159,.191,p.c],[0,high,front,.19,p.c]],11);
  if(p.form?.lair&&s.grass)for(const d of sides){
    for(let i=0;i<4;i++){
      const z=.105-.104*i;
      earOfCorn(m,d*.232,y+.214,z,-d*(.212+.083*i),.698+.077*i,.171*d);
    }
  }
  if(s.deer||s.bull&&(!p.form?.lair||s.grass)||s.wheat)collar(m,s,high-.136,front);
  const tilt=p.prep*(s.deer?.149:.318)-p.drive*(s.bull?.166:.244);
  m.group(0,high,front,.088*rhythm-.091*p.drive,()=>{
    sculpture(m,p.key+'/face/'+p.c,q=>cheeks(q,p,s));
    const target=chip=>nose(m,p,s,chip);
    if(s.rock&&!p.arm)for(const d of sides) {
      // Faceted forehead plates overlap the cheek on a low charge.
      for(let i=0;i<3;i++){
        const x=d*(.064+.066*i);
        m.group(x,.164-.031*i,.133-.037*i,.312*d,()=>{
          m.lathe([[-.042,.072,.104,mineral],[.029,.093,.154,slate],
            [.083,.081,.122,0x394667],[.187,.037,.071,mineral,-.053],
            [.234,0,0,0x779caa,-.116]],6);
          m.sweep([[0,.032,.152,.009,ice],[0,.107,.081,.013,0x44c8fd],
            [0,.167,.022,.002,cream]],5);
        },1,-.626,-.27*d*i);
      }
    }
    if(s.boar&&!s.wheat)joint(m,p,2,0,-.051,.35,.131,target);
    else if(s.grass)joint(m,p,1,0,-.104,.341,.134,target);
    else target(false);
    if(s.deer)joint(m,p,2,.228,.366,-.1,.233,chip=>antlers(m,p,s,chip));
    else if(s.bull){
      if(p.form?.lair&&!s.grass)braid(m,p);
      const horns=chip=>p.form?.lair?lairHorns(m,s.grass,chip):
        sculpture(m,p.key+'/horns/'+chip,q=>bullHorns(q,p,s.grass,chip));
      if(s.grass)horns(p.arm);
      else joint(m,p,1,.433,.151,.024,.154,horns);
    }else{
      joint(m,p,1,.201,-.059,.341,.136,chip=>horns(m,p,s,chip));
      if(s.wheat)joint(m,p,2,.249,.133,0,.131,chip=>{
        if(!chip)return sculpture(m,'sorghum/panicles',goldenMane);
        for(const d of sides)earOfCorn(m,d*.248,.018,-.094,-d*.236,.914,d*.276);
      });
    }
  },s.deer?1.147:1,tilt+.042*p.beat,-.039*rhythm);
}

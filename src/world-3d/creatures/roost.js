import {handwing,wingPlane,lychees} from '../forms/handwing.js';
import {thumbs,calcar} from '../forms/canopy.js';
import {vaneTip} from './vanes.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {sheet,piping} from '../../preview-3d/modelling.js';
import {finish,surface} from '../../preview-3d/surfaces.js';
import {contour,marking} from './contour.js';
import {ruff} from './detail.js';
import {iris,shade,pearl,dark,rose,gold,sides} from './shapes.js';

const batColour={
  fruit_bat:[0x9b4628,0xe79250,0x713042,0xc57055],
  vampire_bat:[0x4e3358,0xb1779e,0x382840,0xb33852],
  flying_fox:[0x543033,0xf3a644,0x392333,0x885064],
  bunker_bat:[0xaa623e,0xffdd95,0x592c25,0xdda243],
  sugar_palm_bat:[0x97524a,0xffc770,0x573647,0xd37c63],
  eaves_bat:[0x6772a3,0xffe6bb,0x383159,0xac6db5],
  needle_roost_bat:[0x4c435e,0xd7bcd8,0x352443,0x754871],
  parade_waffle:[0x824974,0xd69039,0x744027,0xd88934],
  brass_belfry_bat:[0x895748,0xffc558,0x492a36,0xac6632],
};

// Arm and thumb lead the stroke. Each trailing finger carries a scallop
// from the same wrist. The web billows into the oncoming air on each beat.
export function span(m,p,d,coat,skin,rib){
  const {stock=p.key,reach=1,fan=1,habitat,stage,rays=3}=p.form||{};
  const palm=stock==='sugar_palm_bat',smoke=stock==='smogwing';
  const young=stage==='young',elder=stage==='elder',jagged=stage==='dire'||stage==='feral';
  const unranked=stock==='bunker_bat'&&!stage&&!habitat;
  const bells=stock==='brass_belfry_bat';
  const pace=unranked?11.19:bells?9.88:stock==='flying_fox'?8.071:smoke?9.212:palm?13.286:stock==='vampire_bat'?14.327:12.48;
  const phase=p.t*pace,beat=Math.sin(phase),lag=Math.cos(phase);
  const eaves=stock==='eaves_bat';
  const plan=handwing[p.form?.id];
  let lift=(unranked?-.211:bells?.177:smoke?-.122:palm?.231:eaves?-.156:stage==='wild'?.233:stage==='elder'?.033:.109)+.498*beat-.19*p.hit;
  const bend=(unranked?.132:bells?.339:.252)-.117*lag+.086*p.hit;
  const wrist=[.261*d,bend*(.673+.327*fan),.062];
  const elbow=[.083*d,.051+.025*beat,-.033];
  const fingers=[[.014*d,-.229,-.127],[.272*d,-.151+.019*lag,-.21],
    [.511*d,-.034-.063*lag,-.168],[.672*d,.138-.114*lag,-.104]];
  const vamp=stock==='vampire_bat',fox=stock==='flying_fox',sentry=stock==='bunker_bat';
  const bell=stock==='brass_belfry_bat',pine=stock==='needle_roost_bat',durian=stock==='id_durian_bat';
  const stretch=(smoke?1.166:palm?.847:vamp?1.041:fox?1.224:bell?1.067:pine?.847:unranked?.913:
    sentry?.796:durian?1.188:.945)*(.61+.39*reach);
  for(let j=1;j<=3;j++){
    fingers[j][0]*=stretch;
    fingers[j][1]+=(vamp?.076:fox?-.036:bell?.033:durian?.058:sentry?-.064:.022)*(j-.5);
    if(unranked)fingers[j][1]-=.041*j;
    if(bell){
      fingers[j][2]+=.083*j;
      fingers[j][1]+=j===3?.169:-.072;
    }
    if(fox||sentry)fingers[j][2]-=.122*(1.133-j/4);
    fingers[j][1]=fingers[j][1]*(.691+.309*fan)+(palm?-.084:smoke?.094:0)*(j-1);
    if(smoke){
      fingers[j][0]+=d*.031*j;
      fingers[j][1]-=j===2?.162:.034;
      fingers[j][2]-=.097*j;
    }
    if(palm){
      fingers[j][0]*=.897;
      fingers[j][1]+=.169*Math.sin(2.17*j);
    }
    if(eaves) {
      fingers[j][0]*=1.057-.046*j;
      fingers[j][1]+=(j===3?.176:-.131);
    }
    if(young)fingers[j][1]-=.059*j;
    if(jagged)fingers[j][1]+=.139*(j-2);
    if(elder)fingers[j][2]-=.158;
    if(smoke||habitat==='dusky')fingers[j][2]-=.092*j/3;
  }
  if(plan)lift=wingPlane(p,plan,d,wrist,fingers,lift);
  m.group(.108*d,0,-.034,0,()=>{
    // Keep a fixed root at the ribs while the outside of the hand rotates.
    const point=([x,y,z])=>[x*Math.cos(lift)-y*d*Math.sin(lift),Math.abs(x)*Math.sin(lift)+y*Math.cos(lift),z];
    const wristTip=point(wrist),joint=point(elbow);
    const tips=fingers.map((v,i)=>i?point(v):v);
    const leading=t=>[
      wristTip[0]+t*(tips[3][0]-wristTip[0])+.026*d*Math.sin(t*Math.PI),
      wristTip[1]+t*(tips[3][1]-wristTip[1])+.044*Math.sin(t*Math.PI),
      wristTip[2]+t*(tips[3][2]-wristTip[2])+.032*Math.sin(t*Math.PI)];
    surface(m,finish.leather,()=>{
      m.tri([-.028*d,.069,.024],tips[0],joint,skin);
      m.tri(joint,tips[0],wristTip,shade(skin,.87));
      for(let i=0;i<3;i++){
        const a=tips[i],b=tips[i+1];
        const span=(u,v)=>{
          const t=.005+.995*v,s=Math.sin(u*Math.PI),arc=Math.sin(t*Math.PI);
          const edge=i===2?leading(t):null;
          const mix=k=>wristTip[k]*(1-t)+a[k]*t*(1-u)+
            (edge?edge[k]-wristTip[k]*(1-t):b[k]*t)*u;
          const notch=(bell?.157:palm?.113:smoke?.069:vamp?.137:fox?.054:pine?.047:sentry?.105:.083)*t*s*(jagged?1.222+.571*Math.cos(u*18.849):young?.67:elder?.453:smoke?.85+.35*Math.sin(u*19.74):1);
          return [mix(0)-notch*d*(i*.443-.148),mix(1)+notch*(1-.165*i),
            mix(2)+arc*s*(.029+.036*lag)];
        };
        const n=m.coarse?4:8;
        sheet(m,span,n,m.coarse?3:6,(u,v)=>{
          if(plan){
            // Cross-bands and ocelli stay attached to the flexing web.
            const edge=v-.048*Math.cos(u*6.283+i*.511);
            if(stage==='wild'&&edge>.681&&edge<.871)return plan[11];
            if(stage==='feral'&&Math.hypot(u-.5,v-.673)<.134)return plan[11];
            if(stage==='dire'&&edge>.841)return plan[11];
          }
          const dye=unranked?Math.cos(12*u+i*.63)+Math.sin(8*v-.7*i):0;
          const colour=dye>1.08?0xffca67:dye<-.87?0x7a4a25:skin;
          return shade(colour,.643+.258*v+.376*Math.sin(u*Math.PI));
        },d>0);
        piping(m,u=>span(u,1),n,u=>.004+.006*Math.cos(u*Math.PI)**2,coat,5);
        if(elder||habitat)for(let j=0;j<(elder?2:1);j++){
          piping(m,u=>span(u,.916-.094*j-.079*Math.sin(u*3.14)),
            n,u=>.002+.014*Math.sin(u*Math.PI),elder?0xe6b67a:shade(rib,1.397),5);
        }
        if(sentry||durian){
          const pigment=sentry?0x714837:0xaa518c;
          for(let j=0;j<2;j++)piping(m,u=>span(u,.64-.12*j+.041*Math.sin(u*7.814+i*5)),
            n,u=>.002+.014*Math.sin(u*Math.PI),pigment,4);
        }
        if(!m.coarse)for(const s of [.28,.577])
          piping(m,t=>span(s*t,.179+.756*t),5,t=>.004*(1-t)+.0002,shade(skin,.804),4);
      }
    });
    m.curve([[0,.043,.024,.053,coat],[...joint,.039,coat],[...wristTip,.026,rib]],8);
    for(let i=0;i<3;i++)m.sweep([[...wristTip,.016,rib],[...tips[i],.005,coat]],6);
    if(jagged||stage==='wild')for(let j=0;j<Math.min(rays-1,4);j++){
      const [x,y,z]=leading(j*.222);
      m.curve([[x,y,z,.021,coat],[x+.038*d,y+.064,z+.022,.017,rib],
        [x+.114*d,y+.105-.013*j,z-.011,.002,pearl]],6);
    }
    piping(m,leading,7,t=>.026-.024*t,rib,7);
    thumbs(m,p,d,wristTip,tips,rib);
    if(p.key==='brass_belfry_bat'){
      surface(m,finish.metal,()=>{
        m.curve([[...joint,.014,gold],[wristTip[0]-.064*d,wristTip[1]-.038,.093,.019,gold],
          [wristTip[0],wristTip[1],.089,.022,gold]],7);
        m.group(...wristTip,0,()=>{
          m.curve([[0,0,.019,.021,gold],[.029*d,.059,.031,.029,gold],[d*.078,.071,.021,.023,gold],
            [d*.104,.04,.022,.018,0xffd479],[d*.084,.011,.029,.014,gold],[d*.064,.028,.029,.005,gold]],8);
        },1,0,d*lift);
      });
      for(let j=0;j<2;j++){
        const offset=leading(.086+j*.345);
        m.group(...offset,0,()=>{
          m.curve([[0,.032,0,.018,gold],[0,.008,.077,.019,gold],[0,-.022,.114,.021,gold]],6);
          m.group(0,-.098,.119,0,()=>{
            m.lathe([[-.078,0,0,dark],[-.071,.096,.091,gold],[-.053,.078,.072,0xa04b0b],
              [-.044,.078,.072,gold],[.028,.052,.044,gold],[.062,.029,.024,0xffd864],[.071,0,0]],11,true);
            m.ellipsoid(0,-.079,0,.028,.032,.028,0xce772a,9,6);
          },j?.736:1,-.223+.085*beat);
        },1,0,-d*(.164+.273*lag));
      }
      return;
    }
    m.group(...wristTip,0,()=>m.curve([[0,-.007,0,.021,coat],
      [-.009*d,.031,.017,.015,pearl],[-.038*d,.049,.041,.002,pearl]],6),1,0,d*lift);
  });
}
function snout(m,p,c,k,dusk,vamp,fox){
  const {stock=p.key,fan=1,reach=1,mane=1}=p.form||{};
  const palm=stock==='sugar_palm_bat',smoke=stock==='smogwing';
  const sentry=stock==='bunker_bat'&&!p.form?.stage&&!p.form?.habitat;
  const brass=stock==='brass_belfry_bat';
  const z=sentry||brass?.204:fox?.292:vamp?.213:palm?.209:smoke?.266:.234;
  const plan=handwing[p.form?.id];
  if(p.form?.id==='wildform_wild_fruit_bat')lychees(m,p,z);
  const nose=vamp?0x9b4064:fox?dark:0x7f3946;
  const face=contour(m,[[-.163,0,-.017,-.017],[-.098,.126,-.092,.102],
    [-.018,.162,-.107,.147],[.068,.157,-.102,.139],
    [.121,.139,-.086,.106],[.167,.087,-.071,.061],
    [z-.022,.054,-.063,.022],[z,0,-.029,-.029]],c,
    {n:18,belly:k,bib:-.52,back:shade(c,1.137)});
  for(const d of sides) {
    const tall=sentry||vamp||p.key==='needle_roost_bat'||stock==='eaves_bat';
    if(smoke)for(let j=0;j<3;j++)vaneTip(m,[d*.109,.095,-.045],
      [d*.137,.231-.039*j,-.147],[d*(.19+.048*j),.201-j*.036,-.364],
      [.025,.047,.012],c,dusk,[0,.373,1]);
    if(plan)m.curve([[d*.075,.069,0,.047,c],[d*.113,.109,-.026,.054,dusk],
      [d*.144,.154,-.056,.039,dusk]],7);
    m.group(d*.144,.163,-.047,d*.362,()=>{
      if(plan)pinna(m,d,plan[8],plan[7],dusk,fox?0xbd6f42:vamp?0xe45654:0xf69a35,plan[10]);
      else pinna(m,d,(sentry?.118:brass?.104:tall?.099:smoke?.112:.085)*(.72+.28*fan),(sentry?.198:brass?.123:tall?.159:palm?.09:.132)*(.641+.359*reach),dusk,fox?0xb36747:vamp?0xb44061:0xdf8463,smoke?.54:1.25);
    },1,-.153-.188*p.hit,-d*((plan?plan[9]:brass?.812:sentry?.477:.287)+.077*Math.cos(p.t*7.19)));
    marking(m,face,[[.021,1.537*d,.002],[.089,1.76*d,.023],[.148,1.901*d,.036],
      [z-.012,1.71*d,.001]],fox?shade(c,1.274):shade(k,.938));
    const r=brass?.045:sentry?.041:fox?.034:vamp?.029:.037;
    m.group(d*.102,.034,.139,d*.679,()=>{
      m.ellipsoid(0,0,-.008,1.36*r,1.241*r,.744*r,dusk,11,6);
      iris(m,0,.002,0,r,vamp?0xe62d4d:0xc36c2d,0xfff8e7,vamp?.53:.903);
      m.curve([[-.046*d,vamp?.013:.032,.009,.002,dark],[0,.045,.009,.012,dusk],[.062*d,.042,-.01,.001,c]],6);
      m.curve([[-.03*d,-.023,.004,.002,k],[0,-.038,.008,.006,k],[.038*d,-.018,-.002,.001,k]],5);
    },1,-.13);
    if(!m.coarse)ruff(m,d*.127,-.009,.069,d*.957,.008,.056,.092*mane,c,k,3);
  }
  if(palm)for(let i=-2;i<=2;i++){
    vaneTip(m,[.011*i,.101,.041],[i*.051,.202,.019],
      [.088*i,.322-.041*Math.abs(i),-.059],[.041,0,.023],i%2?0x93a92e:0x387037,0x294723);
  }
  if(smoke)for(const d of sides)for(let j=0;j<3;j++){
    m.sweep([[d*.102,.042-j*.046,.111,.036,c],[d*.178,-.011-.041*j,.042,.029,k],
      [d*.244,-.021-.043*j,-.017,.001,pearl]],6,true);
  }
  const gape=.009+.137*p.hit+(vamp?.036:p.key==='needle_roost_bat'?.087:0);
  m.group(0,-.047,.097,0,()=>{
    const end=z-.094;
    m.ellipsoid(0,-.003,.581*end,.072,.021,end*.514,dark,10,5);
    m.group(0,0,0,0,()=>{
      contour(m,[[-.074,0,-.021,-.021],[.009,.071,-.057,.002],
        [end*.628,.068,-.058,.003],[end-.016,.041,-.043,.002],
        [end,0,-.023,-.023]],k,{n:11,back:dark});
      if(gape>.054)m.ellipsoid(0,.006,end*.617,.036,.011,end*.369,rose,9,5);
    },1,2.74*gape);
    if(vamp||p.hit>.24)for(const d of sides)
      m.curve([[d*.05,.011,end-.037,.015,pearl],[d*.049,-.027,end-.031,.01,pearl],
        [d*.042,vamp?-.083:-.046,end-.034,.001,pearl]],6);
  });
  if(p.form?.id==='fruit_bat'){
    m.group(0,-.056,z-.012,-.141,()=>{
      for(const d of sides){
        m.curve([[0,0,0,.008,0x704323],[d*.035,-.048,.048,.007,0x966023],
          [d*.052,-.114,.053,.005,0x6f531f]],5);
        m.ellipsoid(d*.061,-.135+d*.016,.049,.056,.063,.057,d<0?0xc92525:0xff6434,9,6);
        vaneTip(m,[.031*d,-.052,.041],[.084*d,-.064,.054],
          [.173*d,-.094,.023],[.007,.032,.01],0x8a9f34,0x406529);
      }
    },1,.23*Math.sin(p.t*6)-.376*p.hit);
  }
  m.ellipsoid(0,-.005,z-.013,.043,vamp?.038:.024,.028,nose,12,6);
  for(const d of sides)m.ellipsoid(.022*d,.002,z+.009,.009,.007,.007,dark,6,4);
}

export function bat(m,p) {
  const {t,hit,key}=p;
  const [c,k,dusk,skin]=batColour[key]||[p.c,p.k,shade(p.c,.66),shade(p.c,1.298)];
  const vamp=key==='vampire_bat',brass=key==='brass_belfry_bat',fox=key==='flying_fox';
  const up=.739+.073*Math.sin(t*7)-hit*.197;
  m.group(0,up,hit*.233,0,()=>{

    m.group(0,-.086,-.047,0,()=>{
      contour(m,[[-.371,0,-.004,-.004],[-.249,.077,-.074,.073],
        [-.134,.105,-.104,.11],[.006,.146,-.121,.151],[.137,.147,-.089,.137],
        [.217,.103,-.057,.127],[.253,0,.014,.014]],c,
        {n:14,belly:k,bib:-.276,back:shade(c,.802)});
    },1,-.361+.257*hit);
    for(const d of sides){
      if(fox&&!p.form?.stage){
        for(let i=0;i<5;i++){
          const u=i/4;
          ruff(m,d*(.119-.097*u),-.033-u*.114,.146,d*.831,.46,.063,.146,
            i%2?0xdc7c26:k,0xffb430,5);
        }
      }
      if(fox||vamp)ruff(m,d*.111,-.037,.075,.56*d,.39,.094,.203,k,
        fox?0xf2bd74:0x752b61,8);
      // Tail membrane extends between the hind feet with a free tip.
      const fold=vamp?.367:fox?.194:.269;
      vaneTip(m,[0,-.133,-.166],[d*.033,-.237,-.22],
        [0,-fold-.06,-.324],[.073,.009,.043],skin,dusk,[0,.629,-.781]);
      const x=.087*d,y=-.263-.028*d*Math.sin(t*8.54);
      calcar(m,p,d,x,y,-.201,c,skin);
      m.curve([[.051*d,-.127,-.146,.047,c],[.104*d,-.177,-.209,.041,c],
        [x,y,-.201,.018,dusk]],7);
      for(let i=-1;i<=1;i++)m.curve([[x,y+.019,-.204,.011,dusk],[x+i*.019,y-.021,-.176,.009,dusk],
        [x+i*.023,y-.009,-.139,.006,dusk],[x+i*.022,y+.004,-.128,.001,pearl]],5);
      const {mane=1,fan=1,rays=3,stage}=p.form||{};
      ruff(m,.073*d,.054,.134,d*.71,.346,.109*fan,.179*mane,k,shade(k,1.152),rays+3);
      if(stage==='elder'||stage==='dire')for(let j=0;j<4;j++){
        const y=.088-.041*j;
        vaneTip(m,[.092*d,y,.109],[.193*d,y-.039,.079],
          [.231*d*fan,y-(stage==='elder'?.164:-.112),-.041-.042*j],[.032,.052,-.014],
          j%2?k:shade(k,1.239),dusk,[0,0,1]);
      }
      if(key==='needle_roost_bat'&&hit<.105){
        // Bands of overlapping casuarina needles meet at the top.
        surface(m,finish.leaf,()=>{
          for(let i=0;i<8;i++) {
            const h=.429-.089*i,dx=.027+.181*Math.sin(.476*i);
            m.group(dx*d,h,-.033+.027*i,0,()=>{
              const c=i%2?0x4a741f:0x5e902e;
              m.lathe([[-.329,0,0,0x2e4813,-.021],[-.194,.058,.021,0x4a6515],
                [-.077,.077,.026,c],[.009,.038,.021,0x93b436],[.042,0,0,c]],9,true);
              m.curve([[0,.031,.012,.01,0xc0cc43],[0,-.079,.025,.009,0xa0c147],
                [0,-.205,.022,.005,0xabc83b],[0,-.304,-.014,.001,c]],5);
              if(!m.coarse)for(let j=-1;j<=1;j++){
                const x=.045*j,tip=-.297-.043*Math.cos(2.463*(i+j));
                m.curve([[.013*j,.011,.007,.008,0xa5bb46],[x,-.115,.025,.014,0x4e7b25],
                  [x*1.747,-.209,.013,.009,0x41651a],[x*1.216,tip,-.022,.001,0x223c13]],5);
              }
            },1,.161,d*(.769-.179*i));
          }
          m.curve([[0,.519,-.139,.023,0x5f401f],[d*.052,.445,-.091,.035,0x805223],
            [d*.084,.345,-.036,.019,0x62432c],[d*.132,.26,-.056,.003,0x8f6431]],7);
          m.curve([[.105*d,.016,.041,.051,c],[.114*d,-.032,.183,.045,c],
            [.087*d,-.045,.277,.034,k]],8);
          for(let i=-1;i<2;i++){
            const x=(.084+.021*i)*d;
            m.curve([[x,-.041,.252,.016,k],[x,-.046,.301,.012,k],
              [x,-.071,.309,.008,pearl],[x,-.089,.302,.001,pearl]],5);
          }
          for(let i=0;i<3;i++)m.group(d*(.186-i*.011),-.074-.047*i,.198,0,()=>{
            m.lathe([[-.297,0,0,0x385517],[-.16,.043,.027,0x6e8d29],
              [-.039,.061,.026,0x769e23],[.02,0,0,0xa0bf3e]],9,true);
          },1,-.133,-d*(.887-i*.321));
        });
      }else span(m,p,d,dusk,skin,brass?gold:c);

    }
    m.group(0,.084,.148,-.081*Math.sin(t*5),()=>snout(m,p,c,k,dusk,vamp,fox),
      key==='needle_roost_bat'?1.114:brass?1.163:key==='bunker_bat'&&!p.form?.stage&&!p.form?.habitat?1.128:1,.107*hit,key==='needle_roost_bat'?.097:0);
    if(key==='bunker_bat'||brass)for(const d of sides)
      m.curve([[d*.144,.059,.049,.014,gold],[d*.098,-.06,.138,.011,gold],[0,-.136,.191,.012,gold]],6);
    if(key==='bunker_bat'){
      surface(m,finish.metal,()=>{
        m.block(0,-.186,.195,.073,.108,.021,0xb7d0ec,.011);
        m.rod(-.018,-.186,.207,.018,-.186,.207,.004,0x506880,5);
      });
    }
    if(brass){
      m.group(0,-.125,.191,0,()=>{
        surface(m,finish.metal,()=>{
          m.lathe([[-.17,0,0,dark],[-.17,.086,.087,0x75401c],[-.166,.096,.098,0xf5a625],
            [-.152,.109,.11,0xffe083],[-.138,.102,.104,gold],[-.115,.078,.079,0xa96618],
            [-.087,.067,.066,0xffbe37],[-.036,.059,.057,gold],[-.022,.041,.038,0xffe183],
            [-.011,.02,.02,0x92501d],[.003,0,0,gold]],12,true,true);
          m.group(0,-.117,0,0,()=>{
            m.rod(0,0,0,0,-.077,0,.011,0x61351a,6);
            m.ellipsoid(0,-.083,0,.036,.031,.035,0xd37815,9,6);
          },1,.473*Math.sin(t*9.88-.651));
        });
      },1,-.319+.314*Math.sin(t*9.88),.216*Math.sin(t*4.86));
    }
  },1,.24*hit);
}

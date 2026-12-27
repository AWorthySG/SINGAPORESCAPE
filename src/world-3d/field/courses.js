import { cedar, teak, jute, gold, ink, wood, slate, silver, grape, jade, ocean, red, glass, pearl,
  sides, rosette, bead, stroke, loop, plank, stones } from './details.js';

function span(m,c,motion,frame,rope,top,floating,vine,id,lod) {
  const colors=[c,frame];
  if (motion==='climb'||motion==='rope'||motion==='zip') {
    const cable=motion==='zip';
    for (const d of sides) {
      const x=.476*d,h=top+(cable?.247*d:0);
      m.frustum(x,.5*h,0,.069,.052,h,frame,7);
      m.frustum(x,h,0,.082,.076,.067,c,8);
      m.frustum(x,.091,0,.118,.121,.14,c,8);
      if (!lod) {
        m.frustum(x,h-.11,0,.074,.073,.043,rope,8);
        rosette(m,x,0,.019,.192,jade,4);
      }
    }
    plank(m,-.483,top-(cable?.247:0),0,.481,top+(cable?.247:0),0,cable?.049:.12,cable?.049:.126,frame);
    if (motion==='climb') {
      const tiers=6;
      if (id.includes('stack')) {
        for (let i=0;i<3;i++) {
          m.box(.036*(i%2),.209+i*.401,-.203,.818,.384,.546,[red,ocean,cedar][i]);
          for (let j=0;j<7;j++) m.box(-.314+.098*j,.208+i*.401,.083,.027,.338,.039,j%2?silver:slate);
        }
      } else if (id.includes('rock')) m.ellipsoid(0,.54,-.121,.443,.641,.262,slate,8,5);
      for (let i=0;i<=tiers;i++) {
        const y=top*(i+.36)/(tiers+1);
        m.rod(-.437,y,.112,.437,y,.112,.024,rope,6);
        for (const d of sides) {
          const x=d*(i%2===0?.159:.302);
          bead(m,x,y,.115,.039,c);
        }
      }
      for (let j=-2;j<=2;j++) m.rod(.154*j,.058,.112,j*.154,top,.112,.023,vine?jade:rope,6);
    } else if (cable) {
      m.rod(0,top,0,0,top-.274,0,.033,rope);
      m.rod(-.148,top-.283,0,.148,top-.283,0,.044,c);
      m.frustum(0,top,0,.082,.072,.119,ink,8);
    } else {
      stroke(m,[[0,top,0],[-.038,.85,.015],[-.026,.482,.031],[.039,.349,.164]],.032,vine?jade:rope);
      loop(m,.032,.293,.166,.141,.138,.031,c,10);
    }
  } else if (motion==='jump') {
    for (const d of sides) {
      m.box(.434*d,.223,0,.142,.457,.271,frame);
      m.box(.434*d,.471,0,.177,.076,.315,c);
      m.box(.434*d,.072,0,.227,.144,.499,frame);
    }
    for (let i=-3;i<=3;i++) m.rod(.126*i-.066,.427,0,.126*i+.068,.427,0,.048,i%2?c:pearl);
    if (id==='agility_course') {
      m.rod(.434,.467,0,.434,1.084,0,.029,wood);
      m.tri([.434,1.08,0],[.434,.842,0],[.094,.96,.064],red);
    }
  } else if (motion==='hop') {
    for (let i=-1;i<=1;i++) {
      const h=.28+.091*(i+1),x=i*.349,z=(i%2?-.141:.174);
      m.frustum(x,h*.5,z,.13,.176,h,frame,7);
      m.frustum(x,h,z,.187,.164,.073,c,7);
      if (id.includes('gravestone')) {
        m.box(x,h+.126,z,.234,.32,.118,slate);
        m.ellipsoid(x,h+.259,z,.114,.092,.058,slate,9,5);
      }
    }
  } else if (motion==='slide'||motion==='stairs') {
    for (const d of sides) {
      m.box(-.437,.41,.214*d,.074,.821,.07,frame);
      plank(m,-.49,.878,.214*d,.494,.196,.214*d,.083,.112,frame);
      if (motion==='slide') plank(m,-.49,.844,.077*d,.494,.148,.077*d,.153,.065,c);
    }
    if (motion==='stairs') for (let i=0;i<6;i++) m.box(.422-i*.171,.166+i*.129,0,.172,.094,.522,colors[i%2]);
  } else if (motion==='portal') {
    stones(m,.449,10,slate);
    loop(m,0,.71,0,.401,.531,.07,grape,14);
    for (let i=0;i<8;i++) m.group(0,.711,0,0,()=>{
      m.frustum(0,.506,0,.081,.018,.19,i%2?glass:gold,5);
    },1,0,i*.785);
  } else {
    const ledge=motion==='ledge';
    for (const d of sides) {
      m.frustum(.433*d,.198,0,.114,.11,.431,frame,8);
      if (ledge) m.frustum(.206*d,.156,0,.232,.172,.405,slate,6);
      else for (const z of sides) m.rod(.434*d,.127,.209*z,.434*d,.687,.209*z,.037,frame,7);
    }
    if (id.includes('bridge')||id.includes('plank')||ledge) {
      for (let j=-3;j<=3;j++) m.box(.151*j,.339+j*j*.008,0,.139,.084,.435,j%2?c:frame);
    } else {
      m.rod(-.509,.411,0,.509,.411,0,.067,c);
    }
    if (!ledge) for (const d of sides) stroke(m,[[-.434,.667,.209*d],[0,.591,.209*d],[.434,.667,.209*d]],.023,rope);
  }
  if (floating) {
    for (const d of sides) m.frustum(.413*d,.123,-.099,.06,.137,.231,glass,5);
  }
}
export function course(o,lod) {
  const id=o.objId,motion=o.def.agilityMotion||'jump';
  const rift=id.startsWith('rift'),floating=rift||id.startsWith('cloud');
  const port=id.startsWith('container'),vine=/^canopy|^supertree/.test(id),wraith=id.startsWith('wraith');
  const c=port?red:vine?jade:rift?grape:wraith?slate:floating?glass:cedar;
  const frame=floating?rift?0x473578:pearl:port?slate:wraith?0x49434f:vine?wood:teak;
  const rope=port?silver:rift?glass:vine?0xb9cf54:wraith?0xc2c5d6:jute;
  const top=motion==='zip'?1.293:motion==='climb'?1.277:1.213;
  const h={climb:1.357,rope:1.303,ledge:.598,balance:.77,slide:.939,stairs:.94,
    hop:wraith?.911:.588,zip:1.65,jump:id==='agility_course'?1.114:.563,portal:1.317}[motion]||1.044;
  return [m=>span(m,c,motion,frame,rope,top,floating,vine,id,lod),1.163,h,motion];
}

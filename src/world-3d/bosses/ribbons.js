import {finsOfTheDeep} from './reefcourt.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {contour} from '../creatures/contour.js';
import {glitter,rubyFins,lyre,ribbonHead} from './silverskin.js';
import {scroll} from './brush.js';
import {joint,bead,shade,pink,ice,sides,gleam,gold,amethyst} from './forms.js';
import {ink,frown,gaze,blush,tuft,sculpture} from './finish.js';
import {fin,fangs} from './fins.js';
import {plume} from './flight.js';
const blue=0x4e7fd7,violet=0xa348d1;

function skyRay(m,p){
  const {beat,drive,c,k,t,prep}=p;
  const f=.194*Math.sin(t*4.261)-.052+.239*prep;
  for(const d of sides)for(let i=0;i<3;i++)
    scroll(m,d*(.182+.109*i),.732+beat*.046-.029*i,-.091+.182*drive,d,.829,0x772b9c,0xfb9de7,d*.17);
  m.group(0,.651+beat*.048,.26*drive-.091*prep,.106*beat,()=>{
    joint(m,p,0,0,.112,.047,.212,chip=>{
      contour(m,[[-.411,0,-.06,-.06],[-.31,.086,-.095,.041],
        [-.189,.181,-.11,.128,.073],[-.066,.251,-.133,.174,.136],
        [.063,.289,-.145,.152,.127],[.223,.236,-.106,.103],
        [.313,.12,-.076,.054],[.365,0,-.03,-.03]],c,{belly:0x431945,back:k,n:18});
      if(!chip)for(let j=-2;j<=2;j++){
        const x=j*.089,y=.114-.012*j*j;
        m.curve([[x,y-.022,.098,.066,k],[x,y+.061,.029,.071,0x953dbb],
          [x*1.29,y+.118,-.113,.061,0x8137ac],[x*1.56,y+.126,-.223,.043,0x9a4dbc],
          [x*1.49,y+.075,-.279,.027,pink],[x*1.36,y+.032,-.247,.003,k]],9);
      }
      if(!chip)for(let j=-1;j<=1;j++)m.curve([[j*.139,.093,.144,.071,0x62278e],[j*.17,.18,.073,.059,0x953dbb],
        [j*.192,.213,-.066,.042,amethyst],[j*.189,.183,-.136,.024,pink],[j*.168,.147,-.091,.008,pink]],8);
    });
    for(const d of sides){
      gaze(m,d*.098,.036,.322,.046,1.102,0xfc8426,.389);
      m.curve([[.023*d,.071,.341,.006,gold],[.118*d,.082,.303,.02,gold],
        [.219*d,.126,.214,.018,gleam],[.311*d,.168,.114,.002,amethyst]],7);
    }
    frown(m,0,-.043,.347,.055);
    for(const d of sides) {
      m.group(d*.083,-.025,.043,d*.233,()=>{
        const wing=chip=>{
          const len=chip?.311:p.form?.lair?.668:.591;
          const frame=[
            [.052,.057,-.24,.041,.073,.231],[.256,.054,-.39,.289,.114,.253],
            [.394,.047,-.324,.622,.196,.239],[.578,.089,-.247,.841,.223,.17],
            [.752,.121,-.178,1,.19,.09],[.938,.098,-.067,1.072,.13,.034],
            [1.129,.051,-.023,1.141,.059,-.012]
          ].map(([u,v,w,x,y,z])=>[[u*d*len,v,w],[x*d*len,y,z]]);
          if(p.form?.lair&&!chip)for(let j=2;j<7;j++){
            const t=(j-1)*.2;
            for(const a of frame[j]){
              a[0]*=1+.126*t;
              a[1]+=.29*t*t-.057*t;
              a[2]-=.251*t*t+.203*t;
            }
          }
          const at=vane(m,frame,0x1d8dac,0x292366,{camber:.043,vein:0x2dabc4,axis:[0,1,0]});
          if(!chip&&p.form?.lair)for(let j=2;j<=4;j++){
            const [x,y,z]=frame[j][0];
            vaneTip(m,[x,y,z],[x+.071*d,y-.053,z-.197],[x+.175*d,y+.087*beat,z-.237-.063*j],
              [.062,.014,.046],j%2?0x3957bb:0x26939e,gold,[0,1,0]);
          }
          m.curve(frame.map((r,i)=>[...r[1],.033-.0047*i,chip?ink:i>4?pink:k]),8);
          if(!chip)for(let j=1;j<6;j++){
            const u=j/7;
            const row=[];
            for(let i=0;i<=6;i++)row.push([...at(u+.123*(i/6),i/6,.003),i===6?.004:.007,i%3?gold:gleam]);
            m.sweep(row,5);
            if(j<5)bead(m,...at(u+.085,.377,.003),.014,ice);
          }
        };
        if(d<0)joint(m,p,2,-.392,.199,.064,.184,wing);
        else wing(false);
      },1,.18,d*(f-.185*drive));
    }
    joint(m,p,1,-.174,-.282,-.226,.17,chip=>{
      const path=[[0,0,-.129,.126,c],[-.166,-.145,-.203,.101,c],[-.224,-.262,-.164,.081,k],
        [.008,-.379,-.073,.074,c],[.191,-.339,.021,.057,k]];
      if(!chip)path.push([.24,-.221,.102,.047,0x9e52bd],[.143,-.177,.119,.026,amethyst],[.106,-.263,.134,.002,pink]);
      m.curve(path,10);
      if(!chip&&!p.form?.lair)for(const d of sides){
        const [x,y,z]=path[3];
        m.curve([[x,y,z,.038,k],[x+.157*d,y-.067,z-.039,.025,amethyst],
          [x+.377*d,y-.074,z-.134,.015,pink],[x+.506*d,y+.081+.042*p.beat,z-.209,.004,ice]],6);
      }
      if(!chip){
        const rows=path.slice(1,-1).map(([x,y,z,r],i)=>[x+.019*(i%2),y-.013,z+r,.011,i%2?gold:gleam]);
        m.sweep(rows,6);
      }
    });
  },1,.226*drive,.093*beat);
}
function streamer(m,p,chip){
  const {c,k,accent,beat}=p;
  const rim=0xfc8ded;
  const span=chip?.113:.339;
  for(const d of sides){
    const rays=[];
    for(let j=0;j<=8;j++){
      const u=j/8,h=.036+.268*Math.sin(3.07*u)*(j%2?.79:1);
      const Z=.092-.288*u,X=d*(.103-.019*u);
      rays.push([[X,.064,Z],[X+d*(.043+Math.sin(2.82*u)*.432)*span,h*span*2.449+.054,Z-u*span*1.263]]);
    }
    fin(m,rays,accent,rim,.012,0x6d289e);
    if(!chip)for(let i=0;i<(m.coarse?2:5);i++){
      const x=d*(.063+.031*i),a=.041+.102*i;
      plume(m,x,.078-i*.016,.023,.052,.417-i*.02,0x572895,-d*a,-1.024-i*.103,rim,.212);
    }
    if(!chip){
      m.curve([[.091*d,.087,-.017,.019,accent],[.148*d,.236,-.183,.026,accent],[.177*d,.21,-.311,.014,rim],
        [.211*d,.256,-.409,.003,pink]],6);
    }
  }
}
function ribbonFace(m,p,big){
  const {c,k,accent,drive,beat}=p;
  const front=big?.276:.257;
  sculpture(m,'ribbon/'+p.key+'/'+c,q=>{
    const w=big?.245:.191;
    contour(q,[[-.279,0,.021,.021],[-.163,w*.61,-.111,.107],
      [-.063,w*.856,-.147,.143,.091],[.041,w,-.154,.184,.017],
      [.152,w*.896,-.159,.143,.141],[.217,w*.723,-.141,.101],
      [.262,w*.422,-.084,.062],[.277,0,-.012,-.012]],c,{belly:k,back:shade(c,1.22),n:16});
    for(const d of sides){
      const x=big?.144:.116;
      gaze(q,d*x,.056,.177,.044,1.29,0x3b123e,.698);
      blush(q,d*(x+.03),-.006,.133,.044,.937);
      q.curve([[d*.039,.066,.21,.012,c],[d*x,.106,.152,.036,shade(c,1.268)],
        [d*(x+.027),.136,.029,.022,accent],[d*(x+.053),.176,-.074,.002,accent]],7);
      for(let i=0;i<3;i++)bead(q,(x+.052)*d,i*.021,-.016-i*.053,.01,pink);
    }
  });
  const jaw=chip=>{
    m.group(0,big?-.026:-.013,.213,0,()=>fangs(m,p,big?.263:.151,chip,big?0xae497f:accent,big),big?1.044:1,big?-.236:0);
    if(!big&&!chip)for(const d of sides) {
      const h=.061+.074*beat;
      m.curve([[.114*d,-.056,.244,.022,accent],[.269*d,-.02,.289,.013,pink],
        [.304*d,h,.266,.008,pink],[.273*d,h+.039,.196,.001,ice]],6);
    }
  };
  joint(m,p,1,0,-.036,front,big?.188:.114,jaw);
}

// A low, heavy ambush coil, a high arched night ribbon and a tighter
// upright eel. The snout, neck, dorsal and targeting markers read the
// same joints so the outlines survive a fast turn or a broken crest.
const lowJaw=[
  [-.354,.228,-.283],[-.207,.119,-.144],[.016,.103,-.242],[.192,.213,-.287],
  [.052,.296,-.069],[-.169,.31,.085],[-.401,.406,.038],[-.416,.61,-.094],[-.177,.718,-.109]
];
const highSilk=[
  [-.121,.197,-.314],[.085,.104,-.293],[.314,.165,-.21],[.326,.328,-.019],
  [.12,.41,.181],[-.162,.424,.183],[-.313,.594,.021],[-.218,.827,-.133],[-.113,1.019,-.084]
];
const deepEel=[
  [-.224,.204,-.279],[-.071,.095,-.146],[.161,.136,.081],[.173,.262,.187],
  [-.043,.359,.211],[-.231,.458,.103],[-.238,.597,-.099],[-.159,.784,-.247],[.019,.902,-.163]
];
export function ribbon(m,p) {
  if(p.key==='monsoon_weaver')return skyRay(m,p);
  const {c,k,t,beat,drive,accent,prep}=p;
  const big=p.key==='void_jaws',oar=p.key==='abyssal_oarfish',voided=big||p.key==='void_eel_leviathan';
  const den=p.form?.lair,high=!den&&!oar;
  const x=(high&&big?.143:.202)+.087*beat;
  const y=(high?(big?.688:voided?.893:.982):.824)-(big?.131:.233)*drive+.039*prep;
  const z=.148+.368*drive-.138*prep;
  const flow=Math.sin(t*3.137)*.045;
  const path=[[-.222+flow,.194,-.319,.047,k],[-.074,.114,-.29,.067,c],
    [.16+flow,.117,-.181,.08,c],[.298+flow,.256,-.025,.096,c],[.188,.376,.047,.106,c],
    [-.056,.436,.041,.117,c],[-.259,.536,.017,.118,c],[-.254-flow,.716-.091*drive,-.051,.123,c],
    [-.111,.839-.166*drive,.016,.124,c],[x,y,z,.117,c]];
  if(den||high){
    // A broad spiral on the ocean oar and a double bend for the eel.
    // All fin roots are read back from this moving backbone.
    const sweep=high?(big?lowJaw:voided?deepEel:highSilk):oar?[
      [-.317,.173,-.341],[-.107,.104,-.232],[.199,.108,-.169],[.416,.267,-.013],
      [.293,.45,.137],[-.042,.371,.243],[-.388,.48,.102],[-.432,.762,-.091],[-.168,.94,-.064]
    ]:[
      [-.261,.161,-.28],[-.101,.094,-.399],[.19,.167,-.413],[.227,.346,-.303],
      [.009,.413,-.082],[-.294,.366,.057],[-.453,.517,.136],[-.368,.762,.048],[-.161,.803,-.062]
    ];
    for(let j=0;j<9;j++){
      const v=j/9,r=path[j][3];
      const [a,b,h]=sweep[j];
      path[j]=[a+flow*(1-v),b-.162*drive*v*v,h+.119*drive*v,r*(high?(big?1.233:.921):oar?.912:1.074),path[j][4]];
    }
  }
  joint(m,p,0,path[6][0]+.015,path[6][1]+.056,path[6][2]+.049,.149,chip=>{
    glitter(m,path,oar,voided,big,chip);
  });
  if(!voided){
    if(oar) joint(m,p,1,path[0][0]-.114,path[0][1],path[0][2],.134,chip=>lyre(m,p,path,chip));
    else lyre(m,p,path,false);
    joint(m,p,2,path[8][0]-.022,path[8][1]+.074,path[8][2]+.041,.184,chip=>rubyFins(m,p,path,oar,chip));
    m.group(x,y,z,1.057-.846*drive,()=>{ribbonHead(m,p,oar);finsOfTheDeep(m,p);},1,.294*drive-.011);
    return;
  }
  const end=chip=>{
    const [X,Y,Z]=path[0];
    if(!chip)for(const d of sides){
      const dye=0x852fa2;
      m.curve([[X+.114,Y-.047,Z+.033,.046,k],[X-.014,Y-.014,Z+.016,.066,dye],
        [X-.123,Y-.044+.112*d,Z+.046,.045,dye],
        [X-.223,Y-.055+.102*d+.028*beat,Z-.011,.008,pink]],8);
      plume(m,X,Y+.019,Z+.001,.067,.254,d<0?accent:k,-d*.556,-1.097,accent);
      bead(m,X+d*.086,Y+.116,Z-.113,.034,pink);
    }
  };
  end(false);
  joint(m,p,2,path[7][0],path[7][1]+.121,path[7][2]+.061,.157,chip=>{
    const shapes=path.slice(1,9).map(([x,y,z,r],i)=>{
      const [u,v]=path[i],[a,b]=path[i+2],ang=Math.atan2(b-v,a-u);
      const off=r*(chip?.911:p.form?.lair?(i%2?1.443:3.251):big?(i%2?1.533:2.553):(1.321+.33*i));
      return [[x,y,z],[x-Math.sin(ang)*off,Math.max(.058,y+Math.cos(ang)*off),z-.102]];
    });
    const rays=[];
    for(let i=0;i<shapes.length;i++){
      rays.push(shapes[i]);
      if(i===shapes.length-1)continue;
      const a=shapes[Math.max(0,i-1)],b=shapes[i],u=shapes[i+1],v=shapes[Math.min(i+2,shapes.length-1)];
      rays.push(b.map((arr,j)=>arr.map((val,l)=>(9*(val+u[j][l])-a[j][l]-v[j][l])/16)));
    }
    if(!chip)for(let i=3;i<9;i++){
      const [a,b,h,r]=path[i],dir=i>6?1:-1;
      const hue=0x8735be;
      const flare=big?.337:.213;
      vaneTip(m,[a,b,h-.061],[a-.143,b+dir*(flare-.112),h-.138],
        [a-.228,Math.max(.047,b+dir*flare),h-.191],[.053,.023*dir,-.011],accent,hue);
    }
    fin(m,rays,0x532791,pink,.012,accent);
    m.group(x,y,z,.917-.689*drive,()=>streamer(m,p,chip),1,.328*drive-.104);
  });
  m.group(x,y,z,.917-.689*drive,()=>{ribbonFace(m,p,big);finsOfTheDeep(m,p);},1,.328*drive-.104);
}

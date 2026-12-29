import {sculpture} from '../bosses/finish.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {boxMedusa,clover} from './medusae.js';
import {contour,marking} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import {dewdrop,puddle} from './dew.js';
import {dorsal,flipper,tailFin,gills} from './foils.js';
import {eye,cheek,shade,smile,pearl,rose,dark,gold,sides} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
export {crab,bug} from './pinchers.js';
export {serpent,reptile} from './scales.js';

export function slime(m,p) {
  const {t,hit,step,key}=p;
  const c=p.c;
  const body=.59+.03*Math.sin(t*5)+.125*Math.abs(step)-.12*hit;
  const r=.456-.539*(body-.59);
  if(key==='swamp_slime')return dewdrop(m,p,body,r);
  const mud=key==='lumpur_slime',hot=key==='slag_slime';
  const molten=hot?0xffb526:mud?0x93552e:0xffc04c;
  const top=mud?.85:hot?.89:1,ang=hot?.191:mud?.234:.336;
  const edge=puddle(m,p,[[.01,0,0,shade(c,.394)],[.021,r*.911,r*.949,shade(c,.712)],
    [body*.095,r*1.053,r,molten],[body*ang,r*.972,r*.963,c],
    [body*.482,r*.904,r*.898,c],[body*.592,r*.819,r*.817,shade(c,1.064)],
    [body*.709,r*(hot?.777:.71),r*.701,c,-.012],
    [body*top,r*(mud?.539:.476),r*.476,shade(c,.859),-.019,0,hot?-.065:.003],
    [body+.018,.129,.116,shade(c,1.128),-.031,0,hot?-.091:.016],
    [body+.026,0,0,molten,-.048,0,hot?-.109:.047]],hot?5:mud?8:6);
  surface(m,finish.matte,()=>{
    for(const d of sides){
      const a=d*.389;
      if(mud){
        m.curve([[...edge(d*.225,body*.49,.006),.007,dark],[...edge(a,body*.568,.009),.017,dark],
          [...edge(d*.551,body*.512,.005),.006,dark]],6);
      }else m.group(...edge(a,body*.486,.008),a,()=>eye(m,d*.001,0,0,.052,hot,hot?0xffaf27:null));
      if(!hot)m.group(...edge(d*.556,body*.351,.006),d*.556,()=>cheek(m,0,0,0,.048));
    }
    // Bend the lip around the moving surface, including on a landing.
    const a=hot?.142:mud?.206:.141;
    const h=hot?body*.368:body*.341,corner=hot?body*.326:h+r*a*.38;
    m.curve([[...edge(-a,corner,.005),.006,dark],[...edge(0,h,.009),.014,dark],
      [...edge(a,corner,.005),.006,dark]],6);
  });
  return edge;
}

// The shark's spine sweeps horizontally. A dolphin uses a vertical stroke
// with horizontal flukes, so their turns and tail silhouettes stay distinct.
export function swimmer(m,p) {
  const {t,hit,key}=p;
  const shark=key==='reef_shark';
  const {reach=1,fan=1,mane=1,rays=3}=p.form||{};
  const c=shark?0x3075b1:0xff83a1,fin=shark?0x1e4c8b:0xee598c;
  const trim=shark?0xfff9e6:0xffe0d5;
  const y=.448+.072*Math.sin(t*4)-.093*hit;
  const stroke=t*(shark?6.1:5.32)+hit*1.56;
  const wiggle=Math.sin(stroke)*(shark?.163:.139);
  const tx=shark?wiggle:0,ty=shark?0:wiggle;
  m.group(0,y,.193*hit,0,()=>{
    const body=contour(m,[
      [-.668,0,ty,ty,0,fin,tx],[-.595,.04,ty-.056,ty+.049,0,fin,tx],
      [-.47,.072,ty*.619-.074,ty*.619+.078,.041,c,tx*.633],
      [-.341,.112,ty*.22-.107,ty*.22+.127,.037,c,tx*.276],
      [-.171,.161,-.159,.183,.029],[-.025,.193,-.183,.214,.011],
      [.116,.207,-.186,.208,.031],[.24,.182,-.154,.185,.033],
      ...(shark?[[.354,.157,-.103,.139,-.076],[.446,.112,-.021,.092,-.17],
        [.53,.068,.012,.059,-.219],[.592,0,.024,.024]]:
        [[.329,.166,-.119,.191],[.388,.145,-.092,.154],[.426,.123,-.045,.107],[.464,.087,-.018,.033],[.482,0,.012,.012]])
    ],c,{belly:trim,n:20,bib:-.326,side:shade(c,1.076),back:shade(c,.85)});
    if(shark){
      // A smaller second dorsal and paired ventral fins on the tail stock.
      vaneTip(m,[tx*.421,.049+.317*ty,-.316],[tx*.463,.119,-.337],
        [tx*.637,.167,-.437],[0,.008,.069],c,fin,[1,0,0]);
      for(const d of sides)vaneTip(m,[d*.051,-.117,-.124],[d*.107,-.163,-.211],
        [d*.153,-.214,-.314],[.021,.014,.071],trim,fin,[d*.537,-.843,0]);
    }else{
      const [x,h,z]=body(.171,0,.002);
      m.ellipsoid(x,h,z,.033,.006,.016,0x954156,9,4);
      for(const d of sides)for(let j=0;j<9;j++){
        const angle=(.774+.469*Math.sin(j*1.592))*d;
        const [u,v,w]=body(-.282+j*.053,angle,.001);
        const r=.007+.005*Math.sin(j*2.194);
        m.ellipsoid(u,v,w,r,r*.786,r*1.644,0xffceb5,6,4);
      }
    }
    if(p.form?.sections){
      const n=shark?Math.min(6,rays):2;
      for(const d of sides){
        for(let j=0;j<n;j++){
          const z=-.251-.184*j/n,a=body(z,d*(shark?.229:1.31));
          vaneTip(m,a.slice(0,3),[a[0]+d*.034,a[1]+.033*fan,z-.031],
            [a[0]+d*(shark?.037:.101)*reach,a[1]+(shark?.066:.027)*mane,z-.064],
            [0,.017,.036],c,fin,[d,0,0]);
        }
      }
    }
    // Reuse the foils independently of the bend in the tail. The delay
    // between peduncle and flukes gives the swimming stroke a soft return.
    m.group(0,.119,0,0,()=>m.group(0,-.119,0,0,()=>{
      sculpture(m,'dorsal/'+key,q=>dorsal(q,c,fin,shark));
    }),.69+.31*fan);
    const flex=.291*Math.cos(stroke-.628);
    for(const d of sides){
      m.group(d*.143,-.032,.081,-d*.147,()=>{
        sculpture(m,'flipper/'+key+'/'+d,q=>flipper(q,d,c,fin,shark));
      },1,-.131*hit,d*(.129*Math.sin(t*4.28)-.164*hit));
      m.group(tx,ty,-.593,shark?-flex:0,()=>{
        const len=(shark?(d>0?.312:.211):.308)*(.717+.283*reach);
        sculpture(m,'tail-fin/'+key+'/'+d+'/'+len,q=>tailFin(q,d,len,c,fin,shark));
      },1,shark?0:flex,shark?.12*wiggle:1.571);
      const [x,y,z]=body(shark?.375:.354,(shark?1.358:1.496)*d,0);
      m.group(x,y,z,d*(shark?1.125:1.026),()=>{
        const r=shark?.032:.039;
        m.ellipsoid(0,0,-.004,r*1.324,r*1.153,r*.589,shade(fin,.739),10,6);
        eye(m,0,0,0,r,false,shark?0x739b9c:0x493952);
      });
      if(shark){
        gills(m,body,d,fin);
        marking(m,body,[[-.512,1.509*d,.001],[-.32,1.621*d,.007],
          [-.113,1.736*d,.012],[.033,1.882*d,.005]],0x9ccae3);
        if(!m.coarse)for(let j=0;j<3;j++){
          const z=-.317+.09*j;
          marking(m,body,[[z,.237*d,.004],[z+.033,.827*d,.017],[z+.028,1.303*d,.001]],shade(c,.699));
        }
        marking(m,body,[[.47,1.421*d,.001],[.496,1.607*d,.01],[.512,1.728*d,.002]],0x142837);
        marking(m,body,[[.293,1.81*d,.001],[.356,2.05*d,.013],[.441,2.38*d,.021],
          [.481,3.145*d,.017]],dark);
      }else{
        marking(m,body,[[.249,1.12*d,.001],[.331,1.379*d,.027],[.424,1.87*d,.002]],shade(fin,.946));
        marking(m,body,[[.241,1.51*d,.001],[.272,1.802*d,.022],[.342,1.932*d,.027],
          [.389,1.902*d,.001]],rose);
      }
    }
    if(shark){
      m.ellipsoid(0,-.048,.415,.143,.065+hit*.034,.095,dark,14,7);
      for(let j=-2;j<=2;j++)
        m.frustum(j*.054,-.036+hit*.011,.503-.014*j*j,0,.019,.057,pearl,5);
      m.group(0,-.087,.287,0,()=>{
        contour(m,[[-.171,0,-.021,-.021],[-.026,.157,-.089,.041],
          [.069,.154,-.076,.024],[.158,.125,-.057,.001],[.216,.061,-.034,-.004],
          [.224,0,-.011,-.011]],trim,{n:14,belly:shade(trim,.881)});
        for(let j=-2;j<=2;j++)m.frustum(.05*j,.006,.2-.013*j*j,.014,0,.036,pearl,5);
      },1,.482*hit);
    }else{
      contour(m,[[.324,0,-.008,-.008],[.392,.114,-.049,.056],[.456,.089,-.047,.038],
        [.548,.071,-.043,.031],[.623,.056,-.048,.023],[.659,0,-.014,-.014]],
        c,{n:16,back:shade(c,1.077),belly:rose});
      m.ellipsoid(0,-.055,.467,.084,.033,.168,trim,12,6);
      for(const d of sides)m.curve([[.134*d,-.034,.392,.011,0xa83960],[.092*d,-.056,.467,.009],[.042*d,-.043,.622,.006]],6);
    }
  },1,.172*Math.sin(t*3)+.177*hit);
}
export function jelly(m,p) {
  const {t,hit,key}=p;
  const moon=key==='moon_jellyfish',lantern=key==='parade_lantern';
  const peach=p.art==='wildform_moon_jellyfish';
  const c=lantern?p.c:peach?0xf67867:moon?0x946bdd:0x3673ed;
  const k=lantern?gold:peach?0xffd486:moon?0xe8b6f9:0x5bdfff;
  const f=Math.sin(t*4),y=.804+.073*f-.194*hit;
  const rim=lantern?gold:moon?0xf18cc6:0x915df7;
  const {reach=1,fan=1,mane=1,rays=3}=p.form||{};
  const skirt=(.355-.027*f)*(.771+.229*fan);
  m.group(0,y,.155*hit,0,()=>{
    if(!moon&&!lantern)return boxMedusa(m,p,skirt,c,k,f);
    const canopy=moon?.275:.342;
    m.lathe([[-.047,0,0,rim],[-.103,skirt*.706,skirt*.706,c],
      [-.056,skirt,skirt,rim],[-.017,skirt*.977,skirt*.977,k],
      [.017,skirt*.932,skirt*.932,c],[.091,skirt*.914,skirt*.914,c],
      [canopy*.598,skirt*.793,skirt*.793,shade(c,1.162)],
      [canopy*.879,skirt*.503,skirt*.503,c],[canopy,skirt*.231,skirt*.231,k],[canopy*1.02,0,0]],20,true,true);
    const n=moon?8+rays:10+rays;
    for(let i=0;i<n;i++){
      const a=i*6.2832/n,u=Math.sin(a),v=Math.cos(a);
      m.group(0,0,0,a,()=>{
        const lobe=[];
        for(let j=0;j<=6;j++){
          const f=j/6,s=(f-.5)*6.2832/n;
          lobe.push([[skirt*Math.sin(s),.003,skirt*Math.cos(s)*.951],
            [skirt*Math.sin(s)*1.095,-.071-.071*mane*Math.sin(Math.PI*f)**.681,skirt*Math.cos(s)*1.061]]);
        }
        vane(m,lobe,c,rim,{vein:k});
      });
      if((!moon||i%2===0)&&i&&Math.abs(a-6.283)>.477){
        const arc=[[.216,1],[.501,.879],[.792,.598],[.914,.091/canopy],[.937,.018/canopy],[.989,-.019/canopy]];
        m.sweep(arc.map(([r,h],j)=>[u*r*skirt,canopy*h,v*r*skirt,j===0?.003:.009,k]),6);
      }
    }
    if(moon)clover(m,skirt,canopy,peach);
    const arms=moon?4+rays:6+rays;
    const long=p.form?.stage==='ancient',cape=p.form?.stage==='elder';
    for(let j=0;j<arms;j++){
      const a=j*6.2832/arms,x=.202*Math.sin(a),z=.197*Math.cos(a);
      const radius=moon?.052:j%2?.024:.019;
      const length=(moon?.374+.053*(j%2):.476+.061*(j%3))*(.79+.21*reach);
      const tips=[],steps=m.coarse?7:14;
      for(let i=0;i<=steps;i++){
        const s=i/steps,dx=Math.sin(t*4.256+a+s*5.728),dz=Math.cos(t*4+a-s*4.291);
        const wave=Math.sin(s*2.682);
        const arc=moon?.067:.105,trail=moon?(long?.16:.08):.162;
        const r=radius*(1.186-.339*wave+.177*Math.cos(s*7.87))*(1-s**8)+.002;
        tips.push([x*(1+wave*.352)+s*(arc*dx-trail),-.062-s*length,
          z*(1+wave*.377)+dz*arc*s+.361*hit*s,r,s>.894?k:j%2?c:rim]);
      }
      m.sweep(tips,9,true);
      if(j%2&&moon&&(!m.coarse||cape))vane(m,tips.map(([x,y,z,r],j)=>{
        const w=r*(1.142+.203*Math.cos(j*1.658));
        return [[x-w,y,z-.011],[x+w,y,z+.007]];
      }),k,c);
      if(!m.coarse)m.sweep(tips.map(([x,y,z,r])=>[x+r*.441,y,z+r*.839,.002+.156*r,k]),4);
    }
    for(const d of sides){
      const z=skirt*.898;
      if(moon){
        if(peach)m.curve([[d*.183,.043,z-.023,.009,dark],[d*.141,.079,z+.008,.015],
          [d*.102,.081,z+.026,.015],[d*.073,.062,z+.036,.01]],7);
        else{
          m.sweep([[d*.188,.109,z-.025,.013,dark],[d*.087,.063,z+.037,.015],[d*.192,.017,z-.004,.012]],6);
          m.sweep([[d*.207,.066,z-.03,.011,dark],[d*.091,.063,z+.037,.01]],6);
        }
      }else eye(m,d*.136,.071,z,.052);
      cheek(m,d*.207,.014,skirt*.805,.054);
    }
    smile(m,0,.004,skirt+.02,.045,.012);
    if(lantern)for(const d of sides)m.curve([[d*.091,.257,.192,.014,gold],[d*.215,.143,.226,.021],
      [d*.28,.086,.208,.019],[d*.286,.149,.171,.008]],6);
    if(!m.coarse)for(let j=0;j<4;j++){
      const a=-.536-.179*j;
      bead(m,skirt*Math.sin(a)*.788,canopy*.61,skirt*Math.cos(a)*.788,.023-j*.004,pearl);
    }
  });
}

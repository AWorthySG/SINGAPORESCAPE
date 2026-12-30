import {pouring} from '../forms/ooze.js';
import {pelagic,hide,snap} from '../forms/pelagic.js';
import {sculpture} from '../bosses/finish.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {boxMedusa,clover} from './medusae.js';
import {contour,marking,rosette} from './contour.js';
import {vane,vaneTip} from './vanes.js';
import {dewdrop,puddle} from './dew.js';
import {dorsal,flipper,tailFin,gills} from './foils.js';
import {eye,cheek,shade,smile,pearl,rose,dark,gold,sides} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
export {crab,bug} from './pinchers.js';
export {serpent,reptile} from './scales.js';

export function slime(m,p) {
  const {key,c}=p;
  const form=pouring(p);
  const {body,r,ridge,n,lean}=form;
  if(key==='swamp_slime')return dewdrop(m,p,form);
  const mud=key==='lumpur_slime',hot=key==='slag_slime';
  const molten=hot?0xffb526:mud?0x93552e:0xffc04c;
  const top=mud?.85:hot?.89:.907,ang=hot?.191:mud?.234:.336;
  const neck=(mud?.402:hot?.391:.514)+ridge;
  const edge=puddle(m,p,[[.01,0,0,shade(c,.394)],[.021,r*.911,r*.949,shade(c,.712)],
    [body*.095,r*1.053,r,molten],[body*ang,r*(mud?.877:hot?.967:1.014),r*.963,c],
    [body*.482,r*(mud?.782:.929),r*.898,c],[body*.592,r*(hot?.754:.838),r*.817,shade(c,1.064),-.008,0,lean*.274],
    [body*.709,r*(hot?.669:mud?.593:.719),r*.701,c,-.012,0,lean*.422],
    [body*top,r*neck,r*.476,shade(c,.859),-.019,0,lean*.888],
    [body+.018,.129,.116,shade(c,1.128),-.031,0,lean],
    [body+.026,0,0,molten,-.048,0,lean*1.1]],n);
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
  const plan=pelagic(p,shark);
  const {width:w,crown:h,hull:b,phase,rank,beak,field}=plan;
  const shape=key+'/'+rank+'/'+field;
  const {reach=1,fan=1,mane=1,rays=3}=p.form||{};
  const c=shark?0x3075b1:0xff83a1,fin=shark?0x1e4c8b:0xee598c;
  const trim=shark?0xfff9e6:0xffe0d5;
  const y=.448+.072*Math.sin(t*4)-.093*hit;
  const stroke=t*(shark?6.1:5.32)*(1-.08*(plan.wing-1))+hit*1.56+phase;
  const wiggle=Math.sin(stroke)*(shark?.163:.139);
  const tx=shark?wiggle:0,ty=shark?0:wiggle;
  m.group(0,y,.193*hit,plan.yaw,()=>{
    const body=contour(m,[
      [-.668,0,ty,ty,0,fin,tx],[-.595,.04,ty-.056,ty+.049,0,fin,tx],
      [-.47,.072,ty*.619-.074,ty*.619+.078,.041,c,tx*.633],
      [-.341,.112*b,ty*.22-.107*b,ty*.22+.127*b,.037,c,tx*.276],
      [-.171,.161*b,-.159*b,.183*b,.029],[-.025,.193*b,-.183*b,.214*b,.011],
      [.116,.143+.064*w,-.186*b,.208*b,.031],[.24,.091*(1+w),-.154,.185*h,.033],
      ...(shark?[[.354,.157*w,-.103,.139*h,-.076],[.446,.112*w,-.021,.092*h,-.17],
        [.53,.068*w,.012,.059*h,-.219],[beak,0,.024,.024]]:
        [[.329,.166*w,-.119,.191*h],[.388,.145*w,-.092,.154*h],[.426,.123*w,-.045,.107*h],
          [.464,.087,-.018,.033],[.482,0,.012,.012]])
    ],c,{belly:trim,n:20,bib:-.326,side:shade(c,1.076),back:shade(c,.85)});
    hide(m,plan,body,shark,c,fin);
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
      sculpture(m,'dorsal/'+shape,q=>dorsal(q,c,fin,shark,plan));
    }),.69+.31*fan);
    const flex=.291*Math.cos(stroke-.628);
    for(const d of sides){
      m.group(d*.141*b,-.032,.081,d*(plan.rake-.99)*.531-d*.167,()=>{
        sculpture(m,'flipper/'+shape+'/'+d,q=>flipper(q,d,c,fin,shark,plan));
      },1,-.131*hit,d*(.207*Math.sin(t*4.28+phase)-.164*hit+plan.roll*.291));
      m.group(tx,ty,-.593,shark?-flex:0,()=>{
        const len=(shark?(d>0?.312:.211):.308)*(.717+.283*reach);
        sculpture(m,'tail-fin/'+shape+'/'+d+'/'+len,q=>tailFin(q,d,len,c,fin,shark,plan));
      },1,shark?0:flex,shark?.12*wiggle:1.571);
      const [x,y,z]=body(shark?.375:.354,(shark?1.358:1.496)*d,0);
      m.group(x,y,z,d*(shark?1.125:1.026),()=>{
        const r=(shark?.032:.039)*(rank===1?1.29:1);
        m.ellipsoid(0,0,-.004,r*1.324,r*1.153,r*.589,shade(fin,.739),10,6);
        eye(m,0,0,0,r,shark,shark?0x739b9c:0x493952,d);
      });
      if(shark){
        gills(m,body,d,fin);
        marking(m,body,[[-.512,1.509*d,.001],[-.32,1.621*d,.007],
          [-.113,1.736*d,.012],[.033,1.882*d,.005]],0x9ccae3);
        rosette(m,body,.305,d*1.281,.017,.056,0x102e48);
        if(m.coarse<2)for(let j=0;j<4;j++){
          const z=-.317+.096*j;
          marking(m,body,[[z,.237*d,.004],[z+.033,.827*d,.017],[z+.028,1.303*d,.001]],shade(c,.699));
        }
        if(m.coarse<2)for(let j=0;j<7;j++){
          const z=-.278+.094*j,a=1.056+.149*Math.sin(j*2.68);
          rosette(m,body,z,d*a,.012+.005*Math.cos(4.51*j),.061,0x86bdd0);
        }
        marking(m,body,[[.357,.773*d,.002],[.394,.951*d,.013],[.431,1.139*d,.001]],shade(c,.74));
        marking(m,body,[[.47,1.421*d,.001],[.496,1.607*d,.01],[.512,1.728*d,.002]],0x142837);
        marking(m,body,[[.293,1.81*d,.001],[.356,2.05*d,.013],[.441,2.38*d,.021],
          [.481,3.145*d,.017]],dark);
      }else{
        // Pale sweeping flank of the Indo-Pacific humpback dolphin.
        marking(m,body,[[-.422,1.944*d,.002],[-.292,1.712*d,.028],[-.189,1.501*d,.036],
          [-.036,1.574*d,.029],[.122,1.905*d,.009],[.199,2.087*d,.003]],0xffb4a3);
        rosette(m,body,.287,d*1.86,.051,.175,0xea536c,0xfa7688);
        marking(m,body,[[.249,1.12*d,.001],[.331,1.379*d,.027],[.424,1.87*d,.002]],shade(fin,.946));
        marking(m,body,[[.241,1.51*d,.001],[.272,1.802*d,.022],[.342,1.932*d,.027],
          [.389,1.902*d,.001]],rose);
      }
    }
    if(shark)snap(m,plan,hit,trim);
    else{
      contour(m,[[.324,0,-.008,-.008],[.392,.114,-.049,.056],[.456,.089,-.047,.038],
        [.449+(beak-.449)*.469,.071,-.043,.031],[beak-.035,.056,-.048,.023],[beak,0,-.014,-.014]],
        c,{n:16,back:shade(c,1.077),belly:rose});
      m.group(0,-.059,.39,0,()=>{
        const end=beak-.39;
        contour(m,[[-.051,0,.002,.002],[0,.093,-.034,.024],
          [end*.41,.076,-.034,.012],[end*.797,.066,-.021,.014],[end,0,.003,.003]],trim,{n:14,back:0x994358});
      },1,.031+.2*hit);
      for(const d of sides)m.curve([[.134*w*d,-.034,.392,.011,0xa83960],[.092*d,-.056,.467,.009],[.042*d,-.043,beak-.035,.006]],6);
    }
  },1,.172*Math.sin(t*3+phase)+.177*hit+plan.pitch,plan.roll);
}
export function jelly(m,p) {
  const {t,hit,key}=p;
  const moon=key==='moon_jellyfish',lantern=key==='parade_lantern';
  const peach=p.art==='wildform_moon_jellyfish';
  const c=lantern?p.c:peach?0xf67867:moon?0x946bdd:0x3673ed;
  const k=lantern?gold:peach?0xffd486:moon?0xe8b6f9:0x5bdfff;
  const field=!!p.form?.habitat;
  const shape=moon?(p.form?.stage==='elder'?1:p.form?.stage==='ancient'?2:0)+(field?3:0):0;
  const lag=moon?shape*1.564:lantern?0:(p.form?.rank||0)*1.89+(field?3.53:0);
  const f=Math.sin(t*4+lag),y=.804+.073*f-(lantern?.194:.109)*hit;
  const bank=moon?[0,.163,-.169,-.186,.102,-.379][shape]*(1-hit):0;
  const rim=lantern?gold:moon?0xf18cc6:0x915df7;
  const {reach=1,fan=1,mane=1,rays=3}=p.form||{};
  const skirt=(.355-.027*f)*(.771+.229*fan)*(moon?[1,1.102,.962,.936,1.019,.873][shape]:1);
  m.group(0,y,.155*hit,0,()=>{
    if(!moon&&!lantern)return boxMedusa(m,p,skirt,c,k,f,y);
    const canopy=moon?[.279,.216,.352,.32,.354,.431][shape]:.342;
    m.lathe([[-.047,0,0,rim],[-.103,skirt*.706,skirt*.706,c],
      [-.056,skirt,skirt,rim],[-.017,skirt*.977,skirt*.977,k],
      [.017,skirt*.932,skirt*.932,c],[.091,skirt*.914,skirt*.914,c],
      [canopy*.598,skirt*.793,skirt*.793,shade(c,1.162)],
      [canopy*.879,skirt*.503,skirt*.503,c],[canopy,skirt*.231,skirt*.231,k],[canopy*1.02,0,0]],20,true,true);
    const n=moon?[10,13,8,9,11,14][shape]:10+rays;
    for(let i=0;i<n;i++){
      const a=i*6.2832/n,u=Math.sin(a),v=Math.cos(a);
      m.group(0,0,0,a,()=>{
        const lobe=[];
        for(let j=0;j<=6;j++){
          const f=j/6,s=(f-.5)*6.2832/n;
          lobe.push([[skirt*Math.sin(s),.003,skirt*Math.cos(s)*.951],
            [skirt*Math.sin(s)*1.095,-.071-(moon&&shape%2?.105:.071)*mane*Math.sin(Math.PI*f)**.681,skirt*Math.cos(s)*1.061]]);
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
      const radius=moon?[.052,.046,.04,.056,.041,.037][shape]:j%2?.024:.019;
      const length=(moon?[.374,.446,.446,.351,.444,.529][shape]+.063*(j%2):.476+.061*(j%3))*(.79+.21*reach);
      const tips=[],steps=m.coarse?7:14;
      for(let i=0;i<=steps;i++){
        const s=i/steps,dx=Math.sin(t*4.256+a+s*5.728+lag),dz=Math.cos(t*4+a-s*4.291);
        const wave=Math.sin(s*2.682);
        const arc=moon?(long?.117:.071):.105,trail=moon?field?(long?-.256:-.087):(long?.212:.081):.162;
        const r=radius*(1.186-.339*wave+.177*Math.cos(s*7.87))*(1-s**8)+.002;
        const xx=x*(1+wave*(moon&&cape?1.023:.352))+s*(arc*dx-trail);
        const fall=.062+s*length;
        const tuck=moon?Math.max(0,fall-(y-.108+xx*Math.sin(bank))/Math.cos(bank)):0;
        tips.push([xx,-fall+tuck*tuck/(tuck+.061),
          z*(1+wave*.377)+dz*arc*s+.361*hit*s-tuck*.471,r,s>.894?k:j%2?c:rim]);
      }
      m.sweep(tips,9,true);
      if(j%2&&moon&&(!m.coarse||cape||field))vane(m,tips.map(([x,y,z,r],j)=>{
        const w=r*((field?1.773:1.142)+.301*Math.cos(j*1.658));
        return [[x-w,y,z-.011],[x+w,y,z+.007]];
      }),k,c);
      if(!m.coarse)m.sweep(tips.map(([x,y,z,r])=>[x+r*.441,y,z+r*.839,.002+.156*r,k]),4);
    }
    for(const d of sides){
      if(moon){
        // Project the expression onto each bell instead of floating in
        // front of the smaller, narrower field forms.
        const at=(x,y,r)=>{
          const a=.93-.016*Math.min(1,y/.091);
          const z=skirt*Math.sqrt(a*a-x*x);
          return [d*x*skirt,y,z+.004,r,dark];
        };
        if(peach)m.curve([at(.489,.043,.009),at(.429,.079,.015),
          at(.263,.081,.015),at(.211,.062,.01)],7);
        else{
          m.sweep([at(.534,.109,.013),at(.256,.063,.015),at(.492,.034,.012)],6);
          m.sweep([at(.588,.066,.011),at(.256,.063,.01)],6);
        }
        m.group(...at(.561,.024,.001).slice(0,3),d*.671,()=>cheek(m,0,0,0,.05));
      }else{
        eye(m,d*.136,.071,skirt*.898,.052);
        cheek(m,d*.207,.014,skirt*.805,.054);
      }
    }
    smile(m,0,.016,moon?skirt*.956:skirt+.02,.045,.012);
    if(lantern)for(const d of sides)m.curve([[d*.091,.257,.192,.014,gold],[d*.215,.143,.226,.021],
      [d*.28,.086,.208,.019],[d*.286,.149,.171,.008]],6);
    if(!m.coarse)for(let j=0;j<4;j++){
      const a=-.536-.179*j;
      bead(m,skirt*Math.sin(a)*.788,canopy*.61,skirt*Math.cos(a)*.788,.023-j*.004,pearl);
    }
  },1,0,bank);
}

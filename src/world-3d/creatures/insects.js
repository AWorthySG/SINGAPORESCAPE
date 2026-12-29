import {hornet} from './hornet.js';
import {wingPrint,tuft} from './wingPrints.js';
import {contour,rosette,plate} from './contour.js';
import {vaneTip} from './vanes.js';
import {ruff} from './detail.js';
import {hopper,flowerMantis} from './leafWalkers.js';
import {eye,cheek,dark,gold,shade,sides,swoop,pearl} from './shapes.js';
import {bead} from '../../preview-3d/models/figure.js';
export {chitin} from './coleoptera.js';

function face(m,x,y,z,r,c,bite=false) {
  for (const d of sides) {
    eye(m,d*x,y,z,r,bite);
    if (!bite) cheek(m,d*x*1.371,y-r,z-r*.34,r*.79);
    m.rod(0,y-.068,z+.047,d*.033,y-.049,z+.042,.009,dark,5);
  }
  if (bite) for (const d of sides) m.frustum(.041*d,y-.083,z+.038,0,.027,.096,c,6);
}

export function mantis(m,p) {
  if(/locust|leaf_insect/.test(p.key))return hopper(m,p);
  return flowerMantis(m,p);
}
export function moth(m,p) {
  const {key,c,t,hit}=p;
  if(key==='wild_hornet')return hornet(m,p);
  const {stock=key,reach=1,fan=1,mane=1,habitat}=p.form||{};
  const fast=stock.endsWith('darter'),flame=stock==='emberwing_darter';
  const stripe=fast?flame?0xffcc51:0x682336:/ember|birdwing|needle/.test(stock)?gold:pearl;
  const h=(fast?.607:.667)+.088*Math.sin(t*6.46)-hit*.203;
  const power=Math.sin(t*(fast?29:14))*(fast?.414:.634);
  const fore=stock==='kaya_moth'?.324:stock==='pineveil_moth'?.589:stock==='needlewing_moth'?.281:
    stock==='domelight_moth'?.366:stock==='ribbon_silk_moth'?.572:stock==='cloudspinner'?.673:.489;
  const lower=stock==='kaya_moth'?.628:stock==='pineveil_moth'?.27:stock==='needlewing_moth'?.194:
    stock==='domelight_moth'?.42:stock==='ribbon_silk_moth'?.334:stock==='cloudspinner'?.476:.431;
  const body=flame?0xdb5222:fast?0xbb393e:shade(c,.734);
  m.group(0,h,.169*hit,0,()=>{
    const len=fast?(flame?.512:.618):.32;
    const s=.85+.15*mane;
    const skin=contour(m,[
      [-len*1.04,0,-.115,-.115],[-len*.94,fast?.017:.041,-.127,-.083,0,stripe],
      [-len*.78,fast?.028:.074,-.118,fast?-.076:.002],
      [-len*.55,fast?.036:.092,-.096,fast?-.028:.06,0,stripe],
      [-len*.38,fast?.038:.102,-.084,fast?.008:.084],
      [-len*.19,.058*s,-.08,.072,0,stripe],[0,.107*s,-.099,.118,.04,body],
      [.08,.099,-.079,.106],[.149,0,.03,.03]
    ],body,{belly:shade(body,.62),n:12});
    for(const d of sides){
      if(fast){
        for(let i=1;i<=5;i++)rosette(m,skin,-len*(.23+.12*i),d*.83,.013,.59,stripe);
        if(flame||habitat){
          const u=habitat?.171:.112;
          vaneTip(m,[0,-.098,-len*.759],[d*u*.735,-.056,-len*.941],
            [d*u,-.017,-len-.134],[.027,.029,0],stripe,body);
        }
        m.sweep([[d*.009,-.119,-len,.014,body],[d*.026,-.101,-len-.061*reach,.001,stripe]],5);
      }else{
        ruff(m,.078*d,.044,.032,d*1.099,.102,.071,.152*s,stripe,pearl,5);
        vaneTip(m,[.02*d,.076,0],[.095*d,.086,-.074],[.188*d,.041,-.116],
          [.014,.046,0],stripe,shade(body,.67));
      }
      for(let j=0;j<3;j++){
        const x=d*(.153-.016*j),y=fast?-.123:-.145,z=.166-.069*j;
        m.sweep([[.056*d,-.03,.083-.057*j,.014,body],[x,y+.064,z-.015,.01,dark],
          [x*.65,y,z+.054,.006],[x*.58,y+.005,z+.081,.001]],5,true);
      }
    }
    const brow=fast?.105:.137;
    contour(m,[[.054,0,.053,.053],[.101,.101,-.015,.149],[.157,brow,-.038,.177,.16],
      [.212,brow*.87,-.017,.153],[.256,.058,.013,.099],[.274,0,.061,.061]],c,
    {belly:fast?stripe:pearl,back:shade(c,1.21),n:14});
    for(const d of sides){
      const x=d*(fast?.099:.083);
      m.group(x,.091,.215,d*.502,()=>{
        const r=fast?.063:.049;
        m.ellipsoid(0,0,-.008,r*1.117,r*1.293,r*.93,shade(body,.582),10,6);
        eye(m,0,0,.027,r,flame,fast?0x593629:0x533e2c,d);
      });
      if(fast){
        m.sweep([[x*.38,.131,.203,.009,dark],[x*.75,.22,.208,.005],[x,.233,.206,.001]],5);
      }else{
        if(!m.coarse)for(let j=0;j<4;j++){
          const v=(j-.5)*.021;
          m.sweep([[d*v,.014,.206,.018,stripe],[d*(v+.029),-.031,.192,.024,pearl],
            [d*(v+.054),-.073+.013*j,.148,.001,stripe]],5,true);
        }
        m.group(0,.007,.051,d*.061,()=>tuft(m,p,d),.784+.163*reach);
        if(!m.coarse)ruff(m,d*.034,.143,.15,d*.3,2.7,.049,.067*fan,c,pearl,4);
      }
      // Fore and hind wings share the hinge but lead by a different angle.
      m.group(.056*d,.066,.029,0,()=>{
        for(const j of sides){
          const long=fast?(j>0?.29:.267):j>0?.33:.277;
          const roll=fast?(flame?.357:stock==='scarlet_darter'&&habitat?.523:.159):j>0?fore:lower;
          const lift=j>0?.048:-.052;
          m.group(0,lift,-.018,-d*.171,()=>{
            m.group(d*long*.792,0,0,0,()=>wingPrint(m,p,d,j,long,fast?.072:.17,fast));
          },1,0,j*d*roll);
        }
      },1,fast?(flame?-.971:-1.232):-.421,d*((fast?flame?.219:stock==='scarlet_darter'&&habitat?.318:.049:habitat?.077:.197)+power));
    }
    if(!fast&&!stock.includes('ore_butterfly')){
      m.curve([[0,.04,.245,.012,dark],[0,-.043,.299,.01],[.018,-.109,.265,.008],
        [.039,-.091,.208,.006],[.047,-.049,.236,.004],[.04,-.072,.267,.001]],5);
    }
    if(habitat==='pale'&&!fast)ruff(m,0,.053,.208,0,.3,.066,.085,pearl,c);
  },1,hit*.727);
}
// Shoulder plates pivot over the curved spine. The legs run a wave
// down each side without detaching the first plate during a lunge.
function centipede(m,p){
  const {t,c,hit}=p;
  const {rays=3,stage,habitat}=p.form||{};
  const old=stage==='elder',high=stage==='ancient',curve=habitat?.211:high?.193:old?.151:.114;
  const count=10+Math.min(4,rays-3);
  const arch=high&&habitat;
  const tailLift=arch?.467:habitat&&!old?.191:0;
  const raise=u=>tailLift*Math.max(0,(u-.652)/.348)**2;
  const pos=i=>{
    const u=i/count;
    return [curve*Math.sin(u*(high?6.2:old?9.6:7.7)+t*4.24),
      .117+((arch?.264:high?.375:old?.221:habitat?.287:.174)+.146*hit)*Math.max(0,1-u*2.117)**2+
        raise(u),
      .409-(.952+.063*(count-10))*u+.228*hit*(1-u)+(arch?.172:0)*Math.max(0,(u-.712)/.288)**2];
  };
  for(let i=1;i<=count;i++){
    const [x,y,z]=pos(i),a=pos(i-1),b=pos(i+1);
    const yaw=Math.atan2(a[0]-b[0],a[2]-b[2]);
    const h=-Math.atan2(a[1]-b[1],Math.hypot(a[0]-b[0],a[2]-b[2]));
    const r=1-.377*(i/count)**3;
    const f=Math.hypot(a[2]-z,a[0]-x,a[1]-y);
    m.group(x,y,z,yaw,()=>{
      const k=shade(c,.613);
      const carapace=contour(m,[[-.103,0,.011,.011],[-.067,.107*r,-.06*r,.102*r],
        [-.034,.143*r,-.079*r,.118*r,0,shade(c,1.15)],[.024,.137*r,-.073*r,.104*r],
        [.046,.124*r,-.067*r,.091*r,0,k],[f*.931,.091*r,-.063*r,.063*r],[f+.047,0,0,0]],
        c,{n:12,belly:k});
      if(high||habitat)for(const d of sides){
        m.sweep([[d*.072*r,.069*r,0,.032,c],[d*.122*r,.094*r,-.024,.016,k],
          [d*(high?.214:.149)*r,(habitat?.182:.147)*r,-.062,.001,gold]],5,true);
      }
      if(old)plate(m,carapace,-.024,0,.092,1.394,i%2?gold:c,.056);
      if(!m.coarse)for(const d of sides)plate(m,carapace,-.024,1.433*d,.031,.34,shade(gold,.861));
    },1,h);
    for(const d of sides){
      const gait=Math.sin(t*9.8-i*.773+d*1.571);
      const tipZ=z+.064*gait;
      const foot=.018+.061*Math.max(0,Math.cos(t*9.8-i*.773+d*1.571))+raise(i/count);
      m.sweep([[x+d*.079*r,y,z,.028,shade(c,.69)],[x+d*.154*r,y+.028,z+.02,.035,gold],
        [x+d*.202*r,y*.7+.3*raise(i/count),tipZ,.022,0xf8942e],[x+d*.216*r,foot,tipZ+.028,.016,gold],
        [x+d*.191*r,foot-.012,tipZ+.056,.002,dark]],6,true);
      if(i===count)m.curve([[x,y,z,.036,c],[x+d*.08,y+.019,z-.057,.022,gold],
        [x+d*.113,y+.128,z-.096,.011,c],[x+d*.152,y+.206,z-.057,.001,dark]],6);
    }
  }
  m.group(...pos(0),.23*Math.cos(t*4.24),()=>{
    contour(m,[[-.214,0,-.06,-.06],[-.127,.102,-.118,.087],
      [-.039,.171,-.13,.141],[.034,.18,-.131,.167],[.107,.134,-.119,.113],
      [.154,.08,-.074,.028],[.181,0,-.041,-.041]],shade(c,1.132),{n:14,belly:shade(c,.657)});
    face(m,.092,.019,.132,.038,pearl,true);
    for(const d of sides){
      const f=.043*Math.sin(t*6.17+d);
      if(stage||habitat)for(let j=0;j<(old?2:3);j++){
        vaneTip(m,[d*.113,.043,-.039],[d*.202,.139-.061*j,-.081],
          [d*(.26+.064*j),.256-.102*j+(arch?.151:0),-.117],[.024*d,.037,0],j%2?c:gold,shade(c,.689));
      }
      m.curve([[d*.081,.11,.031,.027,c],[d*.113,.18,.066,.023,gold],
        [d*.221,.241,.097,.019,0xd78336],[d*.292,.239+f,.126,.016,gold],
        [d*.319,.182+f,.153,.004,dark]],6);
      m.curve([[d*.1,-.064,.086,.038,c],[d*.113,-.08,.164,.031,pearl],
        [d*(.091-.042*hit),-.096,.218,.021,pearl],[d*(.044-.034*hit),-.143,.24,.002,0xa26633]],7);
    }
  },1,.167+.184*hit);
}

function coil(m,p,jade){
  const base=jade?0x1a7d68:0xcd4c23;
  const light=jade?0x94fb8b:0xffce3b;
  const n=m.coarse?38:66;
  for(const d of sides){
    const cable=[];
    const rib=[];
    for(let j=0;j<=n;j++){
      const u=j/n,a=13.346*u-.977,r=.012+.273*u**1.408;
      const b=.02+.079*u;
      const x=d*(.218-.135*u*u);
      const y=.397+Math.sin(a)*r,z=-.171+Math.cos(a)*r;
      cable.push([x,y,z,b,j%4===0?shade(base,.811):base]);
      rib.push([x+d*b*.933,y,z,b*.174,light]);
      if(!m.coarse&&j%3===1)bead(m,x+d*b*.827,y-.019*Math.cos(a),z+.023*Math.sin(a),b*.23,light);
    }
    m.sweep(cable,m.coarse?7:10,true);
    m.sweep(rib,5,true);
  }
  m.lathe([[.103,0,0,base,-.192],[.173,.127,.243,base,-.184],
    [.326,.189,.318,shade(base,.93),-.154],[.466,.154,.293,base,-.148],
    [.569,.124,.237,base,-.139],[.662,.096,.161,base,-.138],[.673,0,0,base,-.127]],16,true,true);
  if(jade)for(const d of sides){
    for(let i=0;i<3;i++){
      const x=(.052+.047*i)*d;
      vaneTip(m,[x,.531,-.182],[x*1.372,.714,-.269+i*.047],
        [d*(.231+.082*i),.896-.099*i,-.296+.094*i],[.064*d,.051,.026],light,base);
    }
  }
  m.lathe([[.581,.066,.064,base,-.133],[.669,.113,.117,gold,-.133],
    [.692,.119,.114,shade(gold,.599),-.133],[.709,.055,.058,gold,-.133],
    [.743,.045,.042,light,-.133],[.781,0,0,pearl,-.133]],10,true);
}

export function segmented(m,p) {
  const {key,t,c,hit}=p;
  if(key.includes('centipede'))return centipede(m,p);
  const jade=p.art==='wildform_lantern_snail';
  const x=.094*Math.sin(t*3.82),h=.289+.079*hit,z=.383+.227*hit;
  const foot=contour(m,[[-.646,0,.043,.043],[-.537,.12,.013,.132],
    [-.389,.169,.011,.207],[-.143,.191,.008,.242],[.048,.186,.011,.275],
    [.168,.143,.021,.293,-.156,c,.034*x],[z-.093,.126,.06,h+.067,.054,c,x*.778],
    [z,.152,h-.171,h+.116,.037,c,x],[z+.103,.109,h-.106,h+.084,.06,c,x],
    [z+.157,0,h-.036,h-.036,0,c,x]],c,{n:16,belly:0xffdc92,bib:-.349});
  m.group(0,0,0,.04*Math.sin(t*3.113),()=>coil(m,p,jade),1,.047*hit);
  for(const d of sides){
    const f=.045*Math.sin(t*3.443+d);
    m.curve([[x+.06*d,h+.041,z+.029,.031,c],[x+.107*d,h+.16,z+.04,.019,c],
      [x+.153*d,h+.209+f,z+.077,.022,shade(c,1.164)],[x+.142*d,h+.269+f,z+.101,.048,c]],8);
    eye(m,x+.142*d,h+.269+f,z+.138,.054,false,jade?0x46ffbb:0xf8ac24);
    cheek(m,x+d*.085,h-.036,z+.114,.039);
    for(let j=0;j<8;j++)rosette(m,foot,-.497+j*.099,d*(1.687+.166*(j%2)),.023,.107,0xf9d66a);
  }
  m.curve([[x-.047,h-.032,z+.146,.003,dark],[x,h-.061,z+.152,.012,dark],
    [x+.047,h-.032,z+.146,.003,dark]],5);
}

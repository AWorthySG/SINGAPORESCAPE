import {hornet} from './hornet.js';
import {wingPrint,tuft} from './wingPrints.js';
import {contour,rosette} from './contour.js';
import {vaneTip} from './vanes.js';
import {ruff} from './detail.js';
import {hopper,flowerMantis} from './leafWalkers.js';
import {eye,cheek,dark,gold,shade,sides,swoop,pearl} from './shapes.js';
import {bead,stroke} from '../../preview-3d/models/figure.js';
export {chitin} from './coleoptera.js';

function antenna(m,c,x,y,z,dx,h,bend) {
  for (const d of sides) {
    const tip=[dx*d,y+h,z+bend];
    swoop(m,[[d*x,y,z],[(x*.572+dx*.428)*d,y+h*.809,z+bend*.244],tip],.019,c);
    bead(m,...tip,.023,c);
  }
}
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
  const power=Math.sin(t*(fast?29:14))*(fast?.39:.79);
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
        eye(m,0,0,.027,r,flame,fast?0x593629:0x533e2c);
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
          const roll=fast?.212:j>0?.476:.425;
          const lift=j>0?.048:-.052;
          m.group(0,lift,-.018,-d*.171,()=>{
            m.group(d*long*.792,0,0,0,()=>wingPrint(m,p,d,j,long,fast?.072:.17,fast));
          },1,0,j*d*roll);
        }
      },1,fast?-1.24:-.389,d*((fast?.087:.194)+power));
    }
    if(habitat==='pale'&&!fast)ruff(m,0,.053,.208,0,.3,.066,.085,pearl,c);
  },1,hit*.727);
}
export function segmented(m,p) {
  const {key,t,c,hit}=p;
  const many=key.includes('centipede'),head=.418+hit*.204;
  const h=.254+.228*hit,y=many?h:.261;
  const pos=i=>[.113*Math.sin(i*.946+t*5),.109+.151*Math.max(0,1-i*.353),head-i*.114];
  for (let i=0;i<9;i++) {
    const a=pos(i);
    m.ellipsoid(...a,.141,.112,.133,i%2?shade(c,.818):c,8,5);
    if (many) for (const d of sides) {
      m.rod(...a,a[0]+d*.182,.044+.03*Math.sin(t*8+i),a[2]+.08,.022,gold,5);
    }
  }
  if (!many&&!key.includes('slug')) {
    const jade=p.art==='wildform_lantern_snail';
    m.ellipsoid(0,.391,-.213,.257,.336,.337,jade?0x168577:0xe07532,14,9);
    for(const d of sides) {
      const spiral=[];
      for(let j=0;j<25;j++) {
        const a=j*.497,r=.025+j*.011;
        spiral.push([d*.261*Math.sqrt(1-(r/.339)**2),.398+Math.sin(a)*r,-.209+Math.cos(a)*r,.019,jade?0x98ef85:0xffbe33]);
      }
      m.curve(spiral,6);
    }
    for (const d of sides) for (let j=0;j<13;j++) {
      const a=j*.673,r=.021+j*.016;
      bead(m,.221*d,.389+Math.sin(a)*r,-.169+Math.cos(a)*r,.031,gold);
    }
    m.frustum(0,.721,-.208,.092,.051,.064,gold,9);
    m.frustum(0,.768,-.208,.036,.003,.078,pearl,7);
  }
  m.group(pos(0)[0],y,head,0,()=>{
    m.ellipsoid(0,0,0,.162,.152,.159,c,9,6);
    if (many) {
      face(m,.093,.019,.128,.039,pearl,true);
      antenna(m,dark,.06,.121,.04,.244,.153,.089);
    } else for (const d of sides) {
      stroke(m,[[.067*d,.04,.046],[.1*d,.199,.078],[.153*d,.289,.13]],.029,c);
      eye(m,.153*d,.29,.143,.061);
      cheek(m,d*.101,.03,.132,.039);
    }
  });
}

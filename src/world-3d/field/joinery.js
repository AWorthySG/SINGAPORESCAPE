import {finish as F,surface} from '../../preview-3d/surfaces.js';
import {sheet,piping,tint} from '../../preview-3d/modelling.js';
import {sides,jute,teak,wood,cedar,brass,slate,steel,sand,pearl,leaf} from './details.js';

function binding(m,x,y,z,r,lod) {
  surface(m,F.cane,()=>{
    if(lod)return m.frustum(x,y,z,r,r,.055,jute,6);
    for(let i=-1;i<=1;i++)m.frustum(x,y+.021*i,z,r,r+.002,.018,i?jute:cedar,7);
    m.rod(x-r*.67,y-.041,z+r*.87,x+r*.61,y+.034,z+r*.87,.012,wood,5);
  });
}

export function bentCane(m,bird,lod){
  const right=bird?.298:.219;
  surface(m,F.bark,()=>{
    m.sweep([[-.389,.071,-.15,.057,teak],[-.311,.368,-.167,.046,wood],
      [-.177,.652,-.186,.034,cedar],[-.099,.803,-.215,.019,wood]],7,true);
    m.sweep([[right,.103,-.116,.045,teak],[.089,.352,-.142,.043,wood],
      [-.075,.637,-.206,.033,cedar],[-.161,.81,-.19,.024,wood]],7,true);
    m.rod(-.302,.674,-.184,.124,.659,-.202,.039,cedar,7);
    if(!lod){
      m.rod(-.301,.671,-.184,-.313,.672,-.184,.026,jute,7);
      m.rod(.119,.66,-.202,.132,.66,-.202,.029,jute,7);
    }
    for(const d of sides){
      m.rod(-.249,.436,-.172,-.289,.529,-.167,.017,wood,6);
      leaf(m,-.26,.498,-.174,-1.781-.417*d,.119,d===1?0x375a29:0x69811f,.3);
    }
  });
  binding(m,-.122,.708,-.188,.062,lod);
  surface(m,F.cane,()=>{
    const at=(t,h=0)=>[-.166+.133*Math.sin(t*6.283)+h,.461+.171*Math.cos(t*6.283),-.022-.042*Math.cos(t*6.283)];
    piping(m,at,lod?9:18,t=>.011+.005*t,jute,5);
    m.sweep([[-.132,.731,-.221,.013,teak],[-.158,.725,-.106,.014,sand],
      [-.166,.635,-.066,.014,jute]],5);
    binding(m,-.166,.641,-.064,.026,lod);
    if(!lod){
      for(let j=0;j<22;j++){
        const a=j/22,b=(j+.32)/22;
        const lift=t=>{const [x,y,z]=at(t);return [x,y,z+.015];};
        m.rod(...lift(a),...lift(b),.005,wood,4);
      }
      m.rod(-.167,.637,-.059,-.109,.549,-.053,.009,sand,6);
    }
  });
}

function basketTop(m,lod,wire){
  surface(m,F.timber,()=>{
    const planks=lod?4:7;
    for(let i=0;i<planks;i++){
      const x=.799*((i+.5)/planks-.5);
      m.box(x,0,0,.799/planks-.003,.043,.491,tint(wire?cedar:wood,.92+.128*(i%2)));
    }
    for(const d of sides){
      m.box(d*.251,.027,0,.063,.029,.511,wire?teak:cedar);
      if(!lod)for(const s of sides)m.frustum(d*.25,.043,s*.167,.012,.012,.011,steel,5);
    }
  });
  surface(m,F.zinc,()=>{
    for(const x of [-.118,.118]){
      m.box(x,.03,0,.083,.027,.105,slate);
      m.box(x,.059,0,.027,.069,.038,steel);
    }
    m.sweep([[-.117,.072,0,.011,steel],[-.091,.124,0,.014,brass],
      [.092,.124,0,.014,brass],[.117,.072,0,.011,steel]],5);
    m.rod(-.077,.124,0,.077,.124,0,.024,teak,7);
  });
}

export function carrier(m,lod,wire){
  const h=wire?.661:.481;
  surface(m,F.timber,()=>{
    for(const d of sides){
      const z=d*.217-.023;
      m.box(0,.181,z,.801,.083,.057,teak);
      if(wire||d<0)m.box(0,h-.02,z,.794,.052,.064,wood);
      m.box(.371*d,.177,-.026,.068,.09,.512,wood);
      m.box(.37*d,h-.03,-.016,.068,.061,.498,cedar);
      for(const s of sides){
        m.box(d*.368,h*.5+.079,s*.21-.024,.059,h-.127,.059,wood);
        if(!lod){
          binding(m,d*.369,h-.047,s*.209-.024,.046,false);
          m.rod(d*.37,.214,z,d*.378,.214,z+.044*s,.016,brass,5);
        }
      }
      for(let j=-1;j<=1;j++)m.rod(d*.367,.19,.098*j-.023,d*.367,h-.03,.098*j-.023,.012,wire?slate:jute,5);
    }
    for(let i=-3;i<=3;i++){
      m.rod(.096*i,.192,-.239,.096*i,h-.049,-.239,.011,wire?steel:jute,5);
      if(!lod&&wire&&Math.abs(i)>1)m.rod(.101*i,.197,.194,.101*i,h-.04,.194,.01,slate,4);
    }
  });
  // The snake carrier has its lid propped up clear of the coil. A tall
  // squirrel box leaves room for the animal's tail beneath a closed roof.
  const pitch=wire?0:-.918;
  m.group(0,h,-.256,0,()=>m.group(0,0,.243,0,()=>basketTop(m,lod,wire)),1,pitch);
  if(!wire)for(const d of sides)m.rod(.349*d,h-.041,.188,.349*d,h+.339,.008,.017,brass,5);
  if(lod)return;
  m.box(0,.188,.241,.141,.113,.033,slate);
  m.box(0,.201,.262,.069,.084,.02,brass);
  m.rod(-.054,.194,.283,.053,.194,.283,.014,pearl,5);
}

export function sling(m,lod){
  const net=(u,v)=>{
    const x=2*u-1,d=2*v-1;
    return [.412*x,.238+.309*x*x+.041*d*d,.181*d-.134*x*x];
  };
  for(let j=0;j<=(lod?3:6);j++){
    const k=j/(lod?3:6);
    piping(m,t=>net(t,k),lod?6:10,.011,jute,4);
    piping(m,t=>net(k,t),4,.01,cedar,4);
  }
  if(!lod)sheet(m,net,8,3,(u,v)=>tint(0x906531,.724+.26*v),true);
  for(const s of sides)binding(m,s*.41,.562,-.166,.071,lod);
}

import {Mesh} from '../../preview-3d/mesh.js';
import {hero} from '../../preview-3d/actors.js';
import {ease} from '../../preview-3d/models/joints.js';
import {gold,brass,leather,pearl,bead,sides} from '../../preview-3d/models/figure.js';
import {gearFor,scarves} from '../kit.js';
import {mountCloth,batik} from './cloth.js';

const copper=0xbd6331,wax=0xf1ad43;
function pen(m,method) {
  if(method==='stamp'){
    m.block(0,0,.071,.21,.209,.138,0x86462a,.025);
    m.block(0,0,.017,.219,.214,.041,copper,.023);
    m.rod(0,0,.11,0,0,.253,.042,leather,9);
    m.ellipsoid(0,0,.237,.076,.071,.051,brass,10,6);
    return;
  }
  if(method==='brush'){
    m.sweep([[0,0,0,.018,wax],[0,.097,.063,.048,0x815138],[0,.151,.103,.034,pearl],[0,.197,.133,.031,gold],[0,.569,.381,.021,leather]],8);
    bead(m,0,.583,.391,.029,brass);
    return;
  }
  // A curved brass spout feeds wax from a small reservoir.
  m.curve([[0,0,0,.009,gold],[0,.081,.025,.013,copper],[0,.108,.051,.019,brass],[0,.111,.118,.023,gold]],6);
  m.ellipsoid(0,.121,.159,.07,.049,.087,copper,10,6);
  m.frustum(0,.153,.159,.074,.073,.014,gold,9);
  m.ellipsoid(0,.162,.159,.062,.007,.056,wax,9,4);
  m.rod(0,.113,.218,0,.297,.676,.036,leather,8);
  bead(m,0,.291,.668,.041,brass);
}
function pots(m){
  for(const d of sides){
    const x=d*.519,c=d>0?0x533f97:0x228276;
    m.frustum(x,.109,.316,.107,.129,.166,c,10);
    m.frustum(x,.189,.316,.131,.14,.037,gold,10);
    m.frustum(x,.207,.316,.119,.112,.014,d>0?wax:0xb84b4f,10);
    if(d<0)for(let j=0;j<3;j++)m.rod(x,.19,.316,x+j*.086-.107,.476+j*.032,.317,.018,j%2?copper:leather,6);
  }
}
function bath(m,u,c){
  const depth=.078+.753*u;
  for(const d of sides){
    m.block(.389*d,.139,0,.042,.247,.321,leather,.018);
    m.block(0,.132,d*.17,.829,.224,.036,copper,.011);
    m.box(0,.209,d*.17,.849,.023,.05,gold);
  }
  m.block(0,.229,0,.803,.066,.332,c,.036);
  if(u>0&&u<1)for(let j=0;j<4;j++)bead(m,.271*Math.sin(j*2.821),.283+.064*Math.sin(depth*8+j*3),.081,.021,c);
}
function printing(m,s,time){
  const {entry:e,steps}=s;
  const preview=s.mode==='demo';
  const at=preview?Math.floor(time/1.218)%steps.length:Math.max(0,s.completed-1);
  const method=steps[at]?.method;
  const t=preview?(time%1.218)/1.218:Math.min(1,time/.973);
  const show=preview||s.completed>0;
  const down=show?ease(t,.054,.342)-ease(t,.68,.979):0;
  const press=show?ease(t,.361,.638):0;
  const step=show?(t<.515?at:at+1):0;
  const full=step===steps.length;
  if(show&&method==='dip'){
    const top=1.298-.907*down;
    m.group(0,top,0,0,()=>{
      // Drape the cloth progressively into the bath. The frame is out
      // of shot, so only the cloth and the pole move with the dyer's hands.
      m.rod(-.52,0,0,.52,0,0,.032,leather,8);
      const cloth=s.bathMesh??=new Mesh();
      cloth.reset();
      batik(cloth,e,full?null:step,false);
      // Fold the immersed portion just under the dye. The liquid hides
      // the folded layers both from above and from the side.
      const vertices=cloth.modelView;
      for(let i=1;i<vertices.length;i+=9)vertices[i]=Math.max(.224-top,vertices[i]);
      m.append(vertices);
    });
    bath(m,down,parseInt(e.colours[0].slice(1),16));
    pots(m);
    return;
  }
  mountCloth(m,e,full?null:step,time);
  pots(m);
  if(!show)return;
  const n=Math.min(8,Math.floor(9*at/steps.length)),j=(Math.PI*2)*press;
  const x=(n%3-1)*.188,y=.769-(Math.floor(n/3)-1)*.212;
  const tx=method==='stamp'?x:method==='brush'?x+.074*Math.cos(j):x+.091*Math.cos(j);
  const ty=method==='stamp'?y:method==='brush'?y-.115+.233*press:y+.085*Math.sin(j);
  m.group(tx+(1-down)*.413,ty+.093*(1-down),.044+.163*(1-down),0,()=>pen(m,method),.83,-.022,-.476*(method!=='stamp'));
}
export function textile(game,m,s,time){
  const e=s.entry;
  if(s.mode==='wear'){
    const classId=s.artist||game.jobClass||'merchant';
    const kit=s.kit||(game.equipment?gearFor(game,classId):{});
    m.frustum(0,-.051,0,.78,.806,.113,brass,32);
    m.frustum(0,-.007,0,.808,.781,.039,pearl,32);
    m.ellipsoid(0,.012,0,.426,.007,.33,0xc49165,17,4);
    hero(m,{classId,onFoot:true,time,walk:.347,kit:{...kit,armed:false,scarf:scarves.get(e.id)}});
    s.bounds={r:1.038,h:2.117,mid:.884};
  }else if(s.mode==='studio'||s.mode==='demo'){
    printing(m,s,time);
    s.bounds={r:.902,h:1.694,mid:.714};
  }else{
    mountCloth(m,e,null,time);
    s.bounds={r:.681,h:1.533,mid:.683};
  }
}

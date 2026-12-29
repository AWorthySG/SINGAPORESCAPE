import {genalSpines} from './reefs.js';
import {shade,sides,pearl,gold} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';

export function telson(m,p,skin,c,k){
  const {stage,habitat,reach=1}=p.form||{};
  const young=stage==='young',elder=stage==='elder',dire=stage==='dire',wild=stage==='wild',feral=stage==='feral';
  const flared=habitat&&feral;
  if(habitat&&young){
    // A sheltered juvenile carries a small cluster of kettle barnacles.
    for(const [x,z,r] of [[-.218,-.023,.103],[.196,.007,.118],[.012,.115,.079],[.046,-.124,.122]]){
      m.group(x,.256,z,0,()=>{
        m.lathe([[-.081,.118,.106,c],[.051,.107,.091,k],[.165,.069,.066,0xffecb3],
          [.194,.06,.061,pearl],[.189,.039,.039,0x673e24],[.137,0,0,0x4e3422]],8,false);
      },r/.083,-.21,-x*2.68);
    }
  }
  const tilt=(flared?.597:elder?.231:dire?.481:wild?.204:young?.023:feral?.369:.054)+(habitat?.093:0);
  if(feral&&!habitat){
    // Plates overlap like a folded shield. Fold back the outer points
    // but retain the curve along the centre of each plate.
    for(let i=0;i<4;i++){
      const z=.121-.123*i,h=.094+.059*i;
      const rows=[];
      for(let j=-4;j<=4;j++){
        const u=j*.286,[x,y]=skin(z,u),r=Math.cos(u);
        rows.push([[x,y-.019,z+.063],[x*1.309,y+h*r+.023,z-.119*r-.039]]);
      }
      const plate=vane(m,rows,i%2?0xb2512e:0xe38136,k,{axis:[0,1,0],camber:.049});
      const ridge=[0,.128,.25,.38,.5,.62,.75,.872,1];
      vane(m,ridge.map(u=>{
        const [x,y,b]=plate(u,1);
        return [[x,y,b],[x*.73,y*.526-.027,b+.05]];
      }),shade(c,.731),c,{camber:.009,axis:[0,0,-1]});
      m.sweep(ridge.map(u=>[...plate(u,1,.005),.014,k]),7);
    }
  }
  const lift=tilt+.29*p.hit;
  const tip=[.089*Math.sin(3*p.t)*reach,lift+.118,-.47-.491*reach+.17*p.hit];
  const shaft=[[0,.04,-.413,.066,shade(c,.713)],[0,.092,-.562,.052,c],
    [.025*tip[0],.128+lift*.411,-.679,.032,k],[...tip,.001,pearl]];
  m.curve(shaft,8);
  if(!stage&&!habitat)return;
  for(const d of sides){
    if(habitat&&(!stage||dire))genalSpines(m,skin,d,dire,c,k);
    if(habitat||elder||dire){
      const x=d*(habitat?.123:.078);
      vaneTip(m,[0,.084,-.534],[x*.812,.123+.363*lift,-.697],
        [x,lift*.831+.144,-.428-reach*.447],[x*.454,.013,0],k,c,[0,1,0]);
    }
    const n=young?2:feral?3:wild?4:dire?6:elder?5:3;
    for(let j=0;j<n;j++){
      const v=j/n,x=d*(habitat?.463:.341);
      const z=-.214+.434*v;
      const [a,b]=skin(z,d*(elder?.611:habitat?.818:1.231),.009);
      if(young){
        bead(m,a,b,z,.061,k);
        continue;
      }
      const width=flared?.343:feral?.224:wild?.157:.077;
      const h=flared?.237:elder?.118:dire?.209:wild?(habitat?.073:.146):.049;
      m.sweep([[a,b-.032,z,.066,c],[a+(flared?.141:.038)*d,b+(flared?.167:.057),z-.039,flared?.092:.051,shade(c,1.108)],
        [a+d*width,b+h*(.811+.377*Math.sin(v*Math.PI)),z-.129,.003,k]],7,false);
      if(habitat&&j%2===0)vaneTip(m,[a,b,z],[x,b+.031,z-.048],[x*.978,b-.107,z-.214],
        [.019*d,.044,.042],c,k);
    }
  }
}

export function scallops(m,p,d,at,n){
  const {stage,habitat}=p.form||{};
  if(!stage&&!habitat)return;
  for(let i=0;i<n;i++){
    const t=(i+.5)/n;
    if(stage==='elder'&&i%2)continue;
    const tip=at(t,1),mid=at(t,.846),root=at(t,.671);
    const [x,y,z]=tip;
    if(stage==='ancient'||stage==='elder'){
      const h=stage==='ancient'?.184:.112;
      const end=[x*(habitat?1.317:1.177),y+d*.082,z+h*(1-.646*Math.abs(2*t-1))];
      vaneTip(m,root,[x,y+.029*d,z-.092],end,[.059,-.011,.004],i%2?0x9180bf:0x589bc6,pearl,[0,1,0]);
      m.curve([[...mid,.022,0x7bcad5],[x,y,z,.014,0xfacfaf],[...end,.003,pearl]],7);
    }
    if(habitat){
      bead(m,x,y,z,.034,i%2?pearl:0xffc3a9);
      if(d===1){
        const spread=t<.5?-1:1;
        const path=[];
        for(let j=0;j<=7;j++){
          const a=j*.736,r=.071-j*.007;
          path.push([x+spread*r*Math.sin(a),y+.038+.062*Math.sin(a),z+.073-r*Math.cos(a),.017-.001*j,i%2?0x44a4ca:pearl]);
        }
        m.curve(path,6);
      }
    }
  }
}

// The snapping arm of a pistol shrimp has a deep socket under a
// hinged plunger. Knobclaws develop nodules on the outside instead.
export function snapper(m,p,d,c,k){
  const {stock,habitat}=p.form||{};
  const knob=stock==='knobclaw_pistol_shrimp';
  m.lathe([[-.123,0,0,c],[-.093,.091,.076,c],[-.019,.152,.104,c],
    [.062,.153,.127,k],[.124,.101,.082,c,.014,.017,.032*d],
    [.181,.057,.061,k,.028,0,.081*d],[.236,.037,.037,pearl,.042,0,.067*d],
    [.261,0,0,pearl,.062,0,.021*d]],12,true,true);
  m.group(-.062*d,.069,.039,0,()=>{
    m.curve([[0,0,0,.061,c],[-.052*d,.072,.026,.047,k],
      [-.031*d,.148,.031,.034,k],[.041*d,.19,.031,.004,pearl]],9);
    m.rod(-.043*d,.098,.031,.017*d,.108,.036,.032,shade(k,.713),8);
  },1,0,(.597-.798*p.hit)*d);
  if(knob)for(let j=0;j<3;j++)for(let i=-1;i<=1;i++){
    const r=habitat?.053:.042;
    bead(m,.079*i,(j-1)*.061,.117-.026*Math.abs(i),r,j%2?0xf88332:0xffc444);
  }
  else {
    for(let i=0;i<3;i++)m.curve([[-.092,.069-i*.043,.081,.007,0xaf4828],
      [.014,.084-i*.051,.128,.011,gold],[.116,.042-i*.034,.083,.006,0xeb8a22]],5);
  }
}
export function feelers(m,p,d,c,k,tip){
  const {stock,habitat}=p.form||{};
  const wave=Math.sin(4.73*p.t);
  const high=stock==='violet_snapper_shrimp',long=stock==='bronze_pistol_shrimp';
  const x=d*(high?.643:long?.571:.443),reach=high?.456:long?.68:.314;
  const start=[.079*d,.166,.281];
  const n=habitat?3:high?2:1;
  for(let j=0;j<n;j++){
    const span=x*(1-j*.113),h=.424+.123*wave+.039*j;
    m.curve([[...start,.018,c],[.132*d,h*.92,.327,.014,k],[span*.711,h+.013,.337+reach*.295,.013,c],
      [span,h-.114,.326+reach*.598,.009,k],[span*(1+.236*j),tip[1]-.114*j,tip[2]-.054*j,.003,pearl]],6);
  }
}

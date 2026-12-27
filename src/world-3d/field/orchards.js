import {CROP_BY_ID} from '../../data/trades.js';
import {tau,wood,cedar,jute,jade,pearl,ink,lime,red,gold,pink,shade,blossom,pigment,sides} from './details.js';
import {blades} from './sprays.js';

function slice(m,c,k,seed,ripe){
  if(!ripe)return;
  const flesh={nutmeg:0xffc557,guava:0xf67272,chiku:0xe6a950,fig:0xec6958,rough:gold,
    pomelo:0xffbc33,longan:0xfff1c5,crown:pearl};
  if(!(k in flesh))return;
  m.group(.119,.171,.297,.274,()=>{
    m.ellipsoid(0,0,0,.176,.182,.108,c,11,6);
    m.ellipsoid(0,.004,.044,.147,.162,.08,flesh[k],10,5);
    if(k==='nutmeg'||k==='chiku'||k==='longan'){
      m.ellipsoid(0,0,.119,.072,.094,.048,k==='nutmeg'?red:0x492925,9,5);
      if(k==='nutmeg')for(let j=-2;j<=2;j++)m.rod(j*.022,-.056,.151,j*.014,.078,.151,.007,0x6d1f17,5);
    }else if(k==='pomelo'){
      for(let i=0;i<8;i++)m.rod(0,0,.123,.139*Math.sin(i*.785),.139*Math.cos(i*.785),.084,.007,pearl,4);
    }else for(let i=0;i<6;i++){
      const a=i*1.047+seed*.1;
      if(k==='crown')m.ellipsoid(.067*Math.sin(a),.066*Math.cos(a),.104,.053,.059,.047,pearl,7,4);
      else m.ellipsoid(.047*Math.sin(a),.075*Math.cos(a),.116,.011,.013,.009,k==='rough'?pearl:0xb62736,6,3);
    }
  },1,-.387);
}
export function spinedFruit(m,x,y,z,r,c,lod,soft=false,k=''){
  const long=k==='long'||k==='red'||k==='sour'||k==='rough';
  m.ellipsoid(x,y,z,r,(long?1.267:1)*r,r,shade(c,.867),9,6);
  if(!lod){
    const n=soft?22:37;
    for(let i=0;i<n;i++){
      const a=i*2.4,v=i/(n*.5)-.964,u=Math.sqrt(1-v*v);
      const col=i%3===0?shade(c,1.207):c;
      m.group(x,y,z,a,()=>{
        if(soft&&k==='hair')m.rod(0,r*.862,0,0,r*1.254,.02,.007,i%2?0xf39236:0xf75326,4);
        else if(soft&&k!=='sour')m.ellipsoid(0,r*.952,0,r*.158,r*.093,r*.158,col,5,3);
        else m.frustum(0,r*1.052,0,r*.239,0,r*(k==='thin'?.279:.364),col,4);
      },1,Math.atan2(u,v));
    }
  }
  m.rod(x,y+.821*r,z,x+.11*r,y+1.387*r,z,.107*r,wood,5);
  if(k==='black')m.frustum(x,y-r,z,.003,.023,.053,ink,6);
}
function durian(m,p,lod){
  const {id,detail:k,c}=p;
  const pulp=pigment(CROP_BY_ID[id]?.[9],gold);
  m.group(.091,.177,.322,.247,()=>{
    spinedFruit(m,0,0,-.002,.159,c,lod,false,k);
    m.ellipsoid(0,.064,.086,.148,.143,.101,0xffe0a1,11,6);
    for(const d of sides)m.ellipsoid(.051*d,.064,.139,.062,.128,.068,pulp,9,5);
    if(!lod){
      m.rod(-.083,.043,.171,-.059,.119,.166,.009,shade(pulp,1.413),4);
      if(k==='king')for(let i=0;i<5;i++){
        const a=i*1.257;
        m.rod(0,-.148,0,.103*Math.sin(a),-.124,.099*Math.cos(a),.013,0x484321,4);
      }
    }
  },k==='thin'?.867:1,-.448,-.247);
}
function palm(m,p,lod,ripe){
  const {c,detail:k}=p;
  const fan=k==='fan',bend=k==='bend',squat=k==='sago'||k==='snake';
  const h=squat?.311:.563;
  for(let i=0;i<7;i++){
    const u=i/7,x=bend?.196*u*u:0,r=(squat?.119:.075)*(1.14-.41*u);
    m.frustum(x,h*(u+.069),0,r,r*.857,h*.163,i%2?cedar:wood,8);
    if(!lod)m.frustum(x,h*(u+.114),0,r*.956,r*.957,.012,jute,8);
  }
  const x=bend?.164:0;
  for(let i=0;i<(lod?7:13);i++){
    const a=i*2.4;
    m.group(x,h,0,a,()=>{
      if(fan){
        m.rod(0,0,0,0,.14,.192,.014,jade,5);
        blades(m,0,.133,.188,.146,.731,0x76ae2c,8,lod,.175);
      }else{
        const r=i%2?.349:.478,high=i%2?.219:.163;
        const branch=[];
        const n=lod?4:7;
        for(let j=0;j<=n;j++){
          const u=j/n,y=high*Math.sin(Math.PI*u)+(i%2?.11:-.128)*u*u;
          branch.push([0,y,r*u,.013,i%2?lime:jade]);
          if(!j)continue;
          const w=.121*Math.sin(Math.PI*(u-.063));
          for(const d of sides){
            const b=branch[j-1];
            m.quad([0,y,r*u],[0,b[1],b[2]],[d*w,b[1]-.049,b[2]+.036],[d*w,y-.051,r*u+.031],j%3?0x4e8e16:0x87ae21);
          }
        }
        m.sweep(branch,4);
      }
      if(ripe&&i<6&&!squat)m.ellipsoid(0,-.123,.164,.091,.108,.089,c,7,5);
    });
  }
  blades(m,0,.016,0,.449,.331,0x5b9a2d,10,lod,.215);
  if(ripe&&k==='snake')for(let j=0;j<5;j++){
    const a=1.256*j;
    spinedFruit(m,.196*Math.sin(a),.116,.196*Math.cos(a),.101,c,lod,true);
  }
}
function bunch(m,p,lod){
  const {detail:k,c}=p;
  const small=p.form==='berry',blue=k==='blue',n=k==='banana'?4:k==='sea'?6:small?7:5;
  for(let i=0;i<(lod?3:n);i++){
    const a=i*2.41,x=.069*Math.sin(a),z=.069*Math.cos(a),y=-.037*i;
    if(k==='banana'||k==='tamarind'){
      m.sweep([[x,.052,z,.027,c],[x+.012,-.099,z,.041,c],[x+.027,-.185,z*1.491,.036,c],
        [x+.057,-.211,z*1.743,.011,wood]],6);
      continue;
    }
    const r=small?.064:.079;
    m.ellipsoid(x,y,z,r,r*(small?.972:1.089),r,i%3?c:shade(c,1.256),7,4);
    if(blue&&!lod)m.ellipsoid(x,y+.029,z+.048,.022,.024,.013,ink,5,3);
    if(k==='firefly'&&!lod)m.ellipsoid(x+.011,y+.024,z+.044,.021,.021,.018,pearl,6,3);
  }
}
function fruit(m,p,lod,i){
  const {form,c,detail:k}=p;
  const r=k==='pomelo'?.191:k==='lime'||k==='finger'||k==='chilli'?.1:form==='thorn'?.155:.139;
  m.rod(0,.147,0,0,.019,0,.012,wood,5);
  if(form==='berry'||form==='bunch')return bunch(m,p,lod);
  if(form==='thorn'||form==='hair')return spinedFruit(m,0,0,0,r,c,lod,form==='hair',k);
  if(form==='bell'){
    const glass=k==='glass';
    m.lathe([[-.146,.079,.081,shade(c,.78)],[-.117,.138,.139,c],[-.035,.119,.112,c],[.054,.068,.071,c],
      [.136,.045,.042,shade(c,1.293)],[.14,.011,.01,c]],9);
    if(!lod)m.ellipsoid(-.069,-.061,.098,.019,.038,.014,glass?pearl:shade(c,1.684),6,4);
  }else if(form==='pod'){
    if(k==='chilli')m.sweep([[-.012,.121,0,.027,jade],[0,.091,0,.055,c],[.014,-.041,.033,.046,c],[.042,-.158,.043,.004,red]],7);
    else if(k==='rough')spinedFruit(m,0,-.012,0,.153,c,lod,true,k);
    else {
      const col=k==='cacao'&&i%2?0xf8b028:k==='finger'&&i%3===0?0xcf4430:c;
      m.ellipsoid(0,0,0,r*.83,.171,r*.83,col,8,6);
      if(!lod&&/ridge|cacao|roselle/.test(k))for(let j=0;j<6;j++){
        const a=j*1.047;
        m.ellipsoid(.071*Math.sin(a),0,.071*Math.cos(a),.039,.153,.038,j%2?col:shade(col,.78),6,4);
      }
    }
  }else{
    m.ellipsoid(0,0,0,r,k==='pear'?r*1.17:r,r,c,9,6);
    if(!lod)m.ellipsoid(-.043,.049,.836*r,.017,.027,.01,shade(c,1.69),6,4);
    if(k==='peach')m.ellipsoid(.047,.017,0,r*.831,r,r*.872,0xfe977c,8,5);
    if(k==='crown')blades(m,0,.111,0,.092,-.301,0x7f9e1a,5,lod,.364);
  }
}
function melons(m,p,lod,ripe){
  const {c,detail:k}=p;
  blades(m,0,.021,0,.453,.104,0x478327,10,lod,.399);
  if(!ripe)return;
  for(let i=0;i<3;i++){
    const a=i*2.094+.903;
    m.group(.239*Math.sin(a),.193,.219*Math.cos(a),a,()=>{
      for(let j=0;j<8;j++){
        const b=j*.785;
        const col=k==='prism'?[0xeaa0e1,0x80cef2,gold,pink][j%4]:k==='stripe'&&j%2?0x6eeeb5:j%2?c:shade(c,.893);
        m.ellipsoid(.087*Math.sin(b),0,.087*Math.cos(b),.096,.154,.094,col,7,4);
      }
      m.rod(0,.139,0,-.037,.237,.024,.024,jade);
      if(i!==1)blossom(m,-.07,.221,.052,.061,gold);
    },i===1?.783:1);
  }
}
export function orchard(m,p,lod,ripe){
  const {detail:k,form,seed}=p;
  if(form==='palm')return palm(m,p,lod,ripe);
  if(form==='melon')return melons(m,p,lod,ripe);
  const shrub=form==='berry'||k==='chilli'||k==='finger'||k==='firefly'||k==='sea'||k==='lime';
  const small=form==='berry'||form==='bunch';
  const green=k==='black'?0x205a47:k==='almond'||k==='red'?0x858129:k==='blue'?0x265447:k==='snow'?0x267a61:0x447c1b;
  const h=shrub?.511:k==='rough'?.672:.564+(seed%4)*.019;
  if(!shrub){
    blades(m,0,.021,0,.437,.191,0x3e7721,9,lod,.27);
    m.sweep([[0,-.012,0,.116,wood],[-.051,.243,0,.065,cedar],[.024,h,0,.031,wood]],7);
    for(let i=0;i<5;i++)m.rod(0,.108,0,.212*Math.sin(2.4*i),.018,.213*Math.cos(2.4*i),.035,wood,6);
  }else blades(m,0,.029,0,.447,.14,green,11,lod,.325);
  const n=k==='rough'||form==='thorn'||k==='pomelo'?3:small?6:5;
  for(let i=0;i<n;i++){
    const a=tau*i/n+.337+(seed%7)*.062,y=h-(i%2)*.087;
    const r=(small?.27:.25)+.024*(i%3),x=r*Math.sin(a),z=r*Math.cos(a);
    m.rod(0,shrub?.031:.202,0,x,y,z,.032,shrub?green:wood,6);
    blades(m,x,y+.019,z,.216,-.26,i%2?green:shade(green,1.075),lod?3:5,lod,.326,a);
    if(!ripe)continue;
    m.group(x*1.191,y-(small?.128:.209),z*1.191,a,()=>fruit(m,p,lod,i),1,.074,.127*(i%2?1:-1));
    if((k==='coffee'||k==='peach'||k==='lime'||k==='citrus')&&i%2===0)blossom(m,x,y+.026,z+.042,.067,k==='peach'?0xffb3bf:pearl);
  }
  blades(m,0,h+.043,0,.398,-.233,green,9,lod,.294,.188);
  if(!lod)blades(m,0,h+.124,0,.246,.207,shade(green,1.22),7,lod,.301,.373);
  if(!ripe)return;
  if(form==='thorn'&&k!=='standard'&&k!=='ripe')durian(m,p,lod);
  else slice(m,p.c,k,seed,ripe);
}

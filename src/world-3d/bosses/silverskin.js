// A ribbon fish has a flat belly and a glistening lateral line. Sweep the
// cross section through the moving S. Each scale sits on that same skin
// so the painted diamonds follow the turns of the body without z-fighting.
import {contour} from '../creatures/contour.js';
import {vane} from '../creatures/vanes.js';
import {sides,cream,gold,pink,bead,shade} from './forms.js';
import {gaze,ink,sculpture} from './finish.js';

const lilac=0xc472e4,amethyst=0x812fb3,marine=0x103c65;
const wing=0xeb3242,scarlet=0x951343,redLight=0xff6954,pewter=0xa4abbf;
function stations(path,detail){
  const rows=[];
  for(let i=0;i<path.length-1;i++){
    const a=path[i-1]||path[i],b=path[i],c=path[i+1],d=path[i+2]||c;
    for(let j=0;j<detail;j++){
      const t=j/detail;
      const sample=k=>b[k]+.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(3*(b[k]-c[k])+d[k]-a[k])));
      rows.push([sample(0),sample(1),sample(2),sample(3)]);
    }
  }
  rows.push(path[path.length-1]);return rows;
}
const silver=[0x35385a,0x7870a5,0xb9accc,0xe8dcfd,0xfffaf6,0xb9a2c0,0x6d426a];
const peacock=[0x191146,0x14325d,0x16647b,0x20bbc5,0xa6fff7,0xbbc2cf,0x393061];
const voidSea=[0x180e38,0x30144f,0x251958,0x302569,0x243280,0x9e60c1,0xf3b4ff];
const clash=[0x200d37,0x221549,0x282061,0x302b71,0x30367f,0x432675,0x724cb2];
const torn=[0x211130,0x281843,0x432954,0x48275f,0x503152,0x68316c,0x472346];

export function glitter(m,path,oar,voided,big,chip){
  const steps=m.coarse?2:5,half=m.coarse?6:12;
  const series=stations(path,steps);
  const scale=chip?torn:voided?big?clash:voidSea:oar?peacock:silver;
  const colors=scale.map(c=>{
    const paint=m.paint?.(c);
    return [shade(paint?.mid??c,.791),paint?.mid??c,shade(paint?.light??c,1.194)];
  });
  let last;
  for(let i=0;i<series.length;i++){
    const [x,y,z,r]=series[i],a=series[i-1]||series[i],b=series[i+1]||series[i];
    const u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2];
    const q=Math.hypot(u,v)||1,len=Math.hypot(q,w)||1;
    const nx=-v/q,ny=u/q,px=-u*w/(len*q),py=-v*w/(len*q),pz=q/len;
    const ring=[];
    for(let k=0;k<=half*2;k++){
      const h=k*Math.PI/half,co=Math.cos(h),si=Math.sin(h);
      // Lateral compression gives the oarfish a blade-like body. In the
      // same transported frame the true eels have a muscular, rounder back.
      const flat=voided?big?.97:.9:oar?.624:.757;
      const dx=nx*co+px*si*flat,dy=ny*co+py*si*flat,dz=pz*si*flat;
      const normal=Math.hypot(co,si/flat);
      const U=(nx*co+px*si/flat)/normal,V=(ny*co+py*si/flat)/normal,W=pz*si/flat/normal;
      const u=Math.min(k,2*half-k)*6/half,j=Math.floor(u);
      const odd=k%2, v=(i+(odd?2:0))%4;
      const tone=colors[j][m.coarse||voided?1:v===0?2:v===2?0:1];
      ring.push([x+dx*r,y+dy*r,z+dz*r,U,V,W,tone]);
    }
    if(last) for(let k=0;k<half*2;k++){
      if((i+k)%2){
        m.vertex(...last[k]);m.vertex(...ring[k]);m.vertex(...ring[k+1]);
        m.vertex(...last[k]);m.vertex(...ring[k+1]);m.vertex(...last[k+1]);
      }else{
        m.vertex(...last[k]);m.vertex(...ring[k]);m.vertex(...last[k+1]);
        m.vertex(...last[k+1]);m.vertex(...ring[k]);m.vertex(...ring[k+1]);
      }
    }
    if(!m.coarse&&!chip&&(voided||i%3===1)&&i>1){
      for(const d of sides){
        const j=Math.floor(half*(voided?.27+.111*((i*7)%5):.51+.084*(i%3)));
        const at=d===1?ring[j]:ring[2*half-j];
        const [a,b,c]=at;
        const w=i%9===0||voided&&i%7===1?.024:.011;
        const light=voided?0xffca67:cream;
        if(w>.01){
          m.curve([[a-w,b,c,.001,light],[a,b,c,.005,cream],[a+w,b,c,.001,light]],4);
          m.curve([[a,b-w*1.27,c,.001,light],[a,b,c,.005,cream],[a,b+w*1.27,c,.001,light]],4);
        }
        bead(m,a,b,c,w*.566,light);
      }
    }
    last=ring;
  }
}
function pennant(m,rows,col,hue,line) {
  const flow=stations(rows,m.coarse?1:3);
  const pairs=flow.map(([x,y,z,r],i)=>{
    const a=flow[i-1]||flow[i],b=flow[i+1]||flow[i];
    const u=b[0]-a[0],v=b[1]-a[1],len=Math.hypot(u,v)||1;
    return sides.map(d=>[x-d*v*r*.863/len,y+d*u*r*.863/len,z+d*.29*r]);
  });
  const at=vane(m,pairs,hue,col,{vein:shade(hue,1.2),camber:rows[0][3]*.41});
  if(!m.coarse)m.sweep(flow.map((v,i)=>[...at(i/(flow.length-1),.81,.002),v[3]*.062+.001,line]),5);
}
export function rubyFins(m,p,path,oar,chip){
  const light=oar?0xffc893:0xffbced;
  const tint=oar?scarlet:0x54217f,hue=oar?wing:amethyst;
  const spine=stations(path,2);
  for(let i=5;i<=18;i++){
    const [x,y,z,r]=spine[i],u=(i-6)/12;
    const tall=i>10;
    const a=spine[i-1],b=spine[Math.min(18,i+1)],angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const rise=tall?1:-1,dx=-Math.sin(angle),dy=Math.cos(angle);
    if(chip&&tall)continue;
    const X=x+r*dx*.69,Y=y+r*dy*.69;
    if(!oar&&!p.form?.lair){
      if(i%2===0||i===5)continue;
      const h=.143+.083*Math.cos(i*1.131);
      const pulse=.044*Math.sin(p.t*3.816-i);
      pennant(m,[[X,Y,z,.039],[X-.094,Y+h*.536*rise,z-.128,.074],
        [X-.168,Y+h*rise,z-.189,.043],[X-.269,Y+(h+.091)*rise+pulse,z-.237,.023],
        [X-.416,Y+(h+.061)*rise+pulse,z-.194,.002]],tint,lilac,light);
      continue;
    }
    const w=tall?.063:.039,out=tall?(oar?.154:.104):.109;
    pennant(m,[[X,Y,z,w,tint],[X+.061*dx-.072,Y+out*.538*rise+.06*dy,z-.07,w*.834],
      [X+.096*dx-.202,Y+out*rise+.044*dy,z-.104,w*.51],
      [X-.27,Y+.107*rise+.045*dy,z-.118+.04*p.beat,w*.206],
      [X-.313,Y+.053*rise,z-.128,.002]],tall?tint:0x42236c,tall?hue:amethyst,tall?light:lilac);
    if(oar&&!p.form?.lair&&i>14){
      const xOffset=(i-15)*.045;
      pennant(m,[[X,Y,z,.026],[X-xOffset,Y+.136,z-.094,.032],
        [X+.041-xOffset,Y+.283,z-.121,.012],[X+.103-xOffset,Y+.29+.041*p.beat,z-.104,.003]],
        tint,redLight,light);
    }
    if((oar||p.form?.lair)&&i>11&&i%2===0&&!m.coarse) {
      const lift=.102+.101*u;
      pennant(m,[[X,Y,z-.017,.049],[X-.109,Y+lift*.653,z-.04,.054],
        [X-.221,Y+lift*.93,z-.037,.037],[X-.287,Y+lift*.881,z+.022,.014],[X-.338,Y+lift*.566,z+.06,.003]],
        tint,oar?redLight:lilac,light);
    }
  }
}
export function lyre(m,p,path,chip) {
  const [x,y,z]=path[0];
  if(chip){bead(m,x,y,z,.027,0x441d6c);return;}
  for(const d of [-1,0,1]) {
    const v=d*.106;
    pennant(m,[[x+.172,y-.037,z+.068,.036],[x+.037,y+.009,z,.057],
      [x-.084,y+.041+v*.63,z+.073*d,.062],[x-.189,y+.063+v+.043*p.beat,z+.093*d,.042],
      [x-.304,y+v+.031*p.beat,z+.086*d,.016],[x-.337,y+v-.07,z+.057*d,.002]],
      0x482367,d===1?0xad52d0:0x7740bf,0xff9be9);
  }
}
function fishSkull(m,oar){
  const base=oar?marine:0x716296,tint=oar?pewter:0xd4c2e5;
  contour(m,[[-.205,0,.002,.002],[-.137,.087,-.088,.108],
    [-.061,.119,-.113,.151,.09],[.019,.121,-.094,.143,.06,tint],
    [.101,.103,-.067,.114,.11,tint],[.153,.082,-.061,.076,0,tint],
    [.228,.058,-.055,.018,-.12,0xebdfef],[.27,.031,-.046,-.007,0,tint],
    [.291,0,-.03,-.03]],base,{belly:pewter,n:16});
  m.curve([[0,-.064,-.106,.061,0x62286e],[0,-.071,.014,.084,lilac],[0,-.069,.142,.055,pewter],
    [0,-.069,.232,.03,cream],[0,-.054,.277,.007,ink]],10);
  for(const d of sides) {
    m.group(.093*d,.018,.117,.867*d,()=>{
      m.ellipsoid(0,0,0,.053,.051,.026,pewter,10,6);
      gaze(m,0,.003,.019,.035,0,oar?0x701035:ink,0);
      m.curve([[-.058*d,.012,.047,.01,ink],[-.018*d,.029,.048,.012,ink],
        [.031*d,.057,.029,.014,base],[.121*d,.077,.002,.005,base]],6);
    });
    m.curve([[d*.021,.004,.221,.01,cream],[d*.076,.051,.146,.023,tint],[d*.102,.092,.039,.028,tint],
      [d*.13,.115,-.043,.021,cream],[d*.168,.168,-.161,.002,tint]],8);
    m.curve([[d*.05,-.05,.236,.009,ink],[d*.07,-.049,.208,.011,ink],[d*.106,-.047,.111,.007,base]],6);
    for(let i=0;i<3;i++){
      const x=(.121+.019*i)*d;
      m.curve([[d*.089,-.046,.098,.013,tint],[x,-.043-.034*i,.004,.027,i===1?lilac:pewter],
        [x*1.15,-.037-.044*i,-.086,.022,i===1?amethyst:tint],
        [x*1.414,-.006-.079*i,-.216,.002,i===1?amethyst:tint]],7);
    }
    if(!oar)m.ellipsoid(.115*d,-.023,.083,.026,.027,.041,0xfc92a8,9,6);
  }
}
export function ribbonHead(m,p,oar){
  sculpture(m,'silver-head/'+p.key,q=>fishSkull(q,oar));
  for(const d of sides){
    const t=.081*p.beat-.126*p.drive;
    m.curve([[.032*d,-.06,.24,.013,ink],[.071*d,-.126,.297,.012,oar?gold:pewter],
      [d*.19,-.219,.32,.01,oar?0xe88636:pewter],[d*.261,t-.327,.239,.007,oar?0xd97842:0x8d72bc],
      [d*.237,t-.407,.143,.002,oar?gold:lilac]],7);
    if(!p.spent){
      for(let i=0;i<3;i++)pennant(m,
        [[d*.042,.04,.084-.052*i,.041],[d*(.068+.032*i),.128,.012-.067*i,.043],
          [d*(.079+.042*i),.201-.022*i,-.091-.105*i,.031],[d*.074,.218-i*.019,-.213-.12*i,.009],
          [d*.108,.193-i*.019,-.26-.127*i,.003]],oar?scarlet:amethyst,oar?wing:lilac,oar?0xffb499:pink);
    }
  }
}

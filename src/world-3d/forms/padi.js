import {burlap} from '../creatures/masksGuard.js';
import {phase} from './smallFolk.js';
import {vaneTip,vane} from '../creatures/vanes.js';
import {gold,shade,pearl,sides,dark} from '../creatures/shapes.js';
import {surface,finish} from '../../preview-3d/surfaces.js';
import {bead,rigid} from '../../preview-3d/models/figure.js';

const straw=0xe39c33,leaf=0x64813c,stem=0x98722e,linen=0xffd275,tan=0xc17a31,
  cord=0x824523,wood=0x674022,red=0xb1302c;
const hatShape=[
  [.448,.196,.081,.08],[.414,.128,.117,-.149],[.482,.182,.262,.208],
  [.348,.248,.138,.149],[.501,.12,.041,-.104],[.427,.373,.189,-.196],
];

// Irregular height along the rim. Every tip takes its position from
// the same edge as the woven surface, including the upturned corners.
function hat(m,i){
  const [r,h,s]=hatShape[i];
  const n=m.coarse?16:32;
  const seam=[],rim=[],pin=[];
  for(let j=0;j<=n;j++){
    const a=j*2*Math.PI/n,x=Math.sin(a),z=Math.cos(a);
    const wave=.013*Math.sin(4*a)+x*.091*Math.cos(2*a)+z*.027;
    const up=i===2||i===4?.101*x*x:.028*Math.sin(3*a);
    const e=r+.021*Math.cos(5*a);
    const tip=[x*e,.023+wave*.64+up,z*e*.901];
    const mid=[x*.199,.119+h*.243+wave*.191,z*.189];
    const root=[x*s*.254,.137+h,z*s*.379];
    const cap=[.057*i*.123,.157+h,0];
    if(j){
      const a=seam.at(-1),b=rim.at(-1),c=pin.at(-1);
      m.quad(tip,mid,a,b,j%2?straw:0xe8b546);
      m.quad(mid,root,c,a,j%2?linen:straw);
      m.tri(cap,c,root,i===3?leaf:straw);
      if(j%2||!m.coarse){
        const y=tip[1]+.046*Math.cos(j*2.77);
        m.sweep([[...mid,.007,stem],[...tip,.012,j%2?tan:linen],
          [x*(e+.027),y-.031,z*(e*.89+.048),.013,straw],
          [x*(e+.061),y-.051,z*(e*.89+.071),0,linen]],5);
      }
    }
    seam.push(mid);rim.push(tip);pin.push(root);
  }
  for(const ring of [seam,rim,pin])m.sweep(ring.map(v=>[...v,.012,ring===rim?stem:i===0?tan:red]),6);
  m.group(0,h+.166,0,0,()=>{
    for(let j=0;j<6;j++){
      const a=j*1.047;
      vaneTip(m,[0,-.034,0],[.052*Math.sin(a),.012,.052*Math.cos(a)],
        [.107*Math.sin(a),-.029,.091*Math.cos(a)],[.021*Math.cos(a),0,-.021*Math.sin(a)],
        i===3?leaf:linen,stem,[0,1,0]);
    }
    bead(m,0,.009,0,.03,straw);
  });
}

function crow(m){
  const c=0x323143;
  m.ellipsoid(0,.073,0,.076,.083,.112,c,11,6);
  m.ellipsoid(0,.159,.053,.074,.071,.071,c,12,6);
  m.sweep([[0,.154,.1,.037,cord],[0,.151,.161,.021,gold],[0,.127,.216,.001,dark]],6,true);
  for(const d of sides){
    bead(m,.047*d,.17,.098,.011,pearl);
    m.rod(.031*d,-.029,0,.031*d,.064,0,.01,cord,5);
    vaneTip(m,[d*.048,.093,.048],[d*.078,.066,-.029],[d*.056,.081,-.176],
      [.01*d,.058,.026],0x494a74,dark,[d,0,0]);
  }
  m.sweep([[0,.071,-.059,.054,c],[0,.082,-.162,.039,0x505171],[0,.128,-.258,0,dark]],6,true);
}

function bundle(m,n,length,width,tip,phase){
  m.frustum(0,0,0,width,width*.797,.049,cord,9);
  m.frustum(0,-.009,0,width*1.048,width*1.037,.011,linen,9);
  for(let j=0;j<n;j++){
    const a=phase+6.283*j/n,d=Math.cos(a),s=Math.sin(a);
    const r=width*(j%2?.794:.621);
    const h=length*(.917+.142*Math.cos(13.3*j));
    const x=d*r,z=s*r;
    m.sweep([[.861*x,.026,.861*z,.024,stem],[x,-.039,z,.021,tan],
      [x*1.24,-.647*h,z*1.233+tip*.37,.023,j%2?straw:linen],
      [x*1.611,-h,z*1.727+tip,.003,j%2?linen:straw]],5,true);
  }
}

function farmTool(m,p,i){
  const length=[.507,.599,.776,.517,.693,.723][i];
  m.rod(0,-.369,0,0,length,0,.03,wood,8);
  if(i===1||i===4){
    const n=i===1?3:6;
    m.rod(-.156,length-.026,0,.156,length-.026,0,.025,tan,7);
    for(let j=0;j<n;j++){
      const x=-.139+.278*j/(n-1);
      m.curve([[x,length-.032,0,.019,wood],[x,length+.037,.031,.017,tan],
        [x,length+.127,.077,.003,straw]],6);
    }
  }else if(i===2||i===5){
    m.group(0,length,0,0,()=>{
      if(i===2)rigid(m,'field crow',crow,m.coarse);
      else{
        m.lathe([[-.112,0,0,wood],[-.096,.117,.109,tan],[0,.151,.127,gold],
          [.104,.114,.108,straw],[.113,.053,.057,wood],[.128,0,0,tan]],10,true,true);
        for(let j=0;j<6;j++){
          const a=j*1.047,x=Math.sin(a),z=Math.cos(a);
          m.curve([[x*.086,-.1,z*.081,.009,cord],[x*.15,0,z*.127,.013,red],
            [x*.098,.109,z*.093,.009,wood]],6);
        }
        m.rod(0,.124,0,0,.206,0,.018,wood,6);
      }
    },1,-.982*p.hit);
  }else{
    m.rod(0,length-.131,0,.117,length+.042,.032,.021,cord,7);
    if(i===3)for(let j=0;j<3;j++)vaneTip(m,[.078,.484,.021],
      [.123+j*.042,.567,.041],[.176+j*.071,.551,.081],[.019,.047,.019],leaf,stem);
  }
  for(let j=-1;j<=1;j++)m.frustum(0,.023*j,0,.054,.055,.021,j===0?tan:linen,9);
}

export function scarecrow(m,p){
  const i=phase(p),{hit,step,t}=p;
  const y=.474+.074*Math.abs(step)-.079*hit,s=i>2?-1:1;
  const linenCoat=i===0?tan:i===4?leaf:red;
  const rock=.143*step+.031*Math.sin(t*5);
  for(const d of sides){
    const stride=step*d,u=.121*Math.max(0,stride);
    const base=[d*.157,.164+u,stride*.179];
    m.rod(d*.086,y,0,...base,.038,wood,6);
    m.group(...base,.084*d,()=>bundle(m,m.coarse?6:10,.146,.068,.126,d),
      1,-.151+.241*u,d*.191);
    m.group(d*.151,.227+u,stride*.162,0,()=>{
      m.frustum(0,0,0,.093,.061,.094,linenCoat,8);
      m.frustum(0,.021,0,.091,.088,.024,cord,9);
    });
  }
  m.group(0,y,.141*hit,.178*step,()=>{
    m.lathe([[-.124,0,0,wood],[-.097,.184,.132,tan],[-.046,.156,.141,cord],
      [-.012,.154,.127,tan],[.017,.163,.127,linenCoat],[.103,.171,.149,linenCoat],
      [.17,.087,.089,red],[.221,.078,.067,cord],[.254,0,0,wood]],13,true,true);
    m.group(0,-.083,0,0,()=>bundle(m,m.coarse?13:24,.142,.169,0,p.step*.048));
    for(const d of sides)m.group(d*.104,.053,.106,d*.623,()=>{
      m.block(0,0,0,.103,.092,.012,d>0?leaf:red,.009);
      if(!m.coarse)for(let j=-1;j<=1;j++){
        m.rod(-.044,j*.026,.012,-.061,j*.026+.011,.009,.005,linen,4);
        m.rod(.026*j,.033,.009,.027*j,.055,.009,.005,linen,4);
      }
    },1,.052,.237*d);
    m.group(.017,.34,.031,-.117*step,()=>{
      rigid(m,'stitched sack',burlap,m.coarse);
      m.group(0,.054,-.034,0,()=>{
        surface(m,finish.cane,()=>rigid(m,'straw brim/'+i,q=>hat(q,i),m.coarse));
        if(i===1||i===4)m.group(.179,.174,-.14,-.854,()=>crow(m),i===1?.73:1.1);
      },1,-.171-.046*step,hatShape[i][3]);
    },1,-.167*hit,.057+.062*step);
    for(const d of sides){
      const w=d===s;
      const wrist=w?[.448*d,-.029+.061*step+.092*hit,.258+.304*hit]:[.468*d,.014-.124*step,.062-.118*hit];
      const elbow=[d*.338,.037,.071];
      m.curve([[.103*d,.092,0,.073,linenCoat],[.247*d,.061,.032,.067,tan],
        [...elbow,.059,red],[...wrist,.039,cord]],8);
      const pitch=-Math.atan2(wrist[2]-elbow[2],elbow[1]-wrist[1]);
      m.group(...wrist,0,()=>{
        bundle(m,8,w?.073:.136,.051,.038,s);
      },1,w?pitch*.693:-.301,d*(w?.502:1.28));
      if(w)m.group(...wrist,.232,()=>farmTool(m,p,i),1,.079+hit*1.02,-.109*d);
    }
    if(i===3||i===5){
      for(let j=-2;j<=2;j++){
        const reach=.125*j,w=.313+.223*Math.cos(j*1.296);
        const tab=Array.from({length:6},(_,k)=>{
          const f=k*.2,y=.093-f*w,z=-.118-f*(.26+hit*.203)+.039*f*Math.sin(4.471*t+j+f);
          const x=reach*(.518+f);
          return [[x-.063,y+.037,z],[x+.068,y-.019,z-.009]];
        });
        vane(m,tab,leaf,stem,{camber:.031,band:.158,vein:gold});
      }
    }
  },1,.197*hit,rock);
}

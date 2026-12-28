import { surface,finish as F } from '../../preview-3d/surfaces.js';
import { mix } from '../../preview-3d/carpentry.js';
import { piping, sheet } from '../../preview-3d/modelling.js';
import { boulder,pebble } from '../../preview-3d/strata.js';
import { point as quartz } from './minerals/crystals.js';
import { tau,wood,jute,pearl,teak,gold,sides } from './details.js';

const slate=[0x1d2033,0x393645,0x4f524d,0x728176,0x9ca569];
const sand=[0x783d2a,0xaa663e,0xd9975d,0xeab275,0xffca89];

export function shoals(m,id,c,lod,port) {
  const beach=/shell|lettuce|lagoon|grape|abalone|kelp/.test(id);
  const palette=port?[0x1c2542,0x1d494a,0x275965,0x358286,0x6ba8ac]:beach?sand:slate;
  const n=lod?6:11;
  m.group(0,-.017,0,0,()=>boulder(m,.493,.138,.43,palette,5,.06));
  for(let i=0;i<n;i++){
    const a=i*tau/n,q=Math.sin(3*a+1.261),w=beach?.061+.024*q:.127+.033*q;
    const x=.387*Math.sin(a),z=.335*Math.cos(a),y=beach?.078+.037*q:.142+.037*q;
    m.group(x,.011,z,a,()=>{
      boulder(m,w*1.161,y,w,palette,i,.06);
      if(lod||beach)return;
      for(let k=-1;k<=1;k++){
        const u=k*.049,v=.044+.032*k;
        m.frustum(u,.887*y,v,.031,.026,.039,k?c:0xa98764,6);
        m.frustum(u,.887*y+.021,v,.021,.016,.009,0x34202a,6);
      }
      if(i%2===0)m.ellipsoid(.04,y,.019,.076,.021,.061,id==='rift_reef'?0x903a70:0x6b7d29,6,4);
    });
  }
  if(!lod&&beach)for(let j=0;j<12;j++){
    const a=j*2.401;
    pebble(m,.389*Math.sin(a),.041,.372*Math.cos(a),.047,.063,.032,j%2?0x776966:0xb99671,a);
  }
}

export function branching(m,x,y,z,a,size,c,lod,curled=false){
  const l=mix(c,0xffd6a4,.394),d=mix(c,0x321437,.388);
  m.group(x,y,z,a,()=>{
    const n=lod?4:7;
    surface(m,F.wet,()=>{
      for(let i=0;i<n;i++){
        const side=i%2===0?-1:1;
        const twist=Math.sin(i*3.848+size*3.14),warm=mix(c,0xffecbd,.22+.12*twist);
        const dx=side*(.086+i*.044),h=.573-.029*i+.047*twist,v=(i%3-1)*.118;
        const stem=[[0,.004,0,.053,d],[dx*.377,.151,.247*v,.049,d],
          [dx*.824,.262,v,.038,c],[dx,h*.91,v*.566,.025,c],
          [dx+side*(curled?.062:.028),h+.021,v*.733,.018,l]];
        if(curled&&i<4)stem.push([dx+.121*side,h+.052,v,.022,c],[dx+.183*side,h+.024,v,.014,l],
          [dx+.149*side,h-.024,v,.005,l]);
        m.curve(stem,lod?5:7);
        if(lod)continue;
        const tip=stem[stem.length-1];
        if(!curled)m.ellipsoid(tip[0],tip[1],tip[2],.026,.033,.026,l,6,4);
        // Corallites grow off the older branch. Vary the direction around
        // the parent, keeping the youngest tips lighter than the colony.
        const [u0,y0,z0]=stem[2],[u1,y1,z1]=stem[3];
        for(let j=0;j<7;j++){
          const t=(j+.3)/7,a=2.4*j+i*3.854;
          const x=u0+t*(u1-u0),y=y0+t*(y1-y0),z=z0+t*(z1-z0);
          const r=.055-.014*t+.008*Math.cos(a*3);
          m.sweep([[x,y,z,.015,c],[x+r*Math.sin(a),y+.028,z+r*Math.cos(a),.011,warm],
            [x+1.03*r*Math.sin(a),y+.034,z+1.03*r*Math.cos(a),0,l]],4,true);
        }
        for(let j=1;j<=3;j++){
          const k=j===2?1:2,s=(j===3?-1:1)*side;
          const [u,b,w]=stem[k],z=w+(j%2?.049:-.038),r=b+.079+.024*j;
          m.sweep([[u,b,w,.028,c],[u+s*.072,b+.069,w,.022,c],[u+s*.093,r,z,.015,l]],6,true);
          m.ellipsoid(u+s*.093,r,z,.021,.025,.022,l,6,3);
          m.sweep([[u+s*.071,b+.069,w,.014,c],[u+s*.046,r-.021,z-.034,.012,l]],4,true);
          if(j===3)m.ellipsoid(u+s*.046,r-.019,z-.034,.016,.024,.017,0xfde3ab,5,3);
        }
      }
    });
  },size);
}

export function ribbon(m,h,w,k,lod) {
  const n=lod?6:17;
  surface(m,F.foliage,()=>{
    const at=(i,side)=>{
      const t=i/n,u=t*8.914+.281*k,s=Math.sin(u);
      const span=w*(1-.686*t*t)*(.733+.309*Math.sin(u*1.6+side))*(i===n?.166:1);
      const x=.063*Math.sin(u)+span*side;
      return [x,t*h-.024*(side?Math.abs(s):0),.14*t+.113*t*t+.039*s,side*.48,-.187*s,.878,
        i<3?0x205d2f:side===0?0xbbcb35:side===1?0x479126:0x7ab12f];
    };
    for(let i=0;i<n;i++)for(const d of sides){
      const a=at(i,0),b=at(i,d),c=at(i+1,d),r=at(i+1,0);
      for(const p of d>0?[a,b,c,c,r,a]:[c,b,a,a,r,c])m.vertex(...p);
    }
  });
}

export function seaGlass(m,gem,blue,lod){
  if(gem){
    m.group(0,.047,-.193,.081,()=>boulder(m,.494,.472,.268,slate,2,.241,true));
    const p=[0x181848,0x1342a7,0x3479df,0x5796ed,0x81deff];
    for(let i=-2;i<=2;i++)m.group(i*.121,.089,.112+i%2*.049,i*.671,
      ()=>quartz(m,p,.101,.553-.079*Math.abs(i),.312+i*.133,'high',lod),1,.053*i,-i*.264);
    return;
  }
  for(let i=0;i<5;i++){
    const a=i*2.4,base=blue?0x1b7fa6:i%2?0x1d827e:0x398142;
    const light=blue?0x39d7ff:i%2?0x40dac2:0x86db39;
    const palette=[0x0b3640,base,light,mix(light,pearl,.346),0xedffff];
    m.group(.249*Math.sin(a),.105,.24*Math.cos(a),a,()=>{
      if(lod)return boulder(m,.155,.176,.222,palette,i,.052,true,F.crystal);
      // Worn bottle wall fragments. Preserve the curved outside and a
      // ragged frosted rim, with a darker inner edge where glass is thick.
      const edge=(u,v)=>{
        const a=tau*u,r=(.936+.081*Math.sin(3*a+i)+.064*Math.cos(5*a+3*i))*
          [0,.68,.942,1,.956,.652,0][v];
        const x=r*Math.sin(a),z=r*Math.cos(a);
        return [.158*x,.036+.035*x+.091*x*x+.029*z+[.064,.064,.056,.028,.006,0,0][v],.221*z];
      };
      const colours=[base,light,palette[3],palette[4],palette[2],palette[1],base];
      surface(m,F.glazing,()=>{
        sheet(m,(u,v)=>edge(u,Math.round(6*v)),21,6,
          (u,v)=>mix(colours[Math.round(6*v)],palette[4],.112*(1-Math.cos(12*tau*u))),true);
        piping(m,t=>edge(.318+.234*t,2),6,t=>.0038*Math.sin(Math.PI*t),0xd4fff7,4);
      });
    },i%2?.859:1,-.43+i*.239,i*.104);
  }
}

export function starfish(m,col,lod){
  const light=mix(col,pearl,.591),dark=mix(col,0x38265e,.416);
  for(let i=0;i<5;i++)m.group(0,0,0,i*tau/5,()=>{
    m.sweep([[0,0,0,.071,dark],[0,.01,.078,.061,col],
      [.009,-.018,.147,.035,col],[.034,-.031,.218,.007,light]],7,true);
    if(!lod)for(let j=0;j<4;j++){
      const t=j/3;
      m.ellipsoid(.009*t,.069-.068*t*t,.048+.112*t,.01,.01,.013,light,5,3);
    }
  });
}

export function wreck(m,lod){
  m.group(0,.102,0,.166,()=>{
    surface(m,F.timber,()=>{
      for(const d of sides){
        const edge=(u,j)=>[u*(.412+j*.026),.046+j*.084+.096*u*u,d*(.203+.029*j)*(1-.747*u*u)];
        for(let j=0;j<3;j++)for(let i=-4;i<4;i++){
          if(j===2&&d>0&&i<0)continue;
          const t=i/4,v=t+.25;
          const high=edge(t,j+1),last=edge(v,j+1);
          m.quad(edge(t,j),edge(v,j),last,high,j%2?0x985126:wood);
          m.rod(...high,...last,.014,j===2?0xd08b34:teak,5);
        }
        m.rod(d*.398,.047,0,d*.493,.431,.015,.056,wood,7);
        for(let j=-1;j<=1;j++)m.rod(...edge(j*.69,0),...edge(j*.69,3),.028,teak,6);
      }
      for(let j=-2;j<=2;j++)m.box(j*.157,.039,0,.149,.039,.362-.038*j*j,wood);
      m.rod(-.243,.166,0,-.243,.497,-.056,.047,wood,9);
    });
    if(!lod)for(let j=0;j<13;j++){
      const x=.028+j%4*.051,y=.082+.039*Math.floor(j/4);
      m.ellipsoid(x,y,.231+.012*Math.sin(j),.024,.034,.019,j%3?0xc2a87a:jute,6,3);
    }
    m.group(.299,.049,.167,0,()=>m.lathe([[0,.113,.112,0x975927],[.039,.127,.122,gold],
      [.074,.069,.068,0xbb681d],[.107,.027,.027,gold],[.123,0,0,gold]],11,true,true));
  },1,.152,.188);
}

import { sheet,piping } from '../modelling.js';
import { surface,finish,illuminated } from '../surfaces.js';

const black=0x102131,satin=0x40566d,bright=0xcce1e9,beam=0xfff5cd;

// A swept reflector, polished outer lip and recessed projector. The lower
// light guide follows the same outline from the grille around both wings.
function optic(m,d){
  const ring=(a,r,depth)=>{
    const u=Math.sin(a)*r,v=Math.cos(a)*r;
    const x=.417+.153*u;
    const y=.418+.064*v*(1-.251*u)+.042*u;
    const z=.051-.051*Math.max(0,u)*u+depth;
    return [x*d,y,z];
  };
  const rim=(a,h,b,k,l,r)=>{
    sheet(m,(u,v)=>ring(2*Math.PI*u,a+(b-a)*v,h+(k-h)*v),18,1,(_,v)=>v?r:l);
  };
  surface(m,finish.matte,()=>rim(1.123,-.089,1,-.011,black,black));
  surface(m,finish.metal,()=>{
    rim(1,-.011,.946,.004,satin,bright);
    rim(.946,.004,.828,.002,bright,satin);
    rim(.828,.002,.713,-.018,black,satin);
    rim(.713,-.018,.002,-.023,satin,black);
  });
  for(let j=0;j<2;j++){
    const x=d*(.364+.107*j),y=.418+(j-.5)*.029;
    m.group(x,y,.036,-d*.069,()=>{
      const r=j?.036:.044;
      surface(m,finish.metal,()=>{
        m.lathe([[-.028,.037,.037,black],[0,.039,.039,black],[.008,r,r,bright],
          [.017,r*.863,r*.863,satin],[.019,r*.697,r*.697,bright],
          [.011,r*.579,r*.579,black],[.011,0,0,black]],14,true);
      });
      surface(m,illuminated.lamp,()=>{
        m.ellipsoid(0,.011,0,.658*r,.024,.658*r,0x71a2b8,12,7);
        m.ellipsoid(-.006,.029,.001,.337*r,.006,.292*r,beam,9,5);
        m.ellipsoid(.006,.03,.011,.006,.005,.005,0xffffff,6,4);
      });
    },1,Math.PI/2);
  }
  surface(m,illuminated.strip,()=>piping(m,t=>ring(1.577+2.528*t,.887,.014),11,
    t=>.004+.004*Math.sin(t*Math.PI),0xd4fcff));
}
// A bus has a deep upright nose with twin light towers instead of
// the car's low bonnet. Leave the working indicators on the outside.
function coachFace(m,end){
  m.group(0,0,end,0,()=>{
    surface(m,finish.matte,()=>{
      m.block(0,.413,.002,.914,.189,.056,black,.026);
      for(let i=0;i<4;i++){
        const y=.353+i*.033;
        m.box(0,y,.034,.558+i*.022,.009,.012,satin);
      }
    });
    for(const d of [-1,1]){
      m.group(d*.416,.407,.013,d*.18,()=>{
        m.block(0,0,0,.187,.243,.061,black,.027);
        for(const i of [-1,1]){
          const y=i*.049;
          surface(m,finish.metal,()=>m.rod(.011*d,y,.031,.011*d,y,.044,.046,bright,10));
          surface(m,illuminated.lamp,()=>m.rod(.011*d,y,.044,.011*d,y,.052,.033,
            i>0?beam:0x9cccdb,9));
        }
        surface(m,illuminated.strip,()=>{
          m.sweep([[.068*d,.084,.033,.011,beam],[-.037*d,.091,.034,.011,bright],
            [-.058*d,.069,.041,.012,beam],[-.062*d,-.066,.041,.01,beam]],5);
        });
      });
      m.sweep([[0,.524,.013,.012,bright],[d*.437,.554,-.001,.012,bright],
        [d*.581,.587,-.136,.004,satin]],5);
      m.block(.347*d,.247,.021,.127,.041,.031,bright,.011);
    }
    surface(m,finish.metal,()=>{
      m.rod(0,.437,.035,0,.437,.047,.051,bright,12);
      m.rod(0,.437,.047,0,.437,.054,.041,0x227950,12);
      for(const d of [-1,1])m.rod(0,.461,.058,.022*d,.417,.058,.007,beam,4);
    });
  });
}

export function fascia(m,bus,z){
  if(bus)return coachFace(m,z);
  m.group(0,0,z,0,()=>{
    for(const d of [-1,1]){
      optic(m,d);
      m.sweep([[d*.028,.49,.004,.01,satin],[d*.187,.475,.011,.012,bright],
        [d*.323,.472,.021,.011,bright],[d*.461,.501,.008,.004,satin]],6,true);
      surface(m,finish.matte,()=>{
        m.block(d*.411,.263,.013,.216,.079,.034,black,.026);
        m.rod(d*.33,.264,.034,d*.488,.264,.037,.007,satin,6);
      });
      m.ellipsoid(d*.476,.264,.039,.029,.024,.012,bright,9,5);
    }
    const r=(a,scale,depth)=>{
      const u=Math.sin(a),v=Math.cos(a);
      return [.257*scale*u*(1+.17*v),.389+.081*v*scale,depth+.021*Math.pow(v,2)];
    };
    sheet(m,(u,v)=>r(u*Math.PI*2,1-v*.126,.009+.017*v),20,1,(_,v)=>v?bright:satin);
    surface(m,finish.matte,()=>sheet(m,(u,v)=>r(u*Math.PI*2,.889*(1-v),.022-.01*v),
      20,2,(_,v)=>v?black:0x1e3245));
    for(let i=-2;i<=2;i++){
      const y=.391+i*.023,w=.216+.015*i-.008*i*i;
      piping(m,t=>[(t*2-1)*w,y,.044-.014*(2*t-1)**2],6,i===2?.005:.0038,i===2?bright:satin,5);
    }
    surface(m,finish.glaze,()=>m.ellipsoid(0,.402,.045,.043,.029,.008,black,14,5));
    for(let j=0;j<3;j++)m.rod(-.023+j*.017,.394,.056,-.008+j*.017,.414,.056,.0039,bright,5);
  });
}

// Raised tyre blocks arranged in opposing rows. Each wheel rotates about
// its own local Z axis, so the chevrons roll at the rim speed.
export function tread(m,r,w){
  const n=r>.16?24:16;
  for(let j=0;j<n;j++)for(const d of [-1,1]){
    const a=j*2*Math.PI/n;
    const corner=(t,s)=>{
      const k=a+(.51*t+.146*s+d*.073)*2*Math.PI/n;
      const h=r*(1.005-.031*s*s);
      return [h*Math.sin(k),h*Math.cos(k),d*w*(.096+.642*s)];
    };
    m.quad(corner(0,0),corner(1,0),corner(1,1),corner(0,1),j%3?0x313542:0x282d36);
    m.tri(corner(0,0),corner(0,1),[r*.977*Math.sin(a),r*.977*Math.cos(a),d*w*.096],black);
  }
}

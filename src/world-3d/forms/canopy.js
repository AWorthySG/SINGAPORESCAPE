import {shade,gold,pearl} from '../creatures/shapes.js';
import {vane,vaneTip} from '../creatures/vanes.js';
import {bead} from '../../preview-3d/models/figure.js';
import {blossom} from '../field/details.js';

// A whorl of nectar-bearing bracts. The pendant bulbs lag the stalks
// through the arc of each arm, like the flowers of a bleeding heart.
export function nectar(m,p,d,hair){
  const glow=0xffaff6;
  for(let i=0;i<3;i++){
    const z=-.119-i*.049,y=.142-.106*i;
    const edge=[],fan=.047*Math.sin(3.71*p.t+i)+.118*p.hit;
    for(let j=0;j<=6;j++){
      const t=j/6,w=.101*Math.sin(t*3.142);
      const x=.061+(.364-.061*i)*t,h=y-.131*t+(.414-.214*i)*t*t;
      const back=z-t*(.153+fan);
      edge.push([[d*x,h-w,back],[d*(x-.017),h+w,back+.011]]);
    }
    const at=vane(m,edge,i===1?0x566397:hair,glow,{camber:.034,vein:0xfcb6f2});
    m.curve([.031,.39,.61,.823,.997].map(t=>[...at(t,.5,.009),.009,pearl]),6);
  }
  const t=p.t*3.522+d,x=d*(.36+.017*Math.sin(t)),y=.503+.042*Math.cos(t);
  m.curve([[d*.086,.457,-.039,.028,hair],[d*.171,.637,-.039,.019,0x2d9763],
    [d*.271,.696,.047,.014,0x4f8455],[x,.632,.121,.012,0x76ba7f],[x,y,.138,.01,0xbe4771]],7);
  m.group(x,y,.138,0,()=>{
    m.lathe([[-.098,0,0,pearl],[-.052,.054,.051,glow],[-.027,.079,.069,0xea7bbf],
      [.006,.058,.041,0xb7378b],[.03,0,0,gold]],10);
    bead(m,0,-.096,0,.018,gold);
  },1,.204*p.hit,d*.211*Math.sin(t));
  for(let i=0;i<3;i++)blossom(m,d*(.074+.054*i),.531-.019*i,.082+i*.022,.065-.008*i,i%2?pearl:glow);
}

// The free thumb is part of the wrist, the membrane is bound to
// the elbow, and the calcar follows the hind leg. These never sit on
// a fixed world-space point during a downstroke.
export function thumbs(m,p,d,wrist,tips,rib){
  const {stock,stage,habitat}=p.form||{};
  if(stock==='eaves_bat'){
    const [x,y,z]=wrist;
    const curl=[];
    for(let j=0;j<=12;j++){
      const a=j*.557-.148,r=.117-.0066*j;
      curl.push([x+d*(.09-r*Math.cos(a)),y+.031+r*Math.sin(a),z+.033,.027-.0014*j,j%3?gold:0xffd885]);
    }
    m.curve(curl,8);
    const q=tips[3];
    m.curve([[...wrist,.038,gold],[x*.32+q[0]*.68,y*.32+q[1]*.68+.043,z*.32+q[2]*.68,.023,0xa6632a],
      [...q,.017,gold],[q[0]+.028*d,q[1]+.077,q[2]+.041,.003,pearl]],8);
  }
  if(!habitat&&!stage)return;
  if(habitat){
    for(let i=0;i<3;i++){
      const [x,y,z]=tips[i+1],t=habitat==='pale'?.14:habitat==='dusky'?.094:.067;
      if(habitat==='dusky'&&i===0)continue;
      vaneTip(m,[x*.854+.146*wrist[0],y*.854+.146*wrist[1],z],[x,y,z],
        [x+.06*d,y-t*(i===2?-.84:1),z-.089],[d*(habitat==='pale'?.054:.033),.024,.016],rib,pearl);
    }
  }
  if(stage!=='elder'&&stage!=='ancient'&&stage!=='dire')return;
  const [x,y,z]=wrist;
  for(let i=0;i<(stage==='dire'?3:2);i++){
    const width=.049*i,length=stage==='elder'?.106:.168;
    m.curve([[x,y,z,.026,rib],[x+d*(.064-width),y+.081,z+.061,.027,shade(rib,1.33)],
      [x+d*(.091-2*width),y+length,z+.044,.009,pearl],[x+d*(.113-2*width),y+length-.021,z+.021,.001,pearl]],7);
  }
}
export function calcar(m,p,d,x,y,z,c,skin){
  const {stock,stage,habitat}=p.form||{};
  if(!stage&&!habitat&&stock!=='eaves_bat')return;
  const span=stage==='young'?.053:stage==='wild'?.139:stage==='feral'?.09:stage==='elder'?.19:
    stage==='ancient'?.25:stage==='dire'?.219:stock==='eaves_bat'?.163:.107;
  const tail=habitat==='pale'?.233:habitat==='russet'?.14:habitat==='dusky'?.254:.117;
  const wind=.054*Math.sin(p.t*8.54);
  const end=[d*span,y-tail+wind,-.377];
  vane(m,[[[x,y,z],[x*.771,y,z-.026]],[[d*span,y-.069,z-.065],[d*.007,y-.052,-.292]],
    [end,[d*.018,y-tail*.746,-.321]]],skin,c,{camber:.021,vein:p.k});
  m.curve([[x,y,z,.011,c],[d*span,y-.069,z-.065,.019,c],[...end,.014,c],
    [end[0]*.98,end[1]-.053,-.401,.001,pearl]],6);
  if(stage==='dire'||stage==='feral')vaneTip(m,[x,y,z],[d*span,y-.069,z-.065],
    [d*span*1.38,y-tail*.756,-.296],[.026,.01,.025],skin,c);
}

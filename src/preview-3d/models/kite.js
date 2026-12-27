// Curved split-bamboo spars, paper gores and stitched appliqué. Each contour
// runs from the crown down the right wing to the foot of the keel, in mm.
import { KITE_BY_ID } from '../../data/wau.js';
import { gold, sides, badge, stroke, rigid, ink, pearl, bead, brass, loop } from './figure.js';

const contours={
  kucing:[[0,205],[56,199],[146,265],[161,171],[261,148],[345,92],[378,12],[295,-34],[137,-53],[90,-93],[217,-149],[204,-207],[115,-228],[0,-190]],
  jala_budi:[[0,251],[114,233],[239,183],[354,102],[436,3],[313,-31],[198,-43],[89,-61],[137,-144],[254,-182],[146,-196],[0,-261]],
  daun:[[0,279],[154,191],[251,86],[286,-33],[239,-126],[137,-199],[0,-239]],
  dragonfly:[[0,219],[45,138],[231,239],[385,232],[429,163],[397,102],[99,39],[316,-12],[381,-66],[377,-128],[295,-147],[45,-40],[0,-234]],
  puyuh:[[0,252],[106,221],[194,163],[292,139],[341,62],[294,-44],[170,-96],[158,-158],[223,-191],[134,-237],[0,-252]],
  merak:[[0,267],[48,184],[164,194],[284,158],[378,43],[299,-12],[108,-12],[167,-73],[315,-114],[316,-184],[183,-239],[0,-266]],
  kingfisher:[[0,304],[71,145],[198,106],[337,121],[437,168],[353,23],[234,-61],[87,-105],[157,-240],[0,-185]],
  bulan:[[0,257],[117,234],[241,181],[355,103],[413,8],[295,-25],[128,-16],[58,-51],[125,-126],[249,-141],[352,-91],[273,-202],[145,-257],[0,-249]],
  otter:[[0,203],[81,199],[137,239],[179,201],[174,161],[288,141],[375,57],[333,-36],[213,-39],[112,-63],[193,-153],[132,-222],[0,-238]],
  helang:[[0,221],[67,158],[146,156],[299,215],[452,224],[383,128],[422,146],[348,55],[377,64],[301,-27],[92,-71],[189,-206],[0,-243]],
  bayan:[[0,243],[103,151],[208,188],[356,172],[432,131],[346,38],[315,42],[277,-23],[95,-75],[116,-205],[55,-151],[0,-271]],
  kenyalang:[[0,282],[84,262],[152,178],[349,167],[451,107],[399,28],[307,24],[337,-13],[107,-61],[170,-179],[91,-254],[0,-266]],
  layang:[[0,222],[83,131],[244,151],[429,234],[337,91],[260,0],[75,-72],[223,-275],[0,-134]],
  bintang:[[0,295],[99,127],[389,112],[174,-51],[226,-257],[0,-128]],
  purnama:[[0,296],[153,265],[263,198],[332,86],[341,-28],[305,-135],[214,-223],[106,-266],[0,-282]],
  moon_hare:[[0,248],[142,223],[268,149],[409,93],[292,17],[355,-23],[151,-49],[202,-139],[121,-216],[0,-266]],
  pelangi:[[0,253],[99,246],[226,213],[331,131],[404,11],[314,-34],[209,-3],[77,-38],[142,-109],[276,-161],[166,-205],[0,-222]],
  angkasa:[[0,289],[78,186],[171,155],[349,220],[413,124],[352,24],[284,-19],[184,-31],[102,-81],[265,-247],[76,-182],[0,-287]],
};
const colour=a=>parseInt(a.slice(1),16);
const cane=0xd49a4e;
const silk=[0xdc474d,0xff8330,0xffd35d,0x70be53,0x5fb9d9,0x4777d4,0x9648a9];
const lerp=(a,b,f)=>a.map((n,i)=>n+(b[i]-n)*f);
const ceil=(x,y,z)=>[x,y,z+.005];
function paper(m,key,base,accent,trim) {
  const contour=contours[key];
  const top=contour[0][1]*.001,foot=contour.at(-1)[1]*.001;
  const plumage=['helang','kenyalang','kingfisher','bayan','layang'].includes(key);
  // The cloth cups away from the bridles. The keel and applique sit forward
  // of the spar, so the oblique view shows an actual bow in both planes.
  const face=(x,y)=>[x,y,.048-.106*Math.abs(x)-.411*y*y];
  const pole=[0,.019,.052];
  for(const d of sides) {
    const pts=contour.map(([x,y])=>face(.001*d*x,.001*y));
    for(let i=1;i<pts.length;i++){
      let a=pts[i-1],b=pts[i];
      if(d>0)[a,b]=[b,a];
      const spoke=(i%2===0||key==='daun');
      const star=key==='bintang',net=key==='jala_budi';
      const edge=lerp(pole,a,.83),corner=lerp(pole,b,.83);
      const root=lerp(pole,a,.39),next=lerp(pole,b,.39);
      const centre=key==='pelangi'?silk[(i-1)%7]:
        key==='dragonfly'||star||key==='purnama'?(i%2?accent:base):base;
      const hem=key==='angkasa'&&spoke?gold:plumage&&i>=4?(spoke?trim:accent):accent;
      m.tri(pole,root,next,net||key==='daun'||star?centre:accent);
      m.quad(root,edge,corner,next,centre);
      m.quad(edge,a,b,corner,hem);
      m.rod(...a,...b,.0065,trim,5);
      if(spoke||net||plumage){
        const pin=a.map((n,k)=>k===2?n-.006:n);
        m.rod(0,.019,.045,...pin,.0053,cane,5);
      }
      if(net||key==='daun'||key==='dragonfly') {
        const lines=net?[.29,.54,.75]:[.53];
        for(const j of lines){
          const u=lerp(pole,a,j),v=lerp(pole,b,j);
          m.rod(...ceil(...u),...ceil(...v),.0037,trim,4);
        }
        if(net||spoke)m.rod(0,.019,.058,...ceil(...a),.0044,trim,5);
      }else if(key==='pelangi'||plumage||key==='angkasa'||key==='moon_hare'){
        const p=lerp(edge,corner,.5),q=lerp(next,root,.5);
        const u=lerp(q,p,.261);
        if(key==='angkasa'||key==='moon_hare')badge(m,...ceil(...lerp(q,p,.666)),i%2?.021:.016,trim,4);
        else m.sweep([[...ceil(...u),.011,trim],[...ceil(...lerp(q,p,.69)),.015],[...ceil(...p),.002]],5);
      }
    }
    if(key==='merak'){
      for(let i=0;i<4;i++){
        const x=d*(.079+i*.063),y=-.187+.013*i,z=face(x,y)[2]+.009;
        m.group(x,y,z,0,()=>{
          m.ellipsoid(0,0,0,.041,.063,.009,gold,10,5);
          m.ellipsoid(0,-.014,.008,.032,.038,.012,0x1b7973,10,5);
          bead(m,0,-.019,.021,.018,ink);
          m.rod(0,.051,0,-x*.751,-y-.024,.023,.004,gold,4);
        },1,0,.108*i*d);
      }
    }
    if(key==='bulan'||key==='pelangi'||key==='merak'||key==='puyuh'){
      const x=.2*d;
      loop(m,x,.085,.035,.064,.049,.0068,trim,12);
      badge(m,x,.085,.04,.046,accent,6);
      bead(m,x,.085,.055,.011,trim);
    }
    if(key==='angkasa'||key==='purnama'){
      for(let i=0;i<2;i++){
        const arc=[];
        for(let j=0;j<=10;j++)arc.push([d*(.157+i*.052)*Math.sin(j*.314),(.157+i*.052)*Math.cos(j*.314),.046]);
        stroke(m,arc,.006,i?accent:trim,5);
      }
    }
  }
  m.curve([[0,foot,face(0,foot)[2]-.003,.009,cane],[0,.019,.042,.012],[0,top,face(0,top)[2]-.003,.008]],6);
  stroke(m,[[-.271,.064,.003],[0,.083,.038],[.271,.064,.003]],.007,cane,6);

  if(key==='kucing'||key==='otter'){
    m.ellipsoid(0,.066,.051,.125,.117,.015,key==='otter'?base:accent,14,6);
    for(const d of sides){
      m.ellipsoid(d*.045,.029,.071,.058,.041,.009,trim,9,5);
      bead(m,d*.057,.092,.07,.021,ink);
      bead(m,d*.05,.101,.086,.008,pearl);
      for(let n=-1;n<=1;n++)m.rod(d*.072,.032,.081,d*.183,.023+n*.034,.058,.0045,trim,4);
    }
    m.ellipsoid(0,.052,.084,.024,.016,.012,ink,7,4);
    if(key==='otter') {
      m.curve([[-.038,-.083,.066,.034,base],[.085,-.147,.064,.042],[.032,-.202,.065,.036],[-.054,-.169,.065,.021],[-.027,-.12,.063,.004]],7);
      badge(m,0,-.137,.069,.047,trim,6);
    }else badge(m,0,-.132,.052,.077,trim,5);
  }else if(key==='moon_hare'){
    m.curve([[-.148,.051,.062,.009,gold],[-.109,-.079,.063,.031],[.017,-.118,.063,.031],[.133,-.035,.062,.006]],8);
    m.ellipsoid(0,.017,.064,.089,.064,.018,pearl,11,5);
    m.ellipsoid(.067,.077,.072,.047,.043,.016,pearl,10,5);
    for(const d of sides){
      m.sweep([[.05,.11,.073,.019,pearl],[.011,.148,.067,.016],[-.043+d*.037,.175+d*.019,.063,.007]],7);
      m.rod(d*.055,.016,.069,d*.126,.053,.069,.013,pearl,6);
    }
    bead(m,.082,.088,.089,.008,ink);
    bead(m,-.094,.038,.071,.021,pearl);
  }else if(key==='dragonfly'){
    for(const d of sides)bead(m,d*.031,.152,.056,.026,trim);
    m.sweep([[0,.171,.051,.019,trim],[0,.08,.061,.045],[0,-.092,.054,.019],[0,-.293,.04,.006]],8);
    for(let i=0;i<5;i++)m.frustum(0,-.029-.034*i,.055,.023-i*.002,.023-i*.002,.012,base,8);
  }else if(plumage||key==='merak'||key==='puyuh'){
    m.ellipsoid(0,.002,.051,.083,.147,.024,key==='kenyalang'?pearl:accent,12,6);
    m.ellipsoid(0,.118,.055,.067,.069,.025,base,12,6);
    for(const d of sides) {
      bead(m,.026*d,.126,.083,.016,pearl);
      bead(m,.026*d,.126,.094,.01,ink);
    }
    if(key==='kenyalang')m.curve([[0,.161,.066,.033,accent],[.015,.208,.063,.044],[.058,.222,.058,.022,trim]],8);
    if(key==='merak')for(let i=-1;i<=1;i++)m.rod(0,.166,.065,i*.031,.221,.057,.009,gold,6);
    m.tri([-.027,.106,.085],[0,.029,.106],[.027,.106,.085],key==='kenyalang'?trim:gold);
    m.tri([-.027,.106,.085],[.027,.106,.085],[0,.098,.11],brass);
  }else if(key!=='daun'){
    const r=key==='purnama'?.115:key==='bintang'?.107:.081;
    m.ellipsoid(0,.021,.056,r,r,.014,key==='purnama'?pearl:trim,18,6);
    badge(m,0,.021,.072,r*.748,key==='purnama'?gold:base,key==='bintang'?5:8);
    bead(m,0,.021,.092,.021,accent);
    if(key==='bulan'||key==='angkasa'){
      m.curve([[-.136,top-.035,.023,.009,brass],[0,top+.038,.027,.009],[.136,top-.035,.023,.009]],7);
      m.rod(-.136,top-.035,.023,.136,top-.035,.023,.004,pearl,5);
    }
  }
}

export function kite(m,id,angle=0,time=0,wind=.42) {
  if(!KITE_BY_ID[id])id='wau_bulan';
  const key=id.slice(4);
  const [a,b,c]=KITE_BY_ID[id].colours.map(colour);
  m.group(0,0,0,0,()=>{
    rigid(m,'wau:'+key,part=>paper(part,key,a,b,c));
    if(key==='dragonfly'||key==='daun')return;
    const foot=contours[key].at(-1)[1]*.001;
    for(const d of sides) {
      const pts=[];
      for(let i=0;i<7;i++) {
        const u=i/6,f=time*(2.7+2.116*wind)-3.8*u+d*.217;
        pts.push([(.017+u*.104)*d+.043*u*Math.cos(f),foot-.203*u+.034*u*Math.sin(f),.012-u*wind*.194,.012-u*.006,i%2?b:c]);
      }
      m.sweep(pts,5);
      const [x,y,z]=pts.at(-1);
      m.sweep([[x,y,z,.018,c],[x,y-.04,z-.017,.009],[x-.01*d,y-.046,z-.05,.002]],6);
    }
  },1,.117,angle);
}

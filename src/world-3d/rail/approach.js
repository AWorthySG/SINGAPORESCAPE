import { letters } from '../city/letters.js';
import { facing, courses, mix, windowLight } from '../../preview-3d/carpentry.js';
import { finish as F, illuminated, surface } from '../../preview-3d/surfaces.js';
import { sides, steel, ink, cream, navy, white, slate, gold, stone, plank } from '../ports/masonry.js';

const enamel=0x172b38, sun=0xffcd50, silver=0xb6cdd1;

// The passenger route stays clear underneath the station name. Treads
// continue out beyond the plinth to meet the street, with a contrasting
// edge, inset glass guards and a rounded return at both ends of the rail.
function flight(m,p){
  const escalator=p.has('escalator'),lod=p.lod;
  const colour=escalator?steel:p.has('stair')?slate:stone;
  const n=escalator&&!lod?9:6;
  for(let i=0;i<n;i++){
    const t=i/n,z=.561+t*.612,y=.441-.369*t;
    const w=.889+(escalator?0:.082*t);
    m.box(0,y*.5,z,w,y,.626/n,colour);
    m.box(0,y-.009,z+.306/n,w+.013,.024,.019,escalator||i===0||i===n-1?sun:cream);
    if(!lod&&i!==n-1)m.box(0,y+.003,z,w-.02,.008,.592/n,escalator?0x758187:0xddd3bd);
  }
  if(escalator)plank(m,0,.538,.487,0,.131,1.154,.038,.128,steel);
  const post=escalator?[0,1,-1]:sides;
  for(const s of post){
    const x=.493*s;
    if(escalator||p.has('glass')||p.has('steel')){
      surface(m,F.glazing,()=>m.quad([x,.423,.508],[x,.096,1.14],[x,.317,1.14],[x,.688,.508],0x56949e));
      plank(m,x,.45,.492,x,.08,1.126,.046,.069,silver);
    }
    for(const t of [0,1])m.rod(x,.417-.34*t,.523+t*.59,x,.704-.329*t,.523+t*.59,.022,steel,6);
    m.curve([[x,.686,.452,.023,navy],[x,.73,.49,.025],[x,.72,.55,.024],
      [x,.392,1.094,.022],[x,.382,1.149,.022],[x,.338,1.176,.02],[x,.314,1.161,.018]],6);
    if(!lod)plank(m,x,.69,.519,x,.36,1.116,.024,.018,silver);
  }
  if(lod)return;
  for(const i of [-2,-1,0,1,2]) {
    m.box(.145*i,.018,1.2,.141,.032,.135,0xd09d3c);
    for(const j of [-1,1])m.box(.145*i+j*.032,.038,1.2,.017,.01,.098,sun);
  }
}

function threshold(m,p) {
  m.box(0,.636,.199,1.117,1.022,.376,navy);
  m.box(0,.689,.397,1.012,.618,.066,ink);
  if(p.lod){
    facing(m,0,.704,.436,.866,.464,p.preview?slate:0xcfad65);
    return;
  }
  // Recessed passage and a short row of gates, individually lit.
  for(const s of sides){
    m.quad([s*.438,.444,.48],[s*.283,.499,.433],[s*.283,.87,.433],[s*.438,.914,.48],0x43606a);
    m.box(s*.486,.702,.457,.061,.563,.082,p.has('steel')?silver:p.wall);
    m.box(s*.49,.74,.503,.016,.414,.013,0xffe3a1);
  }
  for(let i=-1;i<=1;i++){
    windowLight(m,.214*i,.723,.443,.199,.355,p.preview?0x6994a3:i?0xe9b063:0xf4dca3,false);
    if(!p.preview)m.box(.214*i,.838,.453,.143,.016,.015,0xfff6b8);
  }
  for(let i=-1.5;i<2;i++){
    m.block(.199*i,.518,.491,.071,.241,.104,steel,.013);
    facing(m,.199*i,.602,.546,.048,.032,p.preview?0xe8624d:0x8bffc0);
  }
  m.box(0,.931,.528,1.053,.045,.257,0xffdc84);
}

function fascia(m,p) {
  const edge=mix(p.top,0x243547,.45);
  courses(m,0,.588,[[.94,1.246,.409,.081,edge],[.997,1.428,.504,.108,p.top],
    [1.052,1.447,.522,.139,silver],[1.064,1.39,.48,.109,p.top]],2);
  m.box(0,.971,.836,1.228,.023,.019,0xffda83);
  m.block(0,1.079,.811,1.347,.177,.114,enamel,.027);
  const lines=p.lines.length?p.lines:[p.line];
  const n=lines.length;
  for(let i=0;i<n;i++){
    const x=-.608+.277*(i+.5)/n;
    facing(m,x,1.081,.871,.271/n,.121,lines[i]);
    if(!p.lod&&n===1&&p.sign?.badges?.[0])surface(m,illuminated.sign,
      ()=>letters(m,x,1.081,.876,.248,.086,p.sign.badges[0].code,white));
  }
  if(!p.lod&&p.sign?.name)surface(m,illuminated.sign,
    ()=>letters(m,.146,1.081,.875,.888,.097,p.sign.name.toUpperCase(),white));
  else facing(m,.146,1.083,.875,.713,.038,white);
  if(!p.lod) {
    for(const d of sides){
      m.rod(.507*d,.992,.745,.507*d,1.219,.347,.013,steel,5);
      // A backlit route map to one side of the entrance.
      if(p.has('lift')&&d===1||d===-1&&!p.has('lift'))continue;
      m.block(.598*d,.655,.449,.145,.31,.071,navy,.017);
      surface(m,illuminated.sign,()=>facing(m,.598*d,.662,.49,.122,.265,cream));
      facing(m,.598*d,.766,.494,.115,.043,p.line);
      for(let j=0;j<3;j++)facing(m,.598*d,.703-j*.043,.494,.091,.013,j?steel:gold);
    }
  }
}
export function approach(m,p){
  threshold(m,p);
  flight(m,p);
  fascia(m,p);
}

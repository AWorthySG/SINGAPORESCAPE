import {counterbalance} from '../forms/reptile.js';
import {posture,tailCurl,crownTail} from '../forms/strike.js';
import {browScales,dorsalScales,carapaceAge,backRidge} from '../forms/moults.js';
import {snakeCoat} from './coloursnake.js';
import {vane} from './vanes.js';
import {throat} from '../bosses/belly.js';
import {claw} from './detail.js';
import {shade,dark,sides} from './shapes.js';
import {scaledHead} from './saurian.js';
import {contour,plate,rosette} from './contour.js';
import {coilSkin} from '../bosses/scutes.js';
import {sheet} from '../../preview-3d/modelling.js';

// The hood is an extension of the ribs. Its centre, tilt and spread
// follow the upper half of the swept neck, even at full extension.
function cobraFan(m,p,rings,c){
  const n=rings.length-1;
  const {stage,habitat}=p.form||{};
  const tall=stage==='wild'||stage==='dire',broad=stage==='elder'||habitat==='pale';
  const young=stage==='young';
  const width=(young?.184:broad?.375:tall?.331:.284)+.047*(p.form?.fan??1)
    +(habitat?(tall?.021:young?.08:stage==='feral'?.173:.138):0);
  const ribs=rings.map((ring,j)=>{
    const v=j/n,h=ring.length-1;
    const front=ring[h/2],back=ring[0],right=ring[h*.75];
    const arch=Math.pow(Math.max(0,Math.sin(Math.PI*v)),tall?.38:young?.96:.582)*(.654+.578*v);
    const scallop=habitat?1-.086*Math.sin(5*Math.PI*v)-.149*Math.cos(4.9*v):1;
    const centre=[],normal=[],side=[];
    for(let i=0;i<3;i++){
      centre.push((front[i]+back[i])*.5);
      normal.push((front[i]-back[i])*.5);
      side.push((i===0?.71:0)+.29*(right[i]-centre[i])/.089);
    }
    return {centre,normal,side,span:width*arch*scallop*(1-.43*p.hit)};
  });
  const at=(u,v)=>{
    const {centre,normal,side,span}=ribs[Math.round(v*n)];
    const a=Math.PI*2*u,x=Math.sin(a),z=Math.cos(a);
    const offset=span*x;
    // The outer rims curl towards the face. Taper inside the first
    // and last neck rings, leaving the gold throat plates uncovered.
    const lift=(.654*z-.186+.829*x*x)*Math.min(1,span*11);
    return centre.map((f,i)=>f+offset*side[i]+lift*normal[i]);
  };
  const olive=shade(c,.741),dark=shade(c,.457);
  sheet(m,at,m.coarse?20:48,n,(u,v)=>{
    const a=Math.PI*2*u,x=Math.abs(Math.sin(a)),z=Math.cos(a);
    if(z<-.001){
      // A broad dark saddle, streaked with the king cobra's pale
      // chevrons. Two full bands also fit the three-row distant hood.
      const marks=m.coarse?2:4;
      const stripe=marks*v-.426*x+.18;
      const bars=Math.abs(stripe-Math.round(stripe));
      return x>.969?dark:bars<.154?0xffd969:bars<.292?0x372216:olive;
    }
    const edge=x-.104*Math.cos(v*6.2);
    if(edge>.965)return 0x282019;
    if(edge>.854)return 0xe98c16;
    if(edge>.683)return 0xffe286;
    if(edge>.562)return 0x372619;
    return edge>.364?shade(c,1.087):0x493922;
  });
}

// One continuous coil leads into the neck. The hood rises with the cobra,
// and the python keeps its diamond pattern along the outside of the coil.
export function serpent(m,p) {
  const {t,hit,step,key}=p;
  const cobra=key==='king_cobra',sea=key==='sea_snake';
  const c=cobra?0x838528:sea?0x1468a7:0xeaa342;
  const k=cobra?0xffcd52:sea?0xffbf36:0xffd786;
  const belly=cobra?0xfddb80:sea?0xffef98:0xffe9ab;
  const wiggle=.082*Math.sin(t*4.5);
  const {reach=1,mane=1}=p.form||{};
  const bow=posture(p),path=[],count=m.coarse?25:67;
  const {width,depth,turn,tilt,stack}=bow.bed;
  const field=!!p.form?.habitat;
  for(let i=0;i<=count;i++){
    const f=i/count,loose=1-f*f*f,a=3.935-(1-f)*(8.011+turn);
    const flare=field?.137+tilt*.097:.049;
    const r=(sea?.536:cobra?.473:.485)-f*(sea?.331:.255)+.063*Math.sin(a*2.18+.6)
      +flare*loose*(1-f)*(1+.613*Math.sin(a*3.015+turn));
    const size=(sea?.067:cobra?.098:.135-.029*f)*Math.min(1,6.108*f);
    const side=Math.sin(a)*r,front=Math.cos(a)*r;
    const x=side*(1.061-.063*f+(width-1)*loose)+front*tilt*loose;
    const z=front*(.833+(depth-1)*loose*.821)-.036;
    const y=.008+size+.134*f*f+tailCurl(f,bow)+stack*Math.sin(Math.PI*f*f);
    const band=sea&&Math.floor(f*16)%2===1;
    path.push([x,y,z,size,band?k:!cobra&&!sea&&Math.floor(f*24)%3===2?0x9b5732:c]);
  }
  coilSkin(m,path,belly,false,snakeCoat(key,c,k,belly));
  dorsalScales(m,p,path,c,k);
  crownTail(m,p,path,c,k);
  if(sea){
    // Flattened, laterally compressed tail for swimming.
    const fin=[];
    const width=(p.form?.stage==='elder'?.171:field?.141:.105)*(.819+.181*mane);
    const end=Math.max(4,Math.round(count*.154));
    for(let i=0;i<=end;i++){
      const [x,y,z]=path[i],u=i/end;
      const l=width*Math.pow(Math.sin(Math.PI*u),.728),r=Math.min(y-.002,l*.859);
      fin.push([[x,y-r,z],[x,y+l*1.289,z]]);
    }
    const tang=[path[end][2]-path[0][2],path[0][0]-path[end][0]];
    const len=Math.hypot(...tang)||1;
    vane(m,fin,c,k,{axis:[tang[0]/len,0,tang[1]/len],camber:.016});
  }
  const x=wiggle+.067*step+bow.x+(1-hit)*tilt*(sea?.793:.338);
  const z=.131+.492*hit+(1-hit)*(sea?.127:field&&cobra?.109:0);
  const y=Math.max(.577-.173*hit,bow.h+(sea?.73:cobra?.936:.783)*(.847+.153*reach)+.031*Math.sin(t*4)-.316*hit);
  const foot=path.at(-1);
  const neck=[[foot[0]+.027,foot[1]-.031,foot[2]-.011,.052,c],
    [foot[0],foot[1],foot[2],.084,c],[-.211,.285,-.112,.093,c],
    [-.146+x*.16,.408-.083*hit,-.041,.078,c],
    [x*.542-.041,y*.671+.024*hit,z*.297-.114,(cobra?.102:.073)*(.836+.164*mane),sea?k:c],
    [x*.896+.012,y-.111,z-.112,cobra?.095:.071,sea?k:c],[x,y,z-.014,.074,c]];
  if(cobra){
    // Continue the coil's tangent into the raised neck. A sharper bend
    // here exposes the underside where two throat sections would meet.
    neck[0]=[foot[0]+.037,foot[1]-.028,foot[2]-.022,.071,c];
    neck[1]=[foot[0],foot[1]-.012,foot[2],.09,c];
    neck[2]=[foot[0]-.021,.287,foot[2]+.053,.096,c];
    neck[3]=[-.135+.062*hit,.458-.117*hit,-.066+.029*hit,.093,c];
    neck[4][2]+=.141*hit;
    const rings=[];
    throat(m,neck,belly,(row,i,n)=>{
      if(i*2>=n-1)rings.push(row);
    });
    cobraFan(m,p,rings,c);
  }else throat(m,neck,belly);
  m.group(x,y,z,-.137*Math.sin(t*3)+bow.yaw,()=>{
    browScales(m,p,c,k,sea);
    scaledHead(m,cobra?'cobra':sea?'viper':'python',c,k,belly,hit,
      {fork:Math.max(0,.073+.087*Math.sin(t*7.332))+.143*hit});
  },cobra?1.077:sea?.943:1.147,-.09+hit*.223+bow.pitch);
}

function shell(m,y,p,dome){
  const rim=0x71381d;
  const skin=contour(m,[[-.504,0,y,y],[-.451,.194,y-.021,y+.362*dome],
    [-.319,.317,y-.039,y+.751*dome],[-.151,.389,y-.054,y+.942*dome],[.059,.397,y-.062,y+dome],
    [.247,.362,y-.042,y+.897*dome],[.383,.264,y-.03,y+.517*dome],[.47,0,y+.021,y+.021]],
    0x995224,{back:rim,belly:0xfad768,n:20});
  carapaceAge(m,p,skin);
  const band=[];
  for(let i=0;i<=36;i++){
    const a=2*i*Math.PI/36;
    band.push([.399*Math.sin(a),y+.034-.016*Math.cos(a),-.021+.472*Math.cos(a),.027,
      i%2?0xf7ac48:0xd68239]);
  }
  m.sweep(band,m.coarse?5:8,true);
  for(let i=0;i<5;i++){
    const z=.33-i*.169;
    plate(m,skin,z,0,.105,.577,i%2?0xa75e24:0xc37430,.022);
    for(const d of sides){
      plate(m,skin,z-.021,d*.936,.11,.509,i%2?0xb46f2c:0xc6803c,.022);
      if(!m.coarse)for(let j=0;j<2;j++)plate(m,skin,z+.037-.081*j,d*1.719,.052,
        .452,(j+(i%2))%2?0xd28b47:0xc07c38,.016);
    }
  }
}
function paddle(m,d,j,y,z,t,hit,c,k,shape){
  m.group(d*.269,y-.049,z,d*(j<0?.511+shape.sweep*.38:shape.sweep*(1-.41*hit)+.334*hit),()=>{
    m.group(0,0,0,0,()=>{
      m.lathe([[0,.074,.062,c],[.104,.083,.097,c,-.004,0,-.02*d],
        [.186,.073,.121,k,-.019,0,-.064*d],[.24,.051,.122,c,-.034,0,-.09*d],
        [.319,.034,.094,c,-.059,0,-.123*d],[.376,.022,.054,c,-.106,0,-.16*d],
        [.426,0,0,c,-.154,0,-.183*d]],13,true,true);
      if(!m.coarse)for(let a=1;a<=4;a++){
        const s=a*.067,u=-d*(.017+.354*s),v=.018-.227*s;
        m.ellipsoid(u,s,v,.048,.036,.044,a%2?0x369c68:0x237d58,8,5);
      }
    },1,0,-d*1.571);
  },j>0?1+shape.splay*2:shape.rear,-.169,
    d*((.227+.116*shape.splay)*Math.sin(t*6+j)-.307*hit+shape.bank*(j>0?.82:.313)-.087)+shape.roll*(1-hit));
}
const tints={
  saltwater_crocodile:[0x6a9635,0xffe08d,0x477231],monitor_lizard:[0xc88a28,0xffdd88,0x986020],
  komodo_dragon:[0x997459,0xeaca99,0x71543b],water_monitor:[0x303b39,0xe4b34c,0x232936],
  sea_turtle:[0x49b36a,0xfadc76,0x277753],
};
function back(m,y,p,c,k,rear){
  const croc=p.key==='saltwater_crocodile',wet=p.key==='water_monitor';
  const heavy=p.key==='komodo_dragon';
  const w=croc?.234:wet?.151:heavy?.232:.181;
  const skin=contour(m,[[-.563,0,y,y],[-.494,w*.451,y-.063,y+.063],
    [-.377,w*.837,y-.119,y+.118],[-.241,w*.947,y-.134,y+.139,.047],
    [-.067,w,y-(heavy?.171:.143),y+(heavy?.201:.147),.072],[.111,w*.978,y-.133,y+(heavy?.203:.16),.111],
    [.241,w*.893,y-.129,y+.143],[.344,w*.697,y-.098,y+.147],
    [.435,w*.479,y-.02,y+.114],[.469,0,y+.041,y+.041]],
    c,{belly:k,back:rear,n:18});
  backRidge(m,p,skin,c,k,croc,heavy);
  if(croc||heavy){
    for(let i=0;i<9;i++){
      const z=-.407+i*.093;
      const [x,b]=skin(z,0);
      const h=(croc?.065:.024)*(p.form?.mane??1)*(i<7?1:.61);
      m.sweep([[x,b-.013,z+.031,.036,rear],[x,b+h*.65,z,.026,c],
        [x,b+h,z-.051,.001,rear]],5,true);
    }
  }
  if(m.coarse===2)return;
  if(p.key==='monitor_lizard'){
    // Cream ocelli break into smaller pale flecks at the shoulders.
    for(const d of sides)for(let i=0;i<6;i++){
      const z=-.348+.113*i,a=(.99+.147*Math.sin(i*1.417))*d;
      rosette(m,skin,z,a,i===0?.029:.043,.181,0xffb43b,0xffecac);
      if(!m.coarse){
        rosette(m,skin,z+.059,a-.352*d,.018,.087,0xffe6a8);
        rosette(m,skin,z+.042,a+.474*d,.013,.072,0xffd46c);
      }
    }
    return;
  }
  for(let i=0;i<10;i++){
    const z=-.428+.084*i;
    for(const d of sides){
      if(!m.coarse||croc)for(let j=0;j<(m.coarse?1:3);j++){
        const angle=d*(.199+.421*j+.105*(i%2));
        const tone=croc?j===1?rear:c:i%3?c:shade(c,1.126);
        plate(m,skin,z,angle,.056,.239,tone,croc?.05-.008*j:.012);
      }
      if(!croc&&i%2===0)rosette(m,skin,z,1.301*d,.026,.169,wet?k:rear,wet?c:k);
    }
  }
}

function leg(m,p,d,j,y,c,k,shape){
  const front=j>0,a=d*j*p.step;
  const z=.245*j+.108*a+.066*p.hit*(front?1:-1)+shape.pace*d*j;
  const lift=.048+.069*Math.max(0,a);
  const x=(.317+shape.splay)*d,jointZ=.177*j+.033*a;
  const shadeC=shade(c,.776),top=shade(c,1.1);
  // Splayed elbows, palms held low, opposing rear toes. Each tip and
  // keratin claw follows its own digit during the stride.
  m.curve([[d*.116,y+.019,.231*j,.056,c],[d*.214,y-.017,.225*j,.076,c],
    [d*(.301+.84*shape.splay),y-.041,jointZ,.056,top],[d*(.322+shape.splay),(lift+y)*.503,z-.029,.048,c],
    [x,lift,z,.031,shadeC]],8);
  m.group(x,lift,z,d*(front?.312:.892),()=>{
    contour(m,[[-.055,0,0,0],[-.014,.047,-.019,.029],[.041,.067,-.031,.029],
      [.083,.052,-.021,.015],[.092,0,0,0]],c,{belly:shadeC,n:8});
    const n=m.coarse?3:5;
    for(let i=0;i<n;i++){
      const u=2*i/(n-1)-1,len=.094-.046*u*u;
      const tip=u*.093;
      m.sweep([[u*.043,0,.036,.017,c],[u*.063,-.007,.063+len*.291,.016,c],
        [tip,-.022,.061+len,.01,shadeC],[tip*1.12,-.027,.08+len,.001,k]],5,true);
      if(!m.coarse)claw(m,tip,-.02,.059+len,.008,.03,k,.007*u);
    }
  });
}

export function reptile(m,p){
  const {hit,step,t,key}=p;
  const croc=key==='saltwater_crocodile',turtle=key==='sea_turtle';
  const wet=key==='water_monitor',monitor=key==='monitor_lizard';
  const shape=counterbalance(p);
  const [c,k,rear]=tints[key]||[p.c,p.k,shade(p.c,.716)];
  const y=(turtle?.311:croc?.186:.217)+.014*Math.sin(t*3)+.021*Math.abs(step);
  if(turtle){
    m.ellipsoid(0,y-.033,0,.311,.14,.443,k,13,7);
    shell(m,y,p,shape.dome);
  }else{
    back(m,y,p,c,k,rear);
    const tail=.119*Math.sin(t*3.7)+.121*step;
    const {reach=1,fan=1,stage,rank=0}=p.form||{};
    const end=(croc?.913:monitor?.657:wet?.957:.803)*(.689+.311*reach)*shape.length;
    const rows=[];
    for(let i=0;i<=16;i++){
      const u=i/16;
      const x=shape.side*(u*u*(end+tail)*.87+(monitor?.314*Math.sin(u*u*Math.PI*1.149):0)
        +shape.curl*u*Math.sin(u*Math.PI*1.083));
      const z=-.293-shape.swing*Math.sin(u*(shape.bend??(croc?2.367:wet?2.421:2.747)));
      const lift=y*(1-.806*u)+(.073+shape.tail)*u**3+(monitor?.414:wet?.049:0)*u*u-(monitor?.191*u**14:0);
      const r=(croc?.163:wet?.106:monitor?.132:.156)*(1-.982*u)*shape.girth;
      const band=monitor?i%4===3?0xf5ad47:i%4===0?0xb86317:c:wet&&i%3===1?k:i%3===1?rear:c;
      rows.push([x,lift,z,r,band]);
      if(croc&&i>1&&i<12&&!m.coarse)for(const d of sides){
        m.sweep([[x+d*r*.267,lift+.769*r,z,.37*r,rear],
          [x+d*r*.418,lift+1.236*r,z-.015,r*.205,c],
          [x+d*r*.395+.016,lift+r*1.421,z-.032,.001,rear]],5,true);
      }
    }
    m.sweep(rows,m.coarse?8:13,true);
    if(rank>5){
      const ridge=stage==='primordial'||stage==='divine';
      for(const d of sides){
        const spines=[];
        for(let j=3;j<16;j++){
          const [x,y,z,r]=rows[j];
          const h=(ridge?.18:.126)*Math.sin((j-2)*.2244)*(j%2?1:.591)*fan;
          const a=[x+.412*r*d,y+r*.498,z],b=[x+.51*r*d+h*.567*d,y+r*.861+h,z-.016];
          spines.push([a,b]);
          m.sweep([[...a,r*.302,rear],[...b,.002,ridge?k:c]],6,true);
        }
        if(!ridge)vane(m,spines,rear,k,{axis:[d,0,0],camber:.012});
      }
    }
    if(wet){
      const blade=rows.slice(2).map(([x,y,z,r],i)=>
        [[x,y+.634*r,z],[x,y+r*(1.303+.418*Math.sin(i*.187)),z-.003]]);
      vane(m,blade,rear,c,{camber:.006,axis:[1,0,0]});
    }
  }
  for(const d of sides)for(const j of sides){
    if(turtle)paddle(m,d,j,y,.228*j+.116*d*j*step,t,hit,c,k,shape);
    else leg(m,p,d,j,y,c,wet?dark:k,shape);
  }
  const z=(turtle?.508:croc?.486:.547)+.159*hit+shape.neck;
  const heavy=key==='komodo_dragon';
  const h=y+shape.head+(turtle?.109:croc?.037:wet?.174:heavy?.098:.149)+.019*Math.sin(3.2*t)+.031*hit;
  m.curve([[0,y+.016,.183,.128,c],[0,y+.047+shape.head*.379,.309+.146*shape.neck,.122,c],
    [0,h-.027,z-.096,turtle?.087:.101,c],[0,h,z,.077,c]],11);
  m.group(0,h,z,.076*Math.sin(t*2)+(turtle?shape.turn:-shape.side*shape.curl*.624),()=>{
    const fork=turtle||croc?0:Math.max(.015,.202*Math.sin(8*t))+.137*hit;
    if(heavy||wet){
      const g=heavy?.151:.099;
      if(heavy&&p.form?.habitat){
        const fan=p.form.stage==='feral'?.274:.227;
        // The dewlap hangs from the lower jaw and folds in on the bite.
        const rows=[];
        for(let i=0;i<=9;i++){
          const u=i/9,b=-.228+.339*u,a=Math.sin(u*Math.PI);
          rows.push([[0,-.032,b],[0,-.061-a*fan*(1-.414*hit),b-.047*a]]);
        }
        vane(m,rows,rear,k,{axis:[1,0,0],camber:.019,vein:shade(c,1.296)});
      }
      const skin=contour(m,[[-.247,0,-.07,-.07],[-.183,g*.823,-g-.016,.033],
        [-.078,g*.934,-g*1.323,.067],[.021,g,-g*1.169,.056],
        [.083,g*.758,-g*.77,.022],[.107,0,-.052,-.052]],c,{belly:k,n:14});
      if(!m.coarse)for(const d of sides)for(let i=0;i<4;i++)
        plate(m,skin,-.139+.051*i,d*2.184,.032,.648,shade(k,.814),.006);
    }
    if(!turtle)browScales(m,p,c,rear);
    scaledHead(m,croc?'crocodile':turtle?'turtle':heavy?'komodo':wet?'water':'monitor',c,rear,k,hit,{fork});
  },croc?1.143:turtle?1.035:heavy?1.147:1.024,-.059-.151*hit-.704*shape.head);
}

// Service uniforms and field jackets share a pressed placket. Shoulder
// boards, bellows pockets and bindings rest on the actual curve of the coat.
import {finish,surface} from '../surfaces.js';
import {piping,sheet,tint} from '../modelling.js';
import {follow} from './regalia.js';
import {badge,bead,brass,gold,gleam,ink,leather,pearl,silver,sides,tau} from './figure.js';

const colours={
  ns_regular:[0x394126,0x899342,0x29301b],
  sniper:[0x3b4c20,0x959845,0x303221],
  wildlife_rescuer:[0x677032,0xbeb451,0x38391d],
  queue_marshal:[0xffcc56,0xffed91,0xa86119],
  event_photographer:[0xda96ae,0xffefdf,0x542d51],
  policeman:[0x1f3b6a,0x4b6a9a,0x0c1634],
  mrt_controller:[0x126143,0x47a48c,0x0b312f],
  fisher:[0xdbc056,0xffdf80,0x794821],
};

function stud(m,p,r,metal,edge) {
  m.rod(...p,p[0],p[1],p[2]+.009,r*1.13,edge,10);
  surface(m,finish.metal,()=>{
    m.ellipsoid(p[0],p[1],p[2]+.007,r,r,r*.65,metal,10,5);
    if(!m.coarse)bead(m,p[0]-.31*r,p[1]+.45*r,p[2]+r,.27*r,pearl);
  });
}

function yoke(m,d,c,shade,high,service) {
  const low=high?.585:.613;
  const flap=(u,v)=>{
    const point=.291+.348*v;
    const a=.024+.261*v+point*u;
    const y=low+(.748-low)*v+(.066*u-.049*Math.sin(u*Math.PI))*(1-v)+.04*u*v;
    const roll=.036*Math.cos((u-.293-.2*v)*3.05);
    return follow(d*a,y,.034+roll-.006*v);
  };
  sheet(m,flap,9,7,(u,v)=>tint(c,.894+.28*v+.128*Math.sin(u*Math.PI)),d<0);
  piping(m,u=>flap(u,0),9,.014,shade);
  piping(m,v=>flap(0,v),8,.01,shade);
  piping(m,v=>flap(.046,v),8,.006,tint(c,1.34));
  if(service){
    // Braided boards fold gently over the high point of each shoulder.
    const epaulette=(u,v)=>follow(d*(.773+.478*u),.754-.043*u+.065*v,.039+.012*Math.sin(u*3.14));
    sheet(m,epaulette,8,3,shade,d<0);
    for(const v of [0,1])piping(m,u=>epaulette(u,v),9,.008,c);
    for(let j=0;j<2;j++)piping(m,v=>epaulette(.532+j*.157,v),3,.009,service);
    const anchor=epaulette(.194,.459);
    m.ellipsoid(...anchor,.024,.022,.023,service,9,5);
  }
}

function patch(m,d,y,c,fold,lip,shade,metal,utility,bar){
  const angle=.527*d;
  // The lower bag expands away from the coat. Round off the folded bottom
  // corners and press a small dart into the centre of each side.
  const panel=(u,v)=>{
    const a=angle+(2*u-1)*(.21+.025*Math.sin(Math.PI*v)-.021*(1-v));
    const h=y+.14*v+.017*(2*u-1)**4;
    const tuck=.029*Math.sin(Math.PI*u)**.42+.006*Math.sin(2*Math.PI*v);
    return follow(a,h,.019+tuck);
  };
  sheet(m,panel,8,6,(u,v)=>tint(c,.733+.272*v+.125*Math.sin(u*Math.PI)));
  for(const j of [0,1])piping(m,v=>panel(j,v),6,.009,shade,5);
  piping(m,t=>panel(t,0),8,.009,shade,5);
  if(utility)for(const j of [.384,.616])piping(m,t=>panel(j,t*.729),6,.006,lip,5);
  const lid=(u,v)=>{
    const y0=y+.079+.038*Math.abs(2*u-1);
    return follow(angle+(2*u-1)*.238,y0+v*(y+.172-y0),
      .046+.013*Math.cos(u*3.14-1.57)+.021*Math.cos(v*2.996));
  };
  sheet(m,lid,8,4,(u,v)=>tint(fold,.91+.243*Math.sin(v*3.141)));
  piping(m,t=>lid(t,0),8,.009,shade,5);
  piping(m,t=>lid(t,.926),8,.009,lip,5);
  m.group(...lid(.5,.317),angle,()=>{
    if(bar){
      m.block(0,.012,0,.156,.049,.017,shade,.005);
      for(const j of [-1,0,1])m.box(j*.043,.013,.012,.038,.028,.01,j?bar:pearl);
    }else stud(m,[0,0,0],.018,metal,shade);
  });
}

function pocketItem(m,id,c) {
  if(id==='wildlife_rescuer'){
    m.group(...follow(-.565,.602,.083),-.535,()=>{
      m.ellipsoid(0,-.007,0,.053,.048,.013,0xf0c564,12,6);
      m.ellipsoid(0,-.015,.012,.025,.017,.01,ink,9,4);
      for(let i=-1;i<=1;i++)bead(m,.023*i,.016-Math.abs(i)*.009,.014,.01,ink);
    });
  }
  if(id==='policeman'){
    // The shoulder mic connects to the radio already fitted on the belt.
    m.group(...follow(-.578,.649,.078),-.571,()=>{
      m.block(0,0,0,.119,.139,.052,ink,.022);
      m.block(0,0,.021,.097,.112,.03,0x384a62,.016);
      for(let j=0;j<4;j++)m.box(0,.032-j*.021,.04,.069-.005*j,.009,.009,ink);
      bead(m,.027,.047,.04,.009,0x74f2ab);
      m.block(-.061,.016,0,.02,.049,.027,0xc78a4a,.005);
    },1,0,.157);
    piping(m,u=>follow(-.583-1.472*u,.579+.083*u-.101*Math.sin(Math.PI*u),.077-.029*u),22,.011,ink,6);
    m.group(...follow(.568,.635,.066),.532,()=>{
      m.ellipsoid(0,0,0,.047,.054,.014,ink,12,7);
      m.ellipsoid(0,0,.009,.04,.047,.013,silver,12,6);
      badge(m,0,.003,.021,.035,0x223963,6);
    });
  }
  if(id==='mrt_controller'){
    m.group(...follow(.552,.633,.064),.515,()=>{
      m.block(0,0,0,.104,.067,.027,gold,.009);
      for(const d of sides){
        m.block(d*.021,.007,.014,.036,.025,.012,ink,.004);
        bead(m,d*.026,-.018,.016,.011,ink);
      }
    });
    m.group(0,.646,.478,0,()=>{
      m.block(0,0,0,.079,.079,.052,0x0a373d,.014);
      m.block(0,0,.024,.056,.059,.018,0x116768,.008);
    },1,0,.785);
  }
  if(id==='fisher'){
    m.group(...follow(-.568,.622,.074),-.515,()=>{
      m.rod(0,-.062,.02,.042,.108,0,.007,leather,6);
      m.ellipsoid(.016,.017,.024,.038,.055,.035,pearl,12,7);
      m.ellipsoid(.019,.039,.024,.038,.036,.036,0xef4e45,11,6);
      m.rod(-.041,-.036,0,.044,-.036,.026,.007,brass,6);
    });
  }
  if(id==='event_photographer'){
    for(const d of sides){
      const web=(u,v)=>follow(d*(.694+.332*u+.163*v),.771-.434*v,.067+.011*Math.cos(3.14*v));
      sheet(m,web,4,11,0x291e35,d===1);
      piping(m,t=>web(.07,t),12,.006,c);
      m.group(...web(.501,.425),d*.887,()=>{
        m.block(0,0,0,.097,.081,.028,ink,.007);
        m.block(0,0,.015,.077,.066,.013,silver,.008);
        m.block(0,.006,.023,.063,.033,.011,ink,.004);
      },1,0,.161*d);
    }
  }
}

// The print is flush with the cloth. Thin interlocking contours give a
// broken woodland pattern without bumps sticking out through the belt.
// The digital fatigues use irregular blocks aligned to the seam, while
// the Sniper's smock is made from an organic leaf pattern.
function fatigues(m){
  const tones=[0x344723,0x798c35,0x313721,0x96a24c,0x45582e];
  const tiles=[[0,0,2],[1,1,2],[2,2,1],[-1,1,1],[0,-1,1]];
  for(let i=0;i<22;i++){
    const a=i*tau/22,y=.319+.031*((i*7)%12),c=tones[(i*3)%5];
    for(const [x,z,w] of m.coarse?tiles.slice(0,2):tiles)
      sheet(m,(u,v)=>follow(a+.084*(x+u*w),y+.039*(z+v),.015+.002*(i%2)),w,1,c);
  }
}

function woodland(m,shade,c,edge) {
  for(let i=0;i<24;i++){
    const a=i*tau/24;
    const x=.298+.351*((i*13)%24)/24;
    const dab=(u,v)=>{
      const y=x+.038*Math.sin(u*5+i)+.036*(2*v-1)*Math.sin(Math.PI*u)**.29;
      return follow(a+.342*u,y,.016+.001*(i%3));
    };
    sheet(m,dab,8,2,i%5===3?edge:i%3===2?tint(c,1.179):shade);
  }
}

function belt(m,c,clasp,web) {
  surface(m,web?finish.cloth:finish.leather,()=>{
    const tape=(t,v,k=0)=>follow(tau*t,.347+.094*v,.028+.007*Math.sin(v*3.14)+k);
    sheet(m,tape,37,5,(t,v)=>tint(c,.689+.372*v));
    for(const j of [0,1])piping(m,t=>tape(t,j),36,.009,tint(c,.635),5);
    for(const a of [-1.367,-.529,.529,1.367,2.36,-2.36]){
      const keeper=(u,v)=>follow(a+(u-.5)*.139,.334+.126*v,.023+.029*Math.sin(Math.PI*v)**.421);
      sheet(m,keeper,3,6,(u,v)=>tint(c,.839+.33*v));
      for(const j of [0,1])piping(m,v=>keeper(j,v),6,.005,web?brass:tint(c,1.592),5);
    }
  });
  surface(m,finish.metal,()=>{
    m.group(...follow(0,.394,.044),0,()=>{
      m.block(0,0,0,.139,.102,.037,clasp,.013);
      m.block(0,0,.021,.1,.063,.025,c,.009);
      m.rod(-.052,0,.042,.021,0,.044,.011,clasp,7);
      bead(m,.021,0,.044,.012,gleam);
    },1,.418);
  });
}

export function utility(m,id,[shade,main,edge]) {
  const [fold,lip,welt]=colours[id]||[main,edge,shade];
  const service=id==='policeman'||id==='mrt_controller';
  const army=id==='ns_regular'||id==='sniper';
  const high=id==='queue_marshal'||id==='wildlife_rescuer';
  const outdoor=army||id==='wildlife_rescuer'||id==='fisher';
  const belted=service||id==='ns_regular'||id==='wildlife_rescuer';
  const metal=service?edge:outdoor?0xebac51:silver;
  const contrast=id==='event_photographer'?fold:id==='queue_marshal'?edge:tint(main,1.239);
  if(id==='ns_regular')fatigues(m);
  else if(army)woodland(m,shade,main,0x808a3d);
  // A cutaway between the tails. The lower piping disappears underneath
  // the belt at the waist, leaving a small hem visible below.
  for(const d of sides){
    const hem=t=>follow(d*(.019+2.501*t),.259+.036*t+.071*Math.exp(-12*t)+.006*Math.sin(15*t),.026);
    piping(m,hem,23,.012,shade);
    piping(m,t=>hem(t).map((x,i)=>i===1?x+.013:x),22,.006,contrast,5);
    yoke(m,d,fold,welt,high,service?metal:0);
  }
  const open=id==='fisher'||high||id==='event_photographer';
  const jacket=(u,v)=>follow((u-.5)*.162,.288+v*(open?.309:.431),.021+.014*u);
  sheet(m,jacket,4,11,(u,v)=>tint(main,.81+.344*u));
  piping(m,t=>jacket(0,t),11,.007,welt);
  piping(m,t=>jacket(.87,t),11,.005,lip);
  if(open){
    const tee=(u,v)=>follow((2*u-1)*.389*v,.587+.143*v,.032);
    sheet(m,tee,8,4,id==='fisher'?pearl:shade);
    piping(m,t=>tee(t,.928),8,.012,lip);
  }
  for(const y of [.343,.429,.506,.584,.661]){
    if(belted&&y<.45||y>.61&&(high||id!=='policeman'&&!army))continue;
    const point=follow(0,y,.039);
    m.group(...point,0,()=>stud(m,[0,0,0],.022,metal,shade),1,.773-y);
  }
  if(belted)belt(m,army?0x232b1f:ink,metal,outdoor);
  for(const d of sides)patch(m,d,belted?.436:.409,main,fold,lip,welt,metal,outdoor,
    id==='event_photographer'?0xbcddea:0);
  pocketItem(m,id,contrast);
}

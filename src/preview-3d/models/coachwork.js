import { bead, gold, gleam, ink, pearl, sides, silver, stroke } from './figure.js';
import {sheet,piping} from '../modelling.js';
import {surface,finish,illuminated} from '../surfaces.js';

const teal=0x0e846b, dim=0x183454, glass=0x346184, sky=0x75b5c3, silverBlue=0xb7d7e3;
function plate(m,bus) {
  for(const d of sides) {
    m.group(0,.259,(bus?1.278:1.034)*d,d===1?0:Math.PI,()=>{
      m.block(0,0,0,.231,.07,.015,d===1?pearl:gold,.006);
      // The same identifying plate at both ends.
      for(let i=-2;i<=2;i++) {
        const x=i*.039;
        m.box(x-.011,0,.009,.008,.044,.009,ink);
        m.box(x,.018,.009,.026,.008,.009,ink);
        if(i!==-1)m.box(x+.01,0,.009,.008,.043,.009,ink);
        if(i!==2)m.box(x,-.018,.009,.025,.008,.009,ink);
        if(i!==1||bus)m.box(x,-.001,.009,.026,.008,.009,ink);
      }
    });
  }
}
function window(m,width,height) {
  m.block(0,0,0,width,height,.023,glass,.011);
  for(let i=-1;i<=1;i+=2){
    m.block(i*width*.459,0,.012,.023,height,.019,dim,.008);
    m.rod(width*(.276*i-.13),-.417*height,.017,width*(.276*i+.146),.41*height,.017,.014,sky,5);
    m.rod(width*(.276*i-.191),-.418*height,.017,width*(.276*i+.085),.41*height,.017,.006,sky,5);
  }
}
function tailgate(m) {
  m.group(0,.957,-.704,Math.PI,()=>{
    window(m,.956,.327);
    for(let i=-1;i<=1;i++)m.rod(-.41,.072*i,.017,.411,.072*i,.017,.004,silverBlue,4);
    m.rod(-.269,-.148,.027,.174,-.108,.027,.012,dim,6);
    m.rod(-.362,-.138,.031,.031,-.104,.031,.009,dim,5);
    m.block(0,.123,.027,.24,.036,.017,0xe83935,.008);
    for(const side of sides)m.rod(side*.465,-.176,-.02,side*.449,.169,-.031,.033,teal,7);
  },1,-.279);
  m.block(0,.681,-.912,1.051,.051,.164,0x00ad76,.025);
  m.block(0,.643,-.972,.827,.016,.035,pearl,.007);
  for(const d of sides) {
    m.block(.579*d,.611,-.435,.037,.08,.175,dim,.017);
    m.block(.627*d,.596,-.121,.021,.053,.119,silverBlue,.008);
    m.block(.615*d,.511,-.211,.017,.101,.031,teal,.008);
    m.rod(.611*d,.516,-.49,.611*d,.511,.201,.018,teal,6);
    m.rod(.423*d,.173,-.989,.423*d,.173,-1.046,.042,silver,9);
    m.rod(.423*d,.173,-1.048,.423*d,.173,-1.049,.031,ink,8);
    // C-pillars and raised back of each front seat.
    m.rod(d*.479,.774,-.666,d*.495,1.135,-.536,.056,pearl,8);
    m.block(d*.318,.785,-.264,.302,.412,.128,dim,.048);
    m.block(d*.318,.98,-.267,.213,.157,.131,0x355675,.037);
  }
  m.block(0,.47,-1.001,.49,.053,.027,teal,.013);
  m.rod(0,.5,-1.008,0,.5,-1.024,.067,silverBlue,14);
  m.rod(0,.5,-1.024,0,.5,-1.036,.047,teal,14);
  m.group(0,1.27,-.557,Math.PI,()=>{
    m.block(0,0,0,.325,.092,.028,pearl,.013);
    for(const d of sides){
      m.rod(.064*d,.004,.021,.117*d,.004,.021,.009,teal,5);
      bead(m,.113*d,.004,.023,.016,teal);
    }
    m.rod(0,.004,.019,0,.004,.034,.032,teal,9);
    m.rod(0,.005,.033,0,.005,.041,.014,pearl,8);
  });
}
function serviceBus(m) {
  m.group(0,.951,-1.241,Math.PI,()=>{
    window(m,.979,.353);
    m.block(0,0,.015,.038,.361,.023,dim,.011);
    for(const d of sides) m.rod(d*.398,-.124,.024,d*.117,-.16,.024,.011,dim,6);
    for(const x of [-.056,.026]) {
      for(const y of [.235,.272,.309])m.box(x,y,.034,.059,.01,.012,gold);
      for(const d of sides)m.box(x+d*.028,.273,.034,.011,.084,.012,gold);
    }
    for(const d of sides) for(const side of sides){
      m.rod(.112*d,.272,.034,.153*d,.272+.026*side,.034,.009,gold,5);
      m.rod(.112*d,.272,.034,.175*d,.272,.034,.009,gold,5);
    }
    m.block(0,-.332,.009,1.094,.132,.052,0x6ea533,.021);
    m.block(0,-.332,.037,.293,.042,.029,dim,.013);
    m.block(0,-.332,.048,.211,.02,.02,0xec3537,.008);
    for(let i=0;i<4;i++)m.block(0,-.404-.039*i,.011,.574,.018,.035,dim,.007);
    for(const d of sides)for(let i=0;i<3;i++) {
      const y=-.326-.076*i;
      m.rod(d*.467,y,.024,d*.467,y,.048,.036,dim,10);
      m.rod(d*.467,y,.049,d*.467,y,.059,.028,[gold,pearl,0xe22b32][i],9);
    }
  });
  for(let j=0;j<7;j++)m.box(0,1.812,-.813+.078*j,.623,.021,.024,dim);
  for(const d of sides) {
    m.block(.588*d,1.173,-.508,.046,.079,1.225,0x74ab38,.017);
    for(let i=0;i<3;i++)m.block(.607*d,.971,-.752+.386*i,.018,.018,.303,dim,.008);
  }
  m.block(-.622,.724,.416,.026,.157,.415,0x519734,.011);
}
export function fittings(m,bus) {
  plate(m,bus);
  if(bus)serviceBus(m);
  else tailgate(m);
  for(const d of sides) {
    for(const side of sides){
      const center=(bus?.798:.634)*side;
      const edge=(t,v=0)=>{
        const a=t*Math.PI,h=Math.sin(a);
        const r=.226+.082*v;
        return [d*(.646+.029*Math.sin(v*Math.PI)-.055*v*v),
          .202+h*r,center+Math.cos(a)*(r+.012)];
      };
      // Curved metal pressed over a deep rubber lip. Lower edges fold
      // back to the sill, clear of the swept volume of the steering tyre.
      const shade=bus?0x5f972e:0x086356;
      const paint=bus?0x92ce39:0x09956d;
      sheet(m,edge,16,4,(_,v)=>v===0?dim:v===.25?shade:paint,d<0);
      sheet(m,(t,v)=>{const p=edge(t);p[0]-=d*.065*v;return p;},16,1,dim,d>0);
      surface(m,finish.matte,()=>piping(m,t=>edge(t,.027),16,.011,0x162637,6));
    }
    if(!bus){
      m.curve([[.591*d,.616,.373,.012,dim],[.571*d,.848,.191,.017],
        [.541*d,1.027,-.013,.014],[.513*d,1.134,-.288,.008]],7);
      m.rod(.609*d,.471,-.326,.607*d,.308,-.293,.006,dim,5);
      m.rod(.605*d,.601,-.332,.612*d,.473,-.326,.006,dim,5);
      m.block(.61*d,.252,.003,.041,.041,.756,0x163243,.016);
      m.rod(.628*d,.27,-.339,.628*d,.27,.34,.008,silver,6);
    }
  }
}

// Head- and tail-lamps sit outside the cached body so braking and turning
// can use the steering state without duplicating a whole vehicle.
export function indicators(m,bus,braking,turn,open,signalling) {
  const z=bus?1.24:.993;
  const direction=Math.sign(turn);
  for(const d of sides) {
    const light=signalling&&(direction===d||open>.02);
    m.block(d*.539,.421,-z-.039,.05,.078,.02,light?gleam:0xe98423,.009);
    m.block(d*.527,.419,z+.023,.041,.061,.023,light?gleam:0xe6a338,.009);
    if(braking){
      m.block(.435*d,.392,-z-.044,.147,.064,.028,0xff6058,.013);
      m.block(.435*d,.394,-z-.063,.114,.032,.015,0xffc292,.007);
    }
  }
  if(braking)m.block(0,bus?.62:1.082,bus?-1.302:-.701,.204,.026,.021,0xff7e63,.009);
  if(!bus)return;
  // Door Chime folds the two panels back against the left side of the cab.
  for(const d of sides) {
    const a=.82*open;
    m.group(-.598-.097*Math.sin(a),.777,.459+d*(.214-.104*Math.cos(a)),-d*a,()=>{
      m.block(0,0,0,.029,.532,.213,dim,.014);
      m.block(-.017,.056,0,.017,.357,.169,glass,.007);
      m.rod(-.03,-.082,-.063,-.03,.187,.043,.008,sky,5);
      m.rod(-.032,-.183,d*.057,-.032,.035,d*.057,.011,gold,6);
    });
  }
}

export function deliveryTrim(m,turn) {
  m.block(0,.209,-.497,.158,.073,.11,ink,.031);
  m.block(0,.213,-.545,.111,.031,.031,0xff5145,.009);
  m.rod(0,.204,-.458,0,.248,-.29,.032,ink,6);
  stroke(m,[[0,.349,.478],[-.057,.571,.45],[-.127,.715,.427],[-.191,.748,.392],[-.223,.96,.421]],.012,ink);
  m.group(0,.878,.375,turn*.74,()=>{
  m.rod(0,.012,.009,0,.012,.114,.088,dim,12);
  surface(m,finish.metal,()=>m.rod(0,.012,.114,0,.012,.139,.073,silverBlue,12));
  surface(m,illuminated.lamp,()=>{
    m.ellipsoid(0,.012,.139,.061,.061,.019,gleam,10,5);
    m.rod(-.039,.021,.156,.039,.021,.156,.007,pearl,6);
  });
  for(const d of sides) {
    m.rod(.148*d,0,0,.289*d,0,0,.014,ink,5);
    m.rod(.256*d,0,.009,.293*d,.145,.063,.011,silver,5);
    m.ellipsoid(.321*d,.147,.067,.063,.042,.024,teal,7,4);
    surface(m,finish.glazing,()=>m.ellipsoid(.321*d,.147,.049,.055,.033,.012,sky,8,4));
    m.rod(.319*d,.134,.036,.347*d,.159,.039,.004,pearl,4);
  }
  });
  for(const d of sides){
    m.rod(.136*d,.146,-.28,.136*d,.146,.29,.011,silverBlue,5);
    m.group(0,.132,.475*d,d>0?turn:0,()=>{
      const fender=(u,v)=>{
        const a=1.81*v-1.047,x=2*u-1,r=.176-.023*x*x;
        return [.079*x,r*Math.cos(a),d*r*Math.sin(a)];
      };
      surface(m,finish.metal,()=>sheet(m,fender,4,8,(u,v)=>v>.86?ink:u===.5?0x42b395:teal,d>0));
      for(const s of sides){
        piping(m,t=>fender(s===1?1:0,t),6,.007,dim,4);
        m.rod(.058*s,0,0,.069*s,.139,-.023*d,.013,silver,5);
      }
    });
  }
}

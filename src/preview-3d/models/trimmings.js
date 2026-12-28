// Small occupation cues must work with empty hands and in the rear view.
import {piping,sheet,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {badge,bead,brass,gold,gleam,ink,leather,pearl,silver,sides,tau} from './figure.js';

function pen(m,color) {
  m.frustum(0,0,0,.018,.018,.226,color,7);
  m.frustum(0,.106,0,.021,.019,.039,pearl,7);
  m.frustum(0,.132,0,.014,.01,.02,color,7);
  m.rod(.003,.098,.019,.004,.036,.021,.005,silver,5);
}
function pencilBraid(m) {
  const silk=0x49213c,root=0x2b1530;
  // Keep the braid rooted at the nape and the bald dome intact in front.
  for(const d of sides) {
    m.curve([[.136*d,1.371,-.143,.017,root],[.158*d,1.35,-.223,.04,silk],
      [.091*d,1.306,-.28,.048,silk],[.031*d,1.267,-.32,.02,root]],9);
  }
  for(let i=0;i<4;i++){
    const y=1.271-.116*i,d=i%2?-1:1;
    m.curve([[-.083*d,y+.066,-.302,.051,root],[.055*d,y,-.384,.072,silk],
      [-.068*d,y-.086,-.363,.052,root]],10);
    m.curve([[-.061*d,y+.038,-.374,0,0xba7583],[.027*d,y+.016,-.451,.008,0x995575],
      [.021*d,y-.038,-.447,.001]],5);
  }
  m.frustum(0,.839,-.369,.081,.068,.072,0xf178b5,12);
  m.curve([[0,.821,-.375,.062,silk],[.014,.738,-.436,.054,root],[-.074,.717,-.524,0]],8);
}

function orchids(m,d,pink) {
  for(const j of [-1,1,0]){
    const x=d*(.236+.063*j),z=.218-.034*j;
    const y=1.397-.011*j-.041*j*j;
    const q=(j===0?1:.74),purple=pink?0xdc3482:0xef9b42;
    m.group(x,y,z,.59*d,()=>{
      for(let i=0;i<5;i++){
        m.group(0,0,0,0,()=>{
          m.ellipsoid(0,.056,0,.049,.066,.024,j?0xffdcb0:pink?0xff88bc:pearl,9,5);
          m.ellipsoid(0,.027,.017,.021,.047,.012,purple,7,4);
        },1,.126,tau*i/5);
      }
      bead(m,0,0,.036,.03,gold);
      bead(m,-.009,.01,.056,.013,gleam);
    },q,-.42);
  }
}

export function workHair(m,id) {
  const tailor=id==='tailor',green=id==='florist';
  if(tailor||green){
    const d=tailor?1:-1;
    m.curve([[.264*d,1.373,.153,.018,0x205127],[.345*d,1.372,.121,.041,0x5e991d],
      [.418*d,1.396,.064,0,0xb7df48]],8);
    orchids(m,d,tailor);
    if(tailor){
      m.group(.324,1.294,.082,0,()=>{
        for(let i=0;i<3;i++){
          const x=.042*i;
          m.rod(-.016,0,0,x,.105-i*.026,-.055,.007,silver,5);
          bead(m,x,.105-i*.026,-.056,.016,i?0x39ccc5:0xef4686);
        }
      });
    }
    if(green){
      m.ellipsoid(0,1.245,-.262,.218,.166,.114,leather,16,9);
      for(let j=-1;j<=1;j++){
        const x=.132*j;
        m.curve([[x*.55,1.339,-.239,.048,leather],
          [x,1.165,-.352,.083,0x8c4425],[x+.042,.933,-.385,.057,0x612825],
          [x-.032,.824,-.383,.031,0x612825],[x-.061,.861,-.402,0,0x4e211c]],9);
      }
    }
  }
  if(id==='tuition_teacher'){
    surface(m,finish.hair,()=>pencilBraid(m));
    m.group(.317,1.27,.11,0,()=>pen(m,0xdf2641),.841,0,-.541);
  }
  if(id==='staff_nurse'){
    // Elastic and plait at the base of the bun.
    m.group(0,1.449,-.071,0,()=>{
      for(let i=0;i<13;i++){
        const a=tau*i/13;
        m.ellipsoid(.113*Math.sin(a),.021*Math.sin(a*4),.11*Math.cos(a),.039,.038,.039,i%2?0x5fbea0:0xaaf6cc,9,4);
      }
    });
    for(const d of sides){
      m.curve([[d*.154,1.411,.124,.002,ink],[.187*d,1.442,.024,.036,0x291e36],
        [.096*d,1.446,-.084,.042,0x493352],[d*.024,1.421,-.149,0,ink]],8);
    }
  }
  if(id==='barber') {
    m.group(-.234,1.35,.119,-.224,()=>{
      m.block(0,0,0,.226,.032,.033,0xb52535,.009);
      for(let i=-5;i<=5;i++)m.box(i*.019,-.038,0,.011,.064,.018,0x9c152b);
    },1,0,.834);
  }
  if(id==='financial_advisor'){
    m.group(.237,1.326,.134,.234,()=>{
      m.block(0,0,0,.111,.025,.023,gold,.009);
      m.block(0,.029,0,.089,.012,.016,gleam,.005);
    },1,0,-.42);
  }
  if(id==='social_influencer') {
    for(const d of sides){
      const x=.146*d;
      m.ellipsoid(x,1.367,.187,.064,.067,.024,0xf54383,12,7);
      m.group(x,1.367,.213,.472*d,()=>badge(m,0,0,0,.057,0xffe5dd,5));
    }
  }
}

export function outdoorTrim(m,id){
  if(id==='queue_marshal'||id==='wildlife_rescuer'||id==='grab_driver'){
    const wild=id==='wildlife_rescuer',driver=id==='grab_driver';
    const c=driver?0x006548:wild?0x6b532a:0x8d4d1f;
    // Six crown sections and the folded sweat band.
    for(let i=0;i<6;i++){
      const a=tau*i/6+.524;
      const seam=(u)=>{
        const v=1.512*u,r=.381*Math.cos(v)**.56;
        return [r*Math.sin(a),1.37+.241*Math.sin(v),r*.914*Math.cos(a)];
      };
      piping(m,seam,10,.007,c,5);
    }
    bead(m,0,1.605,0,.033,driver?0xaaefcf:wild?leather:0x5fddc0);
    if(wild){
      for(const d of sides){
        const chin=t=>[d*(.369-.071*t**8+.029*Math.sin(t*3)),1.345-.56*t,.061-.184*t];
        piping(m,chin,11,.011,c);
        bead(m,...chin(.828),.021,gold);
      }
      const braid=t=>[.432*Math.sin(t*tau),1.342+.039*Math.cos(t*tau),.445*Math.cos(t*tau)];
      sheet(m,(u,v)=>{
        const [x,y,z]=braid(u);
        return [x*(1-.237*v),y+.013*v,z*(1-.223*v)];
      },32,3,0xe3be71);
      piping(m,braid,32,.015,0x65432a);
    }else if(!driver){
      const seam=t=>[.324*Math.sin(t*tau),1.459,.301*Math.cos(t*tau)];
      piping(m,seam,34,.026,0x46c6b8);
      piping(m,t=>seam(t).map((x,k)=>k===1?x+.014:x),34,.008,pearl);
    }
  }
  if(id==='fisher'||id==='karung_guni'||id==='durian_seller'){
    const fish=id==='fisher',fruit=id==='durian_seller';
    const c=fruit?0x5a861b:fish?0x9f5b1a:0x15645e;
    const band=(u,v)=>{
      const a=tau*u,r=(fish?.322:.367)+.023*Math.sin(a*4)-.038*v;
      return [r*Math.sin(a),1.409+.039*v+.016*Math.sin(a*2),r*Math.cos(a)*.94];
    };
    sheet(m,band,38,4,(u,v)=>tint(c,.856+.208*v));
    piping(m,t=>band(t,.16),38,.008,fruit?0xd2e744:fish?0xe4a05c:pearl);
    if(fish){
      for(const d of sides)piping(m,t=>[d*(.413-.072*t),1.352-.541*t,.054-.132*t],7,.011,leather);
      m.rod(.441,1.316,.168,.472,1.173,.196,.009,brass,7);
      m.ellipsoid(.471,1.158,.195,.039,.061,.036,pearl,8,5);
      m.frustum(.471,1.171,.195,.041,.033,.049,0xe23624,9);
    }
    if(fruit)for(let j=-1;j<=1;j++){
      m.curve([[-.203,1.382,.248,.016,0x275720],
        [-.27-.046*j,1.492-.012*j,.241,.047,j?0x6b9b20:0x9cd338],
        [-.304-j*.093,1.596-.036*j*j,.168,0,0xbce04e]],6);
    }
    if(!fish&&!fruit){
      for(const j of [-1,0,1])m.curve([[-.234,1.421,-.208,.026,c],[-.349,1.328,-.284,.032,c],
        [-.314+.032*j,1.151+.068*j,-.309,.025,0xf6a533],[-.431,1.076+.057*j,-.31,0,c]],6);
    }
  }
}

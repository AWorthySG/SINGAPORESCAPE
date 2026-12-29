// Small occupation cues must work with empty hands and in the rear view.
import {lock} from './tresses.js';
import {blossom} from './garland.js';
import {piping,sheet,tint} from '../modelling.js';
import {finish,surface} from '../surfaces.js';
import {badge,bead,brass,gold,gleam,ink,leather,pearl,silver,sides,tau} from './figure.js';

// One sharpened pencil is held against the temple by a plait. Keep
// the eraser proud of the scalp, with the point ending behind the rim.
function pencil(m){
  m.group(.287,1.311,.127,.214,()=>{
    surface(m,finish.wood,()=>{
      m.frustum(0,.003,0,.032,.033,.266,0xffb21e,6);
      m.frustum(0,-.153,0,.009,.033,.057,0xffdc91,6);
      m.frustum(0,-.187,0,.001,.009,.021,ink,6);
      m.rod(-.011,-.127,.028,-.011,.12,.029,.0055,gleam,5);
      if(!m.coarse)for(let j=0;j<4;j++)m.rod(.002,.011+j*.017,.032,.016,.011+j*.017,.027,.003,0x863840,4);
    });
    surface(m,finish.metal,()=>{
      m.frustum(0,.139,0,.035,.036,.044,silver,12);
      for(const y of [.121,.132,.151])m.frustum(0,y,0,.036,.037,.005,0x516785,12);
    });
    m.lathe([[.155,.033,.033,0xbb2451],[.186,.032,.032,0xf4547c],[.201,.027,.027,0xff6c8a],[.204,0,0]],12,true);
  },1,-.26,.433);
}

function pencilBraid(m) {
  const silk=0x512942,root=0x2a172a;
  for(let j=-2;j<=2;j++){
    const x=j*.064;
    lock(m,[[.37*x,1.446,-.022,.017],[.873*x,1.441,-.096,.062],
      [x,1.389,-.171,.066],[.859*x,1.304,-.263,.063],
      [.37*x,1.23,-.33,.036],[.16*x,1.208,-.336,.003]],
      tint(silk,1+.071*Math.cos(2.21*j)),[x,.412,-1],.747);
  }
  for(const d of sides){
    for(let i=0;i<3;i++) {
      const w=.063*i;
      lock(m,[[d*.037,1.448-w,-.039,.013],[d*.121,1.444-w,-.106-w,.068],
        [d*.199,1.345-w,-.171-.361*w,.069],[d*.152,1.289-w*.618,-.242-.434*w,.061],
        [d*.084,1.273-w*.62,-.288-.329*w,.053],[d*.018,1.203,-.322,.002]],
        tint(silk,.975+.094*i),[d*.69,.351,-1]);
    }
  }
  lock(m,[[.08,1.38,-.081,.021],[.187,1.38,-.098,.057],[.29,1.302,-.018,.044],
    [.322,1.229,.096,.033],[.304,1.22,.169,.021],[.258,1.249,.187,.002]],silk,[1,.164,.366]);
  for(let i=0;i<3;i++){
    const path=[];
    for(let j=0;j<=16;j++){
      const t=j/16,a=i*tau/3+t*10.137;
      const x=Math.sin(a)*(.077-.036*t);
      path.push([x,1.253-.435*t,-.356-.034*t-.032*Math.sin(a*2),.052-.021*t]);
    }
    lock(m,path,i===1?0x7d4559:tint(silk,.926+.08*i),[0,0,-1],.86);
  }
  m.frustum(0,.831,-.391,.076,.074,.066,0xec5997,12);
  m.frustum(0,.848,-.391,.078,.078,.014,0xffabca,12);
  for(const d of sides)lock(m,[[0,.824,-.38,.036],[d*.018,.773,-.404,.048],
    [d*.047,.727,-.441,.042],[d*.08,.713,-.48,.021],
    [d*.107,.735,-.49,.001]],d===-1?silk:root,[d*.46,0,-1]);
}

function orchids(m,d,pink) {
  for(const j of [-1,1,0]){
    const x=d*(.212+.078*j),z=.167-.042*j;
    const y=1.369-.029*j-.021*j*j;
    const q=j===0?.119:.076,purple=pink?0xdc3482:0xef9b42;
    const petal=j?0xffdcb0:pink?0xff88bc:pearl;
    m.group(x,y,z,(.76+.22*j)*d,()=>{
      m.ellipsoid(0,0,-.039,q*.493,.041,.071,0x507a36,11,6);
      m.group(0,0,0,0,()=>blossom(m,petal,purple),q);
      bead(m,-.007,.009,.055,.017,gleam);
    },1,-.743);
  }
}

export function workHair(m,id) {
  const tailor=id==='tailor',green=id==='florist';
  if(tailor||green){
    const d=tailor?1:-1;
    for(const j of sides){
      const leaf=(t,v)=>{
        const w=.067*Math.sin(t*Math.PI)*(v-.5);
        return [d*(.237+.155*t),1.308+.091*j*t+w,.131-.081*t-.016*w+.026*Math.sin(t*3.142)-Math.abs(w)*.736];
      };
      sheet(m,leaf,9,4,(t,v)=>v<.51?0x347036:0x5e991d,d<0);
      piping(m,t=>leaf(t,.5),9,t=>.004*(1-t),0xcbe953,4);
    }
    orchids(m,d,tailor);
    if(tailor){
      m.group(.299,1.296,.101,0,()=>{
        for(let i=0;i<3;i++){
          const x=.042*i;
          m.rod(-.016,0,0,x,.105-i*.026,-.055,.007,silver,5);
          bead(m,x,.105-i*.026,-.056,.016,i?0x39ccc5:0xef4686);
        }
      });
    }
    if(green)surface(m,finish.hair,()=>{
      for(let j=-3;j<=3;j++){
        const x=.066*j,z=x*x;
        lock(m,[[x*.541,1.431,-.021,.008],[x*.791,1.394-.97*z,-.151,.059],
          [x,1.323-.649*z,-.251+z,.067],[x,1.24,-.325+1.721*z,.072],
          [x*.719,1.164,-.348+z,.066],[x*.306,1.117,-.351,.036],
          [x*.193,1.084,-.341,.001]],tint(leather,1+.133*Math.cos(j*3)),[x,.377,-1],.679);
      }
      for(let k=-2;k<=2;k++){
        const x=.039*k;
        lock(m,[[x*.156,1.12,-.347,.032],[x*.79,1.085,-.39,.044],
          [x*1.628-.021,.981,-.433,.059],[x*1.334+.012,.869,-.437,.049],
          [x*.925+.069,.812-.019*k,-.484,.027],[x*.664+.137,.844-.03*k,-.488,.009],
          [x*.446+.154,.875-.03*k,-.471,.001]],tint(leather,1.131+.099*k),[x,.049,-1]);
      }
      m.frustum(0,1.113,-.37,.094,.101,.047,0x559f47,11);
      m.group(0,1.124,-.45,Math.PI,()=>blossom(m,pearl),.089);
    });
  }
  if(id==='tuition_teacher'){
    surface(m,finish.hair,()=>pencilBraid(m));
    pencil(m);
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
      const x=.143*d;
      m.ellipsoid(x,1.35,.157,.064,.067,.024,0xf54383,12,7);
      m.group(x,1.35,.182,.472*d,()=>badge(m,0,0,0,.057,0xffe5dd,5));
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

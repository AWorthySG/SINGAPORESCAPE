// Indoor trades use the same upper head as the safety hats. Hair is
// continuous down to the nape, with individual locks over the parting.
import { piping, sheet, tint } from '../../modelling.js';
import { finish, surface } from '../../surfaces.js';
import { bead, gold, gleam, ink, pearl, silver, sides, tau } from '../figure.js';
import {hairline} from './hairline.js';
import { lock } from '../tresses.js';

const colours={
  clerk:[0x151f31,0x293654,0x41506b],
  agent:[0x311b24,0x6c3226,0xa95134],
  manager:[0x181a2b,0x33324a,0x626579],
  pins:[0x321d21,0x6f3626,0xa76144],
  bow:[0x502336,0xac462f,0xd97045],
  daisy:[0x3b212b,0x743e2e,0x99553b],
  pencil:[0x29172c,0x552941,0x784259],
};

// The swept fringe follows the pivot of the face. The short temple locks
// sit behind the cheeks and clear a pair of spectacles on either side.
function crop(m,style){
  const [root,body,light]=colours[style];
  const side=style==='agent'||style==='bow'||style==='pencil'?-1:1;
  const short=style==='clerk',grey=style==='manager';
  const height=short?0:style==='agent'?.056:.028;
  const point=(u,v,off=0)=>{
    const a=u*tau,k=Math.sin(a),c=Math.cos(a);
    const hairline=.808+.196*c+.082*Math.sin(2*a)*side-.088*k*k;
    const start=hairline-.406*Math.max(0,-c);
    const f=start+(Math.PI*.5-start)*v;
    const ridge=Math.sin((a+.413*v)*14)*.006;
    const r=(.407+off+ridge)*Math.cos(f);
    return [k*r-.044*v*side,.969+(.549+height)*Math.sin(f),c*r*.976-.009];
  };
  const n=m.coarse?24:42;
  sheet(m,point,n,9,(u,v)=>tint(body,.779+.236*v+.079*Math.sin(14*(tau*u+.413*v))));
  sheet(m,(u,v)=>point(u,0,-.079*v),n,2,root,true);
  for(let i=0;i<(m.coarse?7:14);i++){
    const angle=i/(m.coarse?7:14);
    piping(m,t=>point(angle-.053*t,.006+.905*t,.003),10,t=>.0056*(1-t*.767),
      i%3?root:light,4);
  }
  for(const d of sides){
    for(let j=0;j<3;j++){
      const z=.065-.064*j;
      const col=grey?tint(0x8b8b99,.908+j*.084):j===0?body:root;
      lock(m,[[.129*d,1.427,z-.006,.018],[.232*d,1.376,z,.066],
        [.306*d,1.291,z,.057],[.346*d,1.201,z+.025,.041],
        [.353*d,1.143+.018*j,z+.059,.012],[.347*d,1.106+.032*j,z+.057,.002]],col,[d,.3,.178]);
    }
  }
  const w=style==='pins'||style==='daisy'?.71:1;
  for(let i=0;i<(short?3:4);i++){
    const z=.269-.052*i,h=height+.009*i;
    const row=[[.218,1.319,.666,.006],[.183,1.404+h,.777,.045],
      [.089,1.452+h,1,.059],[-.056,1.437+h,1.039,.064],
      [-.172,1.396+h*.511,.956,.057],[-.27,1.341,.794,.048],
      [-.314,1.26,.505,.022],[-.308,1.201,.542,.001]];
    lock(m,row.map(([x,y,q,r])=>[x*side,y,z*q,w*r]),i===1?light:i===3?root:body,
      [-.173*side,.594,.811],.727);
  }
}

function specs(m,frame,half) {
  for(const d of sides)m.group(.154*d,1.068,.348,.382*d,()=>{
    const s=x=>Math.sign(x)*Math.abs(x)**.524;
    const lens=t=>[.125*s(Math.sin(t)),.077*s(Math.cos(t)),.01];
    const rim=(a,b,c,size)=>piping(m,t=>lens(a+b*t),m.coarse?10:18,size,c,6);
    rim(-Math.PI/2,Math.PI,frame,half?.011:.015);
    rim(Math.PI/2,Math.PI,half?silver:frame,half?.005:.011);
    m.curve([[d*.121,0,.012,.014,frame],[d*.189,.015,-.054,.012],
      [d*.28,.016,-.166,.009],[d*.325,-.007,-.251,.007]],6);
    bead(m,d*.119,.024,.019,.011,gold);
    if(!m.coarse)m.rod(-.083,.038,.02,-.046,.059,.02,.004,pearl,4);
  });
  m.rod(-.045,1.092,.394,.045,1.092,.394,.01,frame,6);
}

function earpiece(m,side,colour,mic){
  const d=side;
  m.group(.371*d,1.078,.048,d*1.42,()=>{
    m.ellipsoid(0,.009,0,.071,.126,.041,ink,12,6);
    m.block(0,0,.036,.089,.163,.048,colour,.022);
    m.block(0,-.031,.066,.055,.028,.013,ink,.006);
    m.block(0,.036,.066,.04,.013,.012,0x8dfff9,.005);
    m.curve([[-.031,.041,0,.013,ink],[0,.137,-.01,.015],[.051,.14,-.026,.011],[.076,.075,-.041,.008]],6);
  });
  if(!mic)return;
  m.curve([[.405*d,1.041,.071,.013,ink],[.414*d,.938,.163,.011],
    [.342*d,.899,.275,.012],[.227*d,.873,.361,.011],[.154*d,.876,.389,.011]],7);
  m.ellipsoid(.137*d,.876,.397,.049,.032,.032,ink,12,6);
}

function bows(m){
  // Satin loops pinch into the knot with a hollow space on each side.
  m.group(-.192,1.497,.174,-.43,()=>{
    for(const d of sides){
      const ribbon=(u,v)=>{
        const a=tau*u;
        return [d*(.085-.079*Math.cos(a)),.084*Math.sin(a)+.051*v-.021*Math.cos(2*a),
          (v-.5)*(.067+.092*Math.sin(u*Math.PI))];
      };
      sheet(m,ribbon,19,5,(u,v)=>tint(0xde285e,.895+.33*v),d>0);
      piping(m,t=>ribbon(t,1),18,.008,0xff91bd);
    }
    m.ellipsoid(0,.021,.009,.048,.047,.048,0xff447d,11,6);
    bead(m,0,.027,.048,.022,pearl);
  },1.29,-.419,.321);
}

function chignon(m){
  // A pink pincushion sits in the tailor's bun. The enamel pin heads
  // use distinct colours so the tool still reads at gameplay scale.
  m.group(.08,1.525,-.07,.37,()=>{
    m.ellipsoid(0,.039,0,.139,.123,.147,0x54262a,17,8);
    for(let i=0;i<8;i++){
      const a=tau*i/8;
      piping(m,t=>{
        const f=t*Math.PI;
        return [.127*Math.sin(f)*Math.sin(a),.035+.119*Math.cos(f),.146*Math.sin(f)*Math.cos(a)];
      },10,.013,i%2?0x813423:0x6c2f2a);
    }
    m.ellipsoid(0,.119,0,.151,.089,.148,0xe34879,16,8);
    m.frustum(0,.083,0,.143,.156,.026,0xffbd6e,16);
    if(!m.coarse)for(let i=0;i<7;i++) {
      const a=i*tau/7;
      piping(m,t=>[.152*Math.sin(a)*Math.cos(1.54*t),.108+.099*Math.sin(1.54*t),
        .147*Math.cos(a)*Math.cos(1.54*t)],7,.005,0xa81649,4);
    }
    for(const j of [-1,0,1]){
      const p=[.16*j,.275+.034*(1-Math.abs(j)),.069];
      m.rod(0,.101,0,...p,.007,silver,6);
      bead(m,...p,.036,[0x67ebcb,gleam,0xff6686][j+1]);
    }
  });
}

export function workStyle(m,hat){
  if(Object.hasOwn(colours,hat))surface(m,finish.hair,()=>crop(m,hat));
  hairline(m,hat);
  switch(hat){
    case 'pins':chignon(m);break;
    case 'bow':bows(m);break;
    case 'clerk':specs(m,ink,false);break;
    case 'manager':specs(m,0x191831,false);break;
    case 'agent':earpiece(m,1,silver,false);break;
    case 'marshal':earpiece(m,1,0x334655,true);break;
    case 'emcee':earpiece(m,-1,gold,true);break;
    case 'comb':specs(m,0xaf7828,true);break;
  }
}

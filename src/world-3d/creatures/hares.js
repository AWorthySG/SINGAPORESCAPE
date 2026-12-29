import {grasp} from '../forms/moonHares.js';
import {pinna} from '../../preview-3d/models/pelage.js';
import {shade,rose} from './shapes.js';

export function hareEar(m,p,d,c,reach,fan){
  const {key,t,step,hit}=p;
  const mochi=key==='dawn_mochi_hare',radish=key==='radish_hare';
  const backward=key==='coastal_cottontail'||key==='fernfoot_hare';
  const snow=key==='cloud_dome_bunny',star=key==='comet_hare';
  const twitch=.074*Math.sin(t*4.212+d)+.107*step-.117*hit;
  if(radish||mochi){
    // Broad lop ears roll out over the cheek then hang below the chin.
    m.group(d*.118,.119,-.041,.446*d,()=>{
      const inner=mochi?0xf685a6:0xec9386;
      const sleeve=(a,b,k)=>[
        [-.304*b,0,0,k,.045,0,.156*d],
        [-.296*b,.033*a,.021*a,k,.05,0,.167*d],
        [-.261*b,.063*a,.036*a,k,.044,0,.173*d],
        [-.198*b,.074*a,.042*a,k,.022,0,.177*d],
        [-.114*b,.066*a,.039*a,k,.014,0,.164*d],
        [-.029*b,.071*a,.033*a,k,.008,0,.125*d],
        [.025*b,.076*a,.036*a,k,0,0,.086*d],
        [.053*b,.051*a,.024*a,k,0,0,.059*d],
        [.068*b,0,0,k,0,0,.038*d]
      ];
      m.lathe(sleeve(1,1,c),12,true,true);
      const panel=sleeve(.724,.939,inner);
      for(const row of panel)row[4]+=.019;
      m.lathe(panel,9,true,true);
    },reach*(mochi?1.184:1.13),.367+twitch,d*(mochi?.907+twitch:.241-twitch));
    return;
  }
  const {habitat,stage}=p.form||{};
  const jade=key==='jade_hare';
  const pitch=backward?.837:snow?d>0?.417:.934:star?.137:jade&&habitat?(stage?.818:.216):.385;
  const roll=backward?.391:star?.109:snow?.346:jade&&stage==='ancient'?.721:jade&&!stage&&habitat?.676:.243;
  const h=(backward?.193:star?.241:snow?.216:jade&&stage==='elder'?.231:.194)*(.578+.422*reach);
  const rx=roll*fan+(stage==='elder'&&d>0?.612:jade&&habitat&&d<0?(stage?.371:.676):0)+twitch*.688;
  m.group(.079*d,.108,-.063,.271*d,()=>{
    m.group(0,.8*h,0,0,()=>{
      pinna(m,d,backward?.088:star?.067:snow?.079:.073,h,
        c,star?0x7ab8e6:rose,star?.61:snow?.193:.297);
    });
  },1,-pitch+twitch-.179*hit,-rx*d);
}

export function harePose(p,d,arm,ankle,h){
  const {key,hit,step,walk}=p;
  const idle=1-.82*(walk||0)-.119*hit;
  if(key==='radish_hare'){
    arm[0]=d*.099;arm[1]=h-.059+.026*d;arm[2]=.353+.036*d;
  }else if(key==='comet_hare'||key==='coastal_cottontail'||key==='fernfoot_hare'){
    const dash=key==='comet_hare';
    const run=key==='fernfoot_hare';
    ankle[2]-=(run?.291:dash?.207:.246)*idle+.066*d;
    arm[0]=.119*d;arm[1]-=(dash?.181:.147)*idle+.038*d;
    arm[2]+=(run?.219:dash?.142:.206)*idle+.051*d;
  }else if(key==='cloud_dome_bunny'){
    arm[0]=.139*d;arm[1]=h-.153+.091*d*step+.071*hit;
    arm[2]=.191+.083*d+.146*hit;
  }else if(key==='dawn_mochi_hare'||key==='jade_hare'){
    grasp(p,h,d,arm);
    if(key==='dawn_mochi_hare')ankle[2]+=.045*idle;
  }
}
export function forepaw(m,p,d,arm,h,c,rear){
  const [x,y,z]=arm;
  const high=p.key==='dawn_mochi_hare',lift=.042*p.step*d;
  const elbow=[.196*d,h-.062+lift,.122+.087*p.hit];
  const wrist=[x*.92+d*.033,y+.022,z-.049];
  m.curve([[.118*d,h+.08,.008,.078,c],[.161*d,h+.067,.063,.066,c],
    [.19*d,h-.034,.091,.054,c],[...elbow,.051,shade(c,.879)],
    [elbow[0]*.6+wrist[0]*.4,elbow[1]*.56+wrist[1]*.44,elbow[2]*.625+wrist[2]*.375,.048,c],
    [...wrist,.039,shade(c,1.069)],[x,y,z,.035,rear]],m.coarse?6:9);
  m.group(x,y,z,high?-.422*d:-.097*d,()=>{
    m.lathe([[-.073,0,0,rear,-.04],[-.051,.037,.033,rear,-.033],[-.008,.049,.044,c],
      [.021,.045,.044,c],[.058,.041,.039,c],[.083,0,0,rear]],10,true,true);
    if(!m.coarse)for(let j=-1;j<=1;j++)
      m.ellipsoid(.026*j,.064-Math.abs(j)*.007,.009,.017,.026,.028,c,7,4);
  },1,high?1.051:1.783+.221*d,-.091*d);
}

export function joyfulEye(m,c){
  const ink=shade(c,.269);
  m.curve([[-.042,-.008,-.006,.002,ink],[-.026,.016,.003,.009,ink],
    [0,.023,.008,.01,ink],[.028,.016,.002,.01,ink],[.044,-.004,-.007,.001,ink]],7);
  m.ellipsoid(0,-.019,.003,.034,.013,.006,0xff7893,8,4);
}

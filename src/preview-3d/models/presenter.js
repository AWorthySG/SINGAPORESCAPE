import {ease} from './joints.js';
import {pearl} from './figure.js';
import {toolSpace} from './toolSpace.js';
import {socket} from './contact.js';

const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
const stay=(t,a,b,c,d)=>ease(t,a,b)-ease(t,c,d);
const touch=(hand,target,k)=>{
  for(let i=0;i<3;i++)hand[i]+=(target[i]-hand[i])*k;
};
function calls(t){
  return pulse(t,.106,.212,.34)+pulse(t,.341,.456,.582)+pulse(t,.584,.732,.872);
}
const keypad=[[-.024,.048],[.023,.089],[-.071,.13]];
export function present(p,motion,pose){
  const {id,t}=p;
  if(p.recovery||!t)return;
  if(id==='social_influencer'){
    const pan=motion==='pan',self=motion==='selfie',cheer=motion==='cheer';
    const turn=pulse(t,.069,.324,.526)-pulse(t,.531,.69,.949);
    pose[3]+=(pan?-.673:self?.371:cheer?-.317:-.19)*turn;
    pose[5]+=(pan?.327:cheer?(p.hit%2?.433:-.433):.155)*turn;
    pose[0]-=.057*pulse(t,.229,.523,.751);
    if(self){
      pose[2]+=.186*stay(t,.169,.316,.588,.801);
      pose[3]+=2.734*stay(t,.105,.398,.674,.897);
    }
  }
  if(id==='middle_manager'){
    const turn=ease(t,.158,.774)*2*Math.PI;
    const line=pulse(t,.15,.339,.526)-pulse(t,.53,.693,.842);
    if(motion==='circle'){
      const point=stay(t,.035,.207,.79,.94);
      pose[0]+=.153*Math.sin(turn)*point;
      pose[1]+=.118*Math.cos(turn)*point;
      pose[3]+=.388*Math.sin(turn)*point;
      pose[4]-=.211*Math.cos(turn)*point;
    }else if(motion==='scatter'||motion==='flick')pose[3]-=.298*line;
  }
  if(id==='wedding_emcee'){
    const call=motion==='cheer';
    const invite=motion==='echo'||motion==='announce';
    if(call){
      const lift=stay(t,.021,.183,.727,.91);
      pose[0]+=(-.128-pose[0])*lift;
      pose[1]+=(.777-pose[1])*lift+.037*calls(t);
      pose[2]+=(.569-pose[2])*lift;
      pose[4]+=(-.467-pose[4])*lift;
    }
    if(invite){
      const extend=pulse(t,.437,.669,.879);
      pose[1]-=.084*extend;
      pose[2]+=.241*extend;
      pose[4]+=1.681*extend;
    }
  }
  if(id==='karaoke_host'&&(motion==='beat'||motion==='sing')){
    const beat=calls(t);
    pose[4]+=.329*beat;
    pose[1]+=.11*beat;
    pose[0]-=.047*beat;
  }
  if(id==='civil_servant'||id==='staff_nurse'){
    // The case hangs from the handle and rocks once as the arm stops.
    const back=pulse(t,.119,.301,.502),swing=pulse(t,.471,.636,.809);
    const settle=pulse(t,.664,.793,.932);
    pose[4]+=.316*back-.372*swing+.147*settle;
    pose[5]+=.171*back-.146*swing;
  }
  if(id==='property_agent'&&motion==='wave'){
    pose[3]+=.197*(pulse(t,.143,.344,.489)-pulse(t,.519,.687,.874));
  }
}
export function register(p,motion,point,hand,recovery,amount,swivel){
  const {id,t}=p;
  if(id==='financial_advisor'&&(motion==='count'||motion==='press'||recovery)){
    const engage=recovery?amount:stay(t,.021,.323,.741,.941);
    const time=ease(t,.253,.723);
    const repeat=motion==='count'?3:2;
    const f=time*repeat;
    const index=Math.min(repeat-1,Math.floor(f)),next=Math.min(repeat-1,index+1);
    const slide=ease(f-index,.595,.96),hit=Math.sin((f-index)*Math.PI)**2;
    const [x,y]=keypad[index],[u,v]=keypad[next];
    const tap=point(x+(u-x)*slide,y+(v-y)*slide,.169-.044*hit);
    touch(hand,tap,engage);
    return;
  }
  if(id==='startup_founder'&&swivel){
    const tap=ease(swivel,.646*Math.PI,.944*Math.PI);
    // The keyboard is centred on its turntable, not on the near edge.
    const key=toolSpace([0,0,.103],swivel,0)(-.098+.074*Math.sin(t*17),
      .128+.032*Math.sin(t*39),-.024+.049*Math.cos(t*17));
    touch(hand,point(...key),tap);
  }
}
export function presentHand(p,motion,hand){
  const {t,id,ready:r,release:k}=p;
  const lift=pulse(t,.129,.426,.72),turn=pulse(t,.359,.562,.812),back=pulse(t,.549,.752,.939);
  if(id==='civil_servant'){
    const show=motion==='decree'||motion==='post';
    const press=motion==='stamp'?pulse(t,.409,.547,.67):0;
    hand[0]=.442-.149*lift+(show?.106:-.074)*turn;
    hand[1]=.472+.142*lift+(show?.448:.221)*turn-.07*press;
    hand[2]=.257+.141*lift+.286*turn+.047*back;
    return [-.222+.305*lift,.174-.631*lift+.142*turn,.226*lift-.16*back];
  }
  if(id==='wedding_emcee'){
    if(motion==='toast'||motion==='cheer'){
      const toast=motion==='toast'?lift:calls(t);
      const up=stay(t,.041,.226,.743,.937);
      hand[0]=.491-.079*up+.056*toast;
      hand[1]=.542+.329*up+.358*toast;
      hand[2]=.274+.122*up+.123*toast;
    }else{
      hand[0]+=.132*turn-.129*r;
      hand[1]+=.137*(lift-back);
      hand[2]+=.072*back;
    }
  }
  if(id==='karaoke_host'){
    const mute=motion==='mute',sing=motion==='sing';
    const up=stay(t,.027,.229,.657,.913);
    hand[0]=.447-(mute?.126:.36)*up+.035*back;
    hand[1]=.574+(mute?.044:.24)*up+(sing?.053*calls(t):.02*turn);
    hand[2]=.278+.233*up+.062*back;
    return [-.222+.219*turn,.196-.591*up,.248*up-.056*turn];
  }
  if(id==='property_agent'){
    const call=motion==='call';
    hand[0]=.494-(call?.112:.058)*k+.094*turn;
    hand[1]=.541+(call?.377:.116)*k+.133*lift;
    hand[2]=.283+(call?-.17:.137)*k+.172*r;
    return [call?-.222+1.349*k:-.222-.216*turn,.196-.367*k,.131*lift-.223*turn];
  }
  if(id==='social_influencer'){
    const snap=motion==='selfie'||motion==='pose';
    const up=snap?lift:turn;
    const link=p.flow?.bridge||0;
    hand[0]=.48-.191*up+.064*r;
    hand[1]=.551+(snap?.39:.237)*up+.107*lift+.193*link;
    hand[2]=.26+.196*lift+.232*up+.218*link;
    return [-.222+.291*lift,.196-.271*up,.076*turn+.129*back];
  }
  return null;
}

// The same transformed point is used for the visible microphone and
// the start of the sound ring, including the outward call-and-response.
export function mic(m,p,hand,angles){
  const centre=toolSpace(hand,...angles)(0,.192,0);
  socket(m,p.id,...centre);
}
export function ticket(p,point,hand){
  const stroke=p.t;
  const ready=stay(stroke,.062,.302,.72,.912);
  const write=ease(stroke,.291,.691);
  const f=write*3,idx=Math.min(2,Math.floor(f));
  const pressure=Math.sin(Math.PI*(f-idx))**2;
  const row=.119+(idx-1)*.094;
  const next=.119+(Math.min(2,idx+1)-1)*.094;
  const y=row+(next-row)*ease(f-idx,.585,1);
  const x=.024+.043*Math.sin(write*Math.PI*2);
  const mark=point(x,y,.056+.051*(1-pressure));
  const grip=point(x+.167,y+.061,.223+.051*(1-pressure));
  touch(hand,grip,ready);
  const axis=mark.map((v,i)=>(v-hand[i])*ready+(1-ready)*[-.03,.235,-.063][i]);
  const [a,b,c]=axis;
  return [0,Math.atan2(c,b),Math.atan2(-a,Math.hypot(b,c))];
}

export function stitch(p,motion,hand){
  const {t}=p;
  const pull=motion==='pull'||motion==='rip';
  const guide=stay(t,.042,.24,.744,.931);
  const pass=pulse(t,.317,.521,.836);
  const a=2*Math.PI*ease(t,.136,.774)*(motion==='sew'?2:1);
  const loop=pull?0:guide;
  hand[0]=.487-.317*guide+(pull?.538:.067*Math.sin(a))*pass;
  hand[1]=.539+.166*guide+.071*Math.sin(a)*loop;
  hand[2]=.31+.208*guide+(pull?-.058:.079*Math.cos(a))*pass;
  return [-.222+.272*guide,.196-.15*guide+.199*Math.cos(a)*loop,
    .623*guide+.216*Math.sin(a)*loop];
}
export function thread(m,p,point,hand,angles){
  const eye=point(.259,.439,.082);
  const end=toolSpace(hand,...angles)(0,.356,0);
  const distance=Math.hypot(eye[0]-end[0],eye[1]-end[1],eye[2]-end[2]);
  // At ease the slack strand hangs under the face. Pull it taut only
  // through a stroke, keeping the two needle sockets fixed throughout.
  const sag=.194-.176*ease(distance,.357,.968)+.221*(1-Math.sin(Math.PI*(p.t||0)));
  const strand=[];
  for(let i=0;i<=10;i++){
    const u=i*.1,bow=4*sag*u*(1-u);
    strand.push([eye[0]+u*(end[0]-eye[0]),eye[1]+u*(end[1]-eye[1])-bow,
      eye[2]+u*(end[2]-eye[2])+.67*bow,.0065,0xdd5989]);
  }
  m.sweep(strand,5);
  m.rod(...end,end[0],end[1]+.014,end[2],.009,pearl,5);
  socket(m,p.id,...end);
}

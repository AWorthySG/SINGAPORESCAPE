import { steel,silver,ink,gold,gleam,red,teal,mint,blue,brass,pearl,bead,loop,
  sides,tau,fountain,star,pos,ripple,ease,stroke } from './shapes.js';
const orange=0xff8c2e,newsprint=0xe6c6a2,iron=0x404962;
function cog(m,c){
  m.rod(0,0,-.034,0,0,.034,.189,c,12);
  for(let i=0;i<9;i++)m.group(0,0,0,0,()=>m.box(0,.188,0,.081,.098,.071,c),1,0,i*tau/9);
  m.rod(0,0,-.047,0,0,.047,.115,ink,12);
  m.rod(0,0,-.067,0,0,.067,.083,silver,6);
  m.rod(0,0,-.071,0,0,.071,.04,steel,6);
}
function bolt(m,c){
  m.frustum(0,.089,0,.103,.103,.069,c,6);
  m.frustum(0,-.043,0,.054,.054,.211,silver,8);
  for(let j=0;j<3;j++)m.frustum(0,-.117+.058*j,0,.061,.062,.023,steel,7);
}
function cone(m){
  m.block(0,.043,0,.341,.071,.351,ink,.025);
  m.frustum(0,.289,0,.141,.036,.441,orange,9);
  for(let i=0;i<2;i++)m.frustum(0,.187+i*.17,0,.128-.041*i,.102-.041*i,.082,pearl,9);
}
function box(m,t){
  m.block(0,.1,0,.534,.211,.324,iron,.024);
  m.box(0,.111,0,.542,.101,.338,red);
  for(let i=-1;i<=1;i++)m.group(.141*i,.159,.027,0,()=>bolt(m,i?gold:silver),.732,.371,i*.336);
  m.group(0,.206,-.157,0,()=>{
    m.block(0,.047,.15,.538,.112,.311,red,.027);
    m.box(0,.035,.307,.109,.101,.026,gold);
    stroke(m,[[-.091,.089,.131],[-.091,.176,.131],[.091,.176,.131],[.091,.089,.131]],.021,ink);
  },1,-1.486*ease(t,.097,.491));
}
export function estate_technician(m,o){
  const {hit,t,v,slot}=o;
  if(slot==='C'){
    for(const d of sides)m.group(d*.612,.024,.635,d*.097,()=>cone(m),v);
    const points=[[-.596,.381,.643],[0,.304,.684],[.599,.381,.643]];
    m.group(0,0,0,0,()=>stroke(m,points,.041,gold),v);
  }else if(slot==='T'){
    m.group(-.701,.046,.267,-.617,()=>box(m,t),1.186*v);
    m.group(-.641,.423+.426*v,.267,-.761,()=>cog(m,mint),v*.754,-.238,t*3.03);
  }else if(slot==='X'){
    if(hit)fountain(m,o,6,i=>bolt(m,i%2?silver:gold),1.18,.946);
    else m.group(-.674,.546+.491*t,.174,-.739,()=>bolt(m,gold),1.67*v,-.487,t*7.182);
  }else{
    const overtime=slot==='B';
    if(!hit){
      for(let i=0;i<(overtime?2:1);i++){
        const r=i?.413:.561;
        m.group(-.693+i*.099,r+.268*i,.434-.211*i,-.761,()=>cog(m,i?gold:steel),
          v*(i?.757:1.147),-.245,(i?5:-3)*t);
      }
    }else for(let i=0;i<(overtime?7:4);i++){
      const a=i*2.393;
      star(m,...pos(a,.368+t*.358,.617+.159*Math.sin(a)+v*.117),.142*v,i%2?orange:gleam);
    }
  }
}

function newspaper(m,d) {
  for(let j=0;j<3;j++){
    m.box(0,j*.032,0,.386-j*.008,.032,.226,j===1?newsprint:pearl);
    m.box(-.177,j*.032,.114,.026,.011,.013,steel);
  }
  m.box(-.086,.087,-.058,.11,.013,.081,d?teal:ink);
  for(let j=0;j<5;j++)m.box(.076,.087,.037*j-.082,.114,.007,.013,steel);
  for(const s of sides)m.box(s*.102,.031,0,.021,.133,.242,brass);
}
function radio(m){
  m.block(0,.137,0,.442,.293,.206,teal,.034);
  m.rod(-.142,.31,0,.078,.614,0,.009,steel);
  bead(m,.079,.611,0,.019,silver);
  for(const d of sides)m.group(0,.121,.114*d,d===1?0:Math.PI,()=>{
    m.rod(-.076,0,-.029,-.076,0,.023,.103,ink,13);
    loop(m,-.076,0,.024,.084,.084,.011,silver,11);
    for(const y of [-.041,.065])bead(m,.121,y,.003,.041,gold);
    m.box(-.033,.115,.001,.182,.026,.021,pearl);
  });
}
function scale(m,t,v){
  m.frustum(0,.052,0,.247,.184,.104,teal,10);
  m.frustum(0,.178,0,.177,.063,.179,teal,10);
  for(const d of sides)m.group(0,.162,.131*d,d===1?0:Math.PI,()=>{
    m.rod(0,0,-.033,0,0,.036,.143,steel,12);
    m.rod(0,0,.039,0,0,.049,.119,pearl,12);
    const a=2.6*ease(t,.118,.441)-1.4+.25*Math.sin(t*23)*v;
    m.rod(0,0,.053,.096*Math.sin(a),.096*Math.cos(a),.053,.012,red);
    bead(m,0,0,.056,.022,ink);
  });
  const drop=ease(t,.081,.397),base=.406-.085*drop;
  m.frustum(0,.281,0,.048,.038,.126,silver);
  m.frustum(0,base,0,.113,.261,.107,silver,10);
  m.group(0,base+.096+.312*(1-drop),0,.297,()=>newspaper(m,true));
}
export function karung_guni(m,o){
  const {v,t,slot,hit}=o;
  if(slot==='B'){
    if(!hit){
      m.group(-.699,.142,.137,-.697,()=>radio(m),1.174*v,-.104);
      for(let i=0;i<3;i++)m.group(.647,.101+i*.144,.226,i*.428,()=>newspaper(m,i),v);
    }else{
      fountain(m,o,5,i=>i%2?bolt(m,silver):newspaper(m,i),1.163,.941);
    }
  }else if(slot==='X'){
    if(!hit)m.group(-.663,.049,.373,-.769,()=>scale(m,t,v),v*1.28);
    else ripple(m,.21+.523*t,.031,.091*v,gold);
  }else if(slot==='C'){
    m.group(-.521,.531,.547,-.821,()=>radio(m),v,-.247);
    const r=.212+v*.161;
    m.group(-.661,.773,.463,-.611,()=>{
      for(const d of sides)loop(m,.148*d,0,0,r*.357,r*.351,.026,gold,10);
    },v);
  }else if(slot==='T'){
    for(const d of sides)m.group(d*.686,.587,.296,d*.921,()=>cog(m,d<0?mint:orange),v,-.143,t*d*4);
  }else{
    if(hit)fountain(m,o,4,i=>m.group(0,0,0,0,()=>newspaper(m,i),.732),.923,.736);
    else m.group(-.572,.484+.192*t,.491,-.741,()=>newspaper(m,true),v,-.503,t*.633);
  }
}
